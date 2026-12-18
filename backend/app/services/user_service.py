"""Author public profile and profile update business logic."""

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.blog import BlogPost
from app.models.like import Like
from app.models.user import User
from app.schemas.user import PublicUserProfileResponse, UserProfileUpdateRequest


def get_public_user_profile(db: Session, username: str) -> PublicUserProfileResponse:
    """Return public author profile and aggregated published post/like counts."""
    user = db.scalar(select(User).where(User.username == username))
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Author profile not found.",
        )

    total_published_posts = (
        db.scalar(
            select(func.count(BlogPost.id)).where(
                BlogPost.user_id == user.id,
                BlogPost.status == "published",
            )
        )
        or 0
    )

    total_likes_received = (
        db.scalar(
            select(func.count(Like.id))
            .join(BlogPost, Like.blog_id == BlogPost.id)
            .where(
                BlogPost.user_id == user.id,
                BlogPost.status == "published",
            )
        )
        or 0
    )

    return PublicUserProfileResponse(
        id=user.id,
        username=user.username,
        full_name=user.full_name,
        bio=user.bio,
        avatar_url=user.avatar_url,
        created_at=user.created_at,
        total_published_posts=total_published_posts,
        total_likes_received=total_likes_received,
    )


def update_own_profile(
    db: Session,
    current_user: User,
    payload: UserProfileUpdateRequest,
) -> User:
    """Update only the authenticated user's profile fields."""
    if "full_name" in payload.model_fields_set:
        current_user.full_name = payload.full_name
    if "bio" in payload.model_fields_set:
        current_user.bio = payload.bio
    if "avatar_url" in payload.model_fields_set:
        current_user.avatar_url = payload.avatar_url

    db.commit()
    db.refresh(current_user)
    return current_user
