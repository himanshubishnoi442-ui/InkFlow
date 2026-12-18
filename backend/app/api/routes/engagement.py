"""Blog Likes and Comments API endpoints."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, get_optional_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.engagement import (
    CommentCreateRequest,
    CommentResponse,
    CommentUpdateRequest,
    LikeStatusResponse,
)
from app.services.engagement_service import (
    create_comment,
    delete_comment,
    get_like_status,
    like_blog,
    list_blog_comments,
    unlike_blog,
    update_comment,
)

router = APIRouter(tags=["Engagement"])


@router.post(
    "/blogs/{blog_id}/like",
    response_model=LikeStatusResponse,
    summary="Like a published blog post",
)
def add_blog_like(
    blog_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> LikeStatusResponse:
    """Add a like for the authenticated user on a published blog."""
    likes_count, liked = like_blog(db, blog_id, current_user.id)
    return LikeStatusResponse(
        blog_id=blog_id,
        likes_count=likes_count,
        liked_by_current_user=liked,
    )


@router.delete(
    "/blogs/{blog_id}/like",
    response_model=LikeStatusResponse,
    summary="Unlike a published blog post",
)
def remove_blog_like(
    blog_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> LikeStatusResponse:
    """Remove the authenticated user's like from a published blog."""
    likes_count, liked = unlike_blog(db, blog_id, current_user.id)
    return LikeStatusResponse(
        blog_id=blog_id,
        likes_count=likes_count,
        liked_by_current_user=liked,
    )


@router.get(
    "/blogs/{blog_id}/likes",
    response_model=LikeStatusResponse,
    summary="Get like count and status for a published blog",
)
def read_blog_likes(
    blog_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user),
) -> LikeStatusResponse:
    """Return total likes and whether the current user liked the post."""
    likes_count, liked = get_like_status(
        db,
        blog_id,
        current_user.id if current_user is not None else None,
    )
    return LikeStatusResponse(
        blog_id=blog_id,
        likes_count=likes_count,
        liked_by_current_user=liked,
    )


@router.post(
    "/blogs/{blog_id}/comments",
    response_model=CommentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a comment on a published blog",
)
def add_blog_comment(
    blog_id: int,
    payload: CommentCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CommentResponse:
    """Create a comment authored by the authenticated user."""
    comment = create_comment(db, blog_id, current_user.id, payload)
    return CommentResponse.model_validate(comment)


@router.get(
    "/blogs/{blog_id}/comments",
    response_model=list[CommentResponse],
    summary="List comments for a published blog",
)
def read_blog_comments(
    blog_id: int,
    db: Session = Depends(get_db),
) -> list[CommentResponse]:
    """Return comments for a published blog post."""
    comments = list_blog_comments(db, blog_id)
    return [CommentResponse.model_validate(c) for c in comments]


@router.put(
    "/comments/{comment_id}",
    response_model=CommentResponse,
    summary="Update own comment",
)
def edit_comment(
    comment_id: int,
    payload: CommentUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CommentResponse:
    """Update a comment owned by the authenticated user."""
    comment = update_comment(db, comment_id, current_user.id, payload)
    return CommentResponse.model_validate(comment)


@router.delete(
    "/comments/{comment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete own comment",
)
def remove_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    """Delete a comment owned by the authenticated user."""
    delete_comment(db, comment_id, current_user.id)
