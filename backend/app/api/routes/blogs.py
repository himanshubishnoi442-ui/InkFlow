"""Blog CRUD API endpoints."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.blog import (
    BlogCreateRequest,
    BlogResponse,
    BlogStatus,
    BlogUpdateRequest,
)
from app.services.blog_service import (
    create_blog,
    delete_blog,
    get_user_blog_or_403,
    list_user_blogs,
    update_blog,
)

router = APIRouter(prefix="/blogs", tags=["Blogs"])


@router.post(
    "",
    response_model=BlogResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new blog post",
)
def create_blog_post(
    payload: BlogCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> BlogResponse:
    """Create a blog post owned by the authenticated user."""
    blog = create_blog(db, current_user.id, payload)
    return BlogResponse.model_validate(blog)


@router.get(
    "",
    response_model=list[BlogResponse],
    summary="List authenticated user's blog posts",
)
def get_my_blogs(
    status_filter: BlogStatus | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[BlogResponse]:
    """Return all blogs owned by the authenticated user."""
    blogs = list_user_blogs(db, current_user.id, status_filter)
    return [BlogResponse.model_validate(blog) for blog in blogs]


@router.get(
    "/{blog_id}",
    response_model=BlogResponse,
    summary="Get a specific blog post",
)
def get_blog_post(
    blog_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> BlogResponse:
    """Return a specific blog post if owned by the authenticated user."""
    blog = get_user_blog_or_403(db, blog_id, current_user.id)
    return BlogResponse.model_validate(blog)


@router.put(
    "/{blog_id}",
    response_model=BlogResponse,
    summary="Update a blog post",
)
def update_blog_post(
    blog_id: int,
    payload: BlogUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> BlogResponse:
    """Update a blog post owned by the authenticated user."""
    blog = update_blog(db, blog_id, current_user.id, payload)
    return BlogResponse.model_validate(blog)


@router.delete(
    "/{blog_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a blog post",
)
def delete_blog_post(
    blog_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    """Delete a blog post owned by the authenticated user."""
    delete_blog(db, blog_id, current_user.id)
