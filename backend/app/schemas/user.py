"""Pydantic schemas for Author Public Profiles and Profile Updates."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PublicUserProfileResponse(BaseModel):
    """Public author profile without sensitive fields (email, password)."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    full_name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None
    created_at: datetime
    total_published_posts: int
    total_likes_received: int


class UserProfileUpdateRequest(BaseModel):
    """Request schema for PUT /api/users/me/profile."""

    full_name: str | None = Field(default=None, max_length=120)
    bio: str | None = Field(default=None, max_length=1000)
    avatar_url: str | None = Field(default=None, max_length=500)

    @field_validator("full_name", "bio")
    @classmethod
    def clean_optional_text(cls, value: str | None) -> str | None:
        """Trim optional text fields and convert empty strings to None."""
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @field_validator("avatar_url")
    @classmethod
    def validate_avatar_url(cls, value: str | None) -> str | None:
        """Ensure avatar_url, if provided, uses http or https."""
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            return None
        if not (cleaned.startswith("https://") or cleaned.startswith("http://")):
            raise ValueError("Avatar URL must start with http:// or https://")
        return cleaned
