"""Pydantic schemas for Private and Public Blog endpoints."""

from datetime import datetime
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.category import CategoryResponse

BlogStatus = Literal["draft", "published"]

_HTML_TAG_RE = re.compile(r"<[^>]+>")


def _strip_html(html: str) -> str:
    """Return plain text from HTML content for validation."""
    return _HTML_TAG_RE.sub(" ", html).replace("&nbsp;", " ").strip()


class AuthorSummary(BaseModel):
    """Public author details embedded in public blog responses."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    full_name: str | None = None
    avatar_url: str | None = None


class BlogCreateRequest(BaseModel):
    """Request schema for POST /api/blogs."""

    title: str = Field(..., min_length=3, max_length=255)
    content: str = Field(..., min_length=1)
    excerpt: str | None = Field(default=None, max_length=500)
    category_id: int | None = Field(default=None, ge=1)
    status: BlogStatus = "draft"

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        """Trim title and ensure it is not blank."""
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise ValueError("Title must be at least 3 characters.")
        return cleaned

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        """Ensure content contains meaningful text."""
        if not _strip_html(value):
            raise ValueError("Blog content cannot be empty.")
        return value


class BlogUpdateRequest(BaseModel):
    """Request schema for PUT /api/blogs/{blog_id}."""

    title: str | None = Field(default=None, min_length=3, max_length=255)
    content: str | None = Field(default=None, min_length=1)
    excerpt: str | None = Field(default=None, max_length=500)
    category_id: int | None = Field(default=None, ge=1)
    status: BlogStatus | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str | None) -> str | None:
        """Trim title if provided."""
        if value is None:
            return None
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise ValueError("Title must be at least 3 characters.")
        return cleaned

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str | None) -> str | None:
        """Ensure content contains meaningful text if provided."""
        if value is None:
            return None
        if not _strip_html(value):
            raise ValueError("Blog content cannot be empty.")
        return value


class BlogResponse(BaseModel):
    """Response schema for private authenticated blog CRUD endpoints."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    category_id: int | None = None
    title: str
    slug: str
    excerpt: str | None = None
    content: str
    status: str
    published_at: datetime | None = None
    views: int
    created_at: datetime
    updated_at: datetime
    category: CategoryResponse | None = None


class PublicBlogSummaryResponse(BaseModel):
    """Summary schema for public blog listings."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    slug: str
    excerpt: str | None = None
    status: str
    published_at: datetime | None = None
    views: int
    created_at: datetime
    updated_at: datetime
    author: AuthorSummary
    category: CategoryResponse | None = None


class PublicBlogDetailResponse(PublicBlogSummaryResponse):
    """Full public blog detail schema including rich HTML content."""

    content: str


class PaginatedPublicBlogsResponse(BaseModel):
    """Paginated response for public blog feed."""

    items: list[PublicBlogSummaryResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class PublicAuthorBlogsResponse(PaginatedPublicBlogsResponse):
    """Paginated response for an author's public profile and published blogs."""

    author: AuthorSummary
