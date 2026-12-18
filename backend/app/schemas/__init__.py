"""Pydantic request and response schemas."""

from app.schemas.auth import (
    AuthTokenResponse,
    LogoutResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)
from app.schemas.blog import (
    AuthorSummary,
    BlogCreateRequest,
    BlogResponse,
    BlogUpdateRequest,
    PaginatedPublicBlogsResponse,
    PublicAuthorBlogsResponse,
    PublicBlogDetailResponse,
    PublicBlogSummaryResponse,
)
from app.schemas.category import CategoryCreateRequest, CategoryResponse
from app.schemas.health import DatabaseHealthResponse, HealthResponse, RootResponse

__all__ = [
    "AuthTokenResponse",
    "AuthorSummary",
    "BlogCreateRequest",
    "BlogResponse",
    "BlogUpdateRequest",
    "CategoryCreateRequest",
    "CategoryResponse",
    "DatabaseHealthResponse",
    "HealthResponse",
    "LogoutResponse",
    "PaginatedPublicBlogsResponse",
    "PublicAuthorBlogsResponse",
    "PublicBlogDetailResponse",
    "PublicBlogSummaryResponse",
    "RootResponse",
    "UserLoginRequest",
    "UserRegisterRequest",
    "UserResponse",
]
