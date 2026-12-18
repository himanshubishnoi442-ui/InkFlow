"""Blog CRUD and Public Blogging business logic."""

from datetime import datetime, timezone
import math
import re
import secrets

from fastapi import HTTPException, status
from sqlalchemy import desc, func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.blog import BlogPost
from app.models.category import Category
from app.models.user import User
from app.schemas.blog import BlogCreateRequest, BlogStatus, BlogUpdateRequest

_SLUG_NON_ALNUM_RE = re.compile(r"[^a-z0-9]+")
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_WHITESPACE_RE = re.compile(r"\s+")


def _generate_unique_slug(
    db: Session, title: str, exclude_blog_id: int | None = None
) -> str:
    """Create a URL-safe unique slug derived from the blog title."""
    base = _SLUG_NON_ALNUM_RE.sub("-", title.lower()).strip("-") or "post"
    base = base[:220]
    candidate = base

    while True:
        stmt = select(BlogPost.id).where(BlogPost.slug == candidate)
        if exclude_blog_id is not None:
            stmt = stmt.where(BlogPost.id != exclude_blog_id)
        if db.scalar(stmt) is None:
            return candidate
        candidate = f"{base}-{secrets.token_hex(3)}"


def _build_excerpt(content: str, provided_excerpt: str | None) -> str | None:
    """Use provided excerpt or derive a clean plain-text preview from HTML content."""
    if provided_excerpt is not None and provided_excerpt.strip():
        return provided_excerpt.strip()
    plain = _WHITESPACE_RE.sub(
        " ", _HTML_TAG_RE.sub(" ", content).replace("&nbsp;", " ")
    ).strip()
    if not plain:
        return None
    return plain[:157] + "..." if len(plain) > 160 else plain


def _validate_category_exists(db: Session, category_id: int | None) -> None:
    """Ensure the referenced category exists when category_id is provided."""
    if category_id is None:
        return
    exists = db.scalar(select(Category.id).where(Category.id == category_id))
    if exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Selected category was not found.",
        )


def create_blog(db: Session, user_id: int, payload: BlogCreateRequest) -> BlogPost:
    """Create a new blog post owned by user_id."""
    _validate_category_exists(db, payload.category_id)
    now = datetime.now(timezone.utc) if payload.status == "published" else None

    blog = BlogPost(
        user_id=user_id,
        category_id=payload.category_id,
        title=payload.title,
        slug=_generate_unique_slug(db, payload.title),
        excerpt=_build_excerpt(payload.content, payload.excerpt),
        content=payload.content,
        status=payload.status,
        published_at=now,
    )
    db.add(blog)
    db.commit()
    return get_user_blog_or_403(db, blog.id, user_id)


def list_user_blogs(
    db: Session,
    user_id: int,
    status_filter: BlogStatus | None = None,
) -> list[BlogPost]:
    """Return all blogs belonging to user_id, newest updated first."""
    stmt = (
        select(BlogPost)
        .options(joinedload(BlogPost.category))
        .where(BlogPost.user_id == user_id)
    )
    if status_filter is not None:
        stmt = stmt.where(BlogPost.status == status_filter)
    stmt = stmt.order_by(desc(BlogPost.updated_at), desc(BlogPost.id))
    return list(db.scalars(stmt).unique().all())


def get_user_blog_or_403(db: Session, blog_id: int, user_id: int) -> BlogPost:
    """Fetch a blog by ID and verify it belongs to user_id."""
    blog = db.scalar(
        select(BlogPost)
        .options(joinedload(BlogPost.category))
        .where(BlogPost.id == blog_id)
    )
    if blog is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Blog post not found.",
        )
    if blog.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this blog post.",
        )
    return blog


def update_blog(
    db: Session,
    blog_id: int,
    user_id: int,
    payload: BlogUpdateRequest,
) -> BlogPost:
    """Update a blog post owned by user_id."""
    blog = get_user_blog_or_403(db, blog_id, user_id)

    if "category_id" in payload.model_fields_set:
        _validate_category_exists(db, payload.category_id)
        blog.category_id = payload.category_id

    if payload.title is not None and payload.title != blog.title:
        blog.title = payload.title
        blog.slug = _generate_unique_slug(db, payload.title, exclude_blog_id=blog.id)
    if payload.content is not None:
        blog.content = payload.content
    if payload.excerpt is not None or payload.content is not None:
        blog.excerpt = _build_excerpt(blog.content, payload.excerpt)
    if payload.status is not None:
        blog.status = payload.status
        if payload.status == "published" and blog.published_at is None:
            blog.published_at = datetime.now(timezone.utc)
        elif payload.status == "draft":
            blog.published_at = None

    db.commit()
    return get_user_blog_or_403(db, blog.id, user_id)


def delete_blog(db: Session, blog_id: int, user_id: int) -> None:
    """Delete a blog post owned by user_id."""
    blog = get_user_blog_or_403(db, blog_id, user_id)
    db.delete(blog)
    db.commit()


def _apply_public_filters(
    stmt,
    search: str | None = None,
    category_slug: str | None = None,
):
    """Apply published-only, search, and category filters to a public blog query."""
    stmt = stmt.where(BlogPost.status == "published")

    if search and search.strip():
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                BlogPost.title.ilike(pattern),
                BlogPost.content.ilike(pattern),
            )
        )

    if category_slug and category_slug.strip():
        cleaned_cat = category_slug.strip().lower()
        stmt = stmt.join(BlogPost.category).where(
            or_(
                func.lower(Category.slug) == cleaned_cat,
                func.lower(Category.name) == cleaned_cat,
            )
        )

    return stmt


def list_public_blogs(
    db: Session,
    page: int = 1,
    page_size: int = 9,
    search: str | None = None,
    category: str | None = None,
) -> tuple[list[BlogPost], int, int]:
    """Return paginated published blogs across all authors."""
    count_stmt = _apply_public_filters(
        select(func.count(BlogPost.id)),
        search=search,
        category_slug=category,
    )
    total = db.scalar(count_stmt) or 0
    total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1

    offset = (page - 1) * page_size
    data_stmt = _apply_public_filters(
        select(BlogPost).options(
            joinedload(BlogPost.author),
            joinedload(BlogPost.category),
        ),
        search=search,
        category_slug=category,
    )
    data_stmt = (
        data_stmt.order_by(
            desc(BlogPost.published_at),
            desc(BlogPost.created_at),
            desc(BlogPost.id),
        )
        .offset(offset)
        .limit(page_size)
    )
    items = list(db.scalars(data_stmt).unique().all())
    return items, total, total_pages


def get_public_blog_by_slug(db: Session, slug: str) -> BlogPost:
    """Return a single published blog post by slug; drafts are never returned."""
    blog = db.scalar(
        select(BlogPost)
        .options(
            joinedload(BlogPost.author),
            joinedload(BlogPost.category),
        )
        .where(BlogPost.slug == slug, BlogPost.status == "published")
    )
    if blog is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Published blog post not found.",
        )
    return blog


def list_public_author_blogs(
    db: Session,
    username: str,
    page: int = 1,
    page_size: int = 9,
    search: str | None = None,
    category: str | None = None,
) -> tuple[User, list[BlogPost], int, int]:
    """Return an author's public profile and their published blogs."""
    author = db.scalar(select(User).where(User.username == username))
    if author is None or not author.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Author not found.",
        )

    count_stmt = _apply_public_filters(
        select(func.count(BlogPost.id)).where(BlogPost.user_id == author.id),
        search=search,
        category_slug=category,
    )
    total = db.scalar(count_stmt) or 0
    total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1

    offset = (page - 1) * page_size
    data_stmt = _apply_public_filters(
        select(BlogPost)
        .options(
            joinedload(BlogPost.author),
            joinedload(BlogPost.category),
        )
        .where(BlogPost.user_id == author.id),
        search=search,
        category_slug=category,
    )
    data_stmt = (
        data_stmt.order_by(
            desc(BlogPost.published_at),
            desc(BlogPost.created_at),
            desc(BlogPost.id),
        )
        .offset(offset)
        .limit(page_size)
    )
    items = list(db.scalars(data_stmt).unique().all())
    return author, items, total, total_pages
