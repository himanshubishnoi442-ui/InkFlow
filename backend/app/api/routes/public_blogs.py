"""Public unauthenticated blogging endpoints (published posts only)."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.blog import (
    AuthorSummary,
    PaginatedPublicBlogsResponse,
    PublicAuthorBlogsResponse,
    PublicBlogDetailResponse,
    PublicBlogSummaryResponse,
)
from app.services.blog_service import (
    get_public_blog_by_slug,
    list_public_author_blogs,
    list_public_blogs,
)

router = APIRouter(prefix="/public", tags=["Public Blogs"])


@router.get(
    "/blogs",
    response_model=PaginatedPublicBlogsResponse,
    summary="List published public blogs",
)
def get_public_blogs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=9, ge=1, le=50),
    search: str | None = Query(default=None),
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> PaginatedPublicBlogsResponse:
    """Return paginated published blogs filtered by search and category."""
    items, total, total_pages = list_public_blogs(
        db=db,
        page=page,
        page_size=page_size,
        search=search,
        category=category,
    )
    return PaginatedPublicBlogsResponse(
        items=[PublicBlogSummaryResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get(
    "/blogs/{slug}",
    response_model=PublicBlogDetailResponse,
    summary="Get a published public blog by slug",
)
def get_public_blog_detail(
    slug: str,
    db: Session = Depends(get_db),
) -> PublicBlogDetailResponse:
    """Return a published blog post by slug. Drafts are never accessible."""
    blog = get_public_blog_by_slug(db, slug)
    return PublicBlogDetailResponse.model_validate(blog)


@router.get(
    "/authors/{username}/blogs",
    response_model=PublicAuthorBlogsResponse,
    summary="List published blogs by an author",
)
def get_public_author_blogs(
    username: str,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=9, ge=1, le=50),
    search: str | None = Query(default=None),
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> PublicAuthorBlogsResponse:
    """Return an author's public profile and their published blogs."""
    author, items, total, total_pages = list_public_author_blogs(
        db=db,
        username=username,
        page=page,
        page_size=page_size,
        search=search,
        category=category,
    )
    return PublicAuthorBlogsResponse(
        author=AuthorSummary.model_validate(author),
        items=[PublicBlogSummaryResponse.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )
