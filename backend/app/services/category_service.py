"""Category business logic."""

import re

from fastapi import HTTPException, status
from sqlalchemy import asc, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.category import Category
from app.schemas.category import CategoryCreateRequest

_SLUG_NON_ALNUM_RE = re.compile(r"[^a-z0-9]+")


def _slugify_category(name: str) -> str:
    """Convert a category name into a URL-safe slug."""
    return _SLUG_NON_ALNUM_RE.sub("-", name.lower()).strip("-") or "category"


def list_categories(db: Session) -> list[Category]:
    """Return all categories ordered alphabetically."""
    return list(db.scalars(select(Category).order_by(asc(Category.name))).all())


def create_category(db: Session, payload: CategoryCreateRequest) -> Category:
    """Create a new category while preventing duplicate names or slugs."""
    slug = _slugify_category(payload.name)

    existing_name = db.scalar(
        select(Category).where(func.lower(Category.name) == payload.name.lower())
    )
    if existing_name is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with this name already exists.",
        )

    existing_slug = db.scalar(select(Category).where(Category.slug == slug))
    if existing_slug is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A category with a matching slug already exists.",
        )

    category = Category(
        name=payload.name,
        slug=slug,
        description=payload.description,
    )
    db.add(category)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Category already exists.",
        ) from None
    db.refresh(category)
    return category
