"""Pydantic schemas for Blog Likes and Comments."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.blog import AuthorSummary


class LikeStatusResponse(BaseModel):
    """Response schema for blog like count and current user's like state."""

    blog_id: int
    likes_count: int
    liked_by_current_user: bool


class CommentCreateRequest(BaseModel):
    """Request schema for POST /api/blogs/{blog_id}/comments."""

    content: str = Field(..., min_length=1, max_length=2000)

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        """Trim comment and prevent blank/whitespace-only comments."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Comment cannot be empty.")
        return cleaned


class CommentUpdateRequest(BaseModel):
    """Request schema for PUT /api/comments/{comment_id}."""

    content: str = Field(..., min_length=1, max_length=2000)

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        """Trim comment and prevent blank/whitespace-only comments."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Comment cannot be empty.")
        return cleaned


class CommentResponse(BaseModel):
    """Response schema for a blog comment with author metadata."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    blog_id: int
    user_id: int
    content: str
    created_at: datetime
    updated_at: datetime
    author: AuthorSummary
