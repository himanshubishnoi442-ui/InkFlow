"""Pydantic schemas for Category endpoints."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class CategoryCreateRequest(BaseModel):
    """Request schema for POST /api/categories."""

    name: str = Field(..., min_length=2, max_length=80)
    description: str | None = Field(default=None, max_length=255)

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        """Trim category name and ensure it is not blank."""
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Category name must be at least 2 characters.")
        return cleaned

    @field_validator("description")
    @classmethod
    def clean_description(cls, value: str | None) -> str | None:
        """Trim optional description."""
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class CategoryResponse(BaseModel):
    """Public category representation."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    description: str | None = None
    created_at: datetime
