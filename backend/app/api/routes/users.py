"""Author public profile and authenticated profile update endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import UserResponse
from app.schemas.user import PublicUserProfileResponse, UserProfileUpdateRequest
from app.services.user_service import get_public_user_profile, update_own_profile

router = APIRouter(prefix="/users", tags=["Users"])


@router.get(
    "/{username}/profile",
    response_model=PublicUserProfileResponse,
    summary="Get public author profile",
)
def read_public_profile(
    username: str,
    db: Session = Depends(get_db),
) -> PublicUserProfileResponse:
    """Return public author profile and aggregated post/like counts."""
    return get_public_user_profile(db, username)


@router.put(
    "/me/profile",
    response_model=UserResponse,
    summary="Update authenticated user's profile",
)
def update_my_profile(
    payload: UserProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UserResponse:
    """Update only the authenticated user's profile fields."""
    updated = update_own_profile(db, current_user, payload)
    return UserResponse.model_validate(updated)
