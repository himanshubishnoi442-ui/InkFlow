"""Category API endpoints."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.category import CategoryCreateRequest, CategoryResponse
from app.services.category_service import create_category, list_categories

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get(
    "",
    response_model=list[CategoryResponse],
    summary="List all blog categories",
)
def get_categories(db: Session = Depends(get_db)) -> list[CategoryResponse]:
    """Return all available categories."""
    categories = list_categories(db)
    return [CategoryResponse.model_validate(cat) for cat in categories]


@router.post(
    "",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new category",
)
def add_category(
    payload: CategoryCreateRequest,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
) -> CategoryResponse:
    """Create a category (authenticated users only)."""
    category = create_category(db, payload)
    return CategoryResponse.model_validate(category)
