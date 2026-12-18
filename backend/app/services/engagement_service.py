"""Business logic for Blog Likes and Comments."""

from fastapi import HTTPException, status
from sqlalchemy import desc, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.models.blog import BlogPost
from app.models.comment import Comment
from app.models.like import Like
from app.schemas.engagement import CommentCreateRequest, CommentUpdateRequest


def _get_published_blog_or_404(db: Session, blog_id: int) -> BlogPost:
    """Ensure target blog exists and is published; drafts cannot be liked or commented on."""
    blog = db.scalar(select(BlogPost).where(BlogPost.id == blog_id))
    if blog is None or blog.status != "published":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Published blog post not found.",
        )
    return blog


def get_like_status(
    db: Session,
    blog_id: int,
    current_user_id: int | None = None,
) -> tuple[int, bool]:
    """Return (likes_count, liked_by_current_user) for a published blog."""
    _get_published_blog_or_404(db, blog_id)
    likes_count = (
        db.scalar(select(func.count(Like.id)).where(Like.blog_id == blog_id)) or 0
    )
    liked = False
    if current_user_id is not None:
        existing = db.scalar(
            select(Like.id).where(
                Like.blog_id == blog_id,
                Like.user_id == current_user_id,
            )
        )
        liked = existing is not None
    return likes_count, liked


def like_blog(db: Session, blog_id: int, user_id: int) -> tuple[int, bool]:
    """Add a like to a published blog post, preventing duplicate likes."""
    _get_published_blog_or_404(db, blog_id)

    existing = db.scalar(
        select(Like.id).where(Like.blog_id == blog_id, Like.user_id == user_id)
    )
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already liked this blog post.",
        )

    like = Like(user_id=user_id, blog_id=blog_id)
    db.add(like)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You have already liked this blog post.",
        ) from None

    return get_like_status(db, blog_id, user_id)


def unlike_blog(db: Session, blog_id: int, user_id: int) -> tuple[int, bool]:
    """Remove the current user's like from a published blog post."""
    _get_published_blog_or_404(db, blog_id)

    like = db.scalar(
        select(Like).where(Like.blog_id == blog_id, Like.user_id == user_id)
    )
    if like is not None:
        db.delete(like)
        db.commit()

    return get_like_status(db, blog_id, user_id)


def list_blog_comments(db: Session, blog_id: int) -> list[Comment]:
    """Return all comments for a published blog post with author info (no N+1)."""
    _get_published_blog_or_404(db, blog_id)
    stmt = (
        select(Comment)
        .options(joinedload(Comment.author))
        .where(Comment.blog_id == blog_id)
        .order_by(desc(Comment.created_at), desc(Comment.id))
    )
    return list(db.scalars(stmt).unique().all())


def create_comment(
    db: Session,
    blog_id: int,
    user_id: int,
    payload: CommentCreateRequest,
) -> Comment:
    """Create a comment on a published blog post."""
    _get_published_blog_or_404(db, blog_id)
    comment = Comment(
        user_id=user_id,
        blog_id=blog_id,
        content=payload.content,
    )
    db.add(comment)
    db.commit()
    loaded = db.scalar(
        select(Comment)
        .options(joinedload(Comment.author))
        .where(Comment.id == comment.id)
    )
    assert loaded is not None
    return loaded


def _get_owned_comment_or_403(db: Session, comment_id: int, user_id: int) -> Comment:
    """Fetch a comment and verify ownership."""
    comment = db.scalar(
        select(Comment)
        .options(joinedload(Comment.author))
        .where(Comment.id == comment_id)
    )
    if comment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found.",
        )
    if comment.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to modify this comment.",
        )
    return comment


def update_comment(
    db: Session,
    comment_id: int,
    user_id: int,
    payload: CommentUpdateRequest,
) -> Comment:
    """Update a comment owned by user_id."""
    comment = _get_owned_comment_or_403(db, comment_id, user_id)
    comment.content = payload.content
    db.commit()
    db.refresh(comment)
    return _get_owned_comment_or_403(db, comment.id, user_id)


def delete_comment(db: Session, comment_id: int, user_id: int) -> None:
    """Delete a comment owned by user_id."""
    comment = _get_owned_comment_or_403(db, comment_id, user_id)
    db.delete(comment)
    db.commit()
