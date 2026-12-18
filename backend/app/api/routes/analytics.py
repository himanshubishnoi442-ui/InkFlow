"""Authenticated Dashboard Analytics API endpoints."""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.analytics import (
    AnalyticsOverviewResponse,
    BlogPerformanceItem,
    RecentActivityItem,
)
from app.services.analytics_service import (
    get_analytics_overview,
    get_blog_performance,
    get_recent_activity,
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get(
    "/overview",
    response_model=AnalyticsOverviewResponse,
    summary="Get authenticated user's blog overview metrics",
)
def read_analytics_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AnalyticsOverviewResponse:
    """Return aggregated blog, view, like, and comment counts for current user."""
    return get_analytics_overview(db, current_user.id)


@router.get(
    "/blog-performance",
    response_model=list[BlogPerformanceItem],
    summary="Get per-blog engagement performance",
)
def read_blog_performance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[BlogPerformanceItem]:
    """Return views, likes, and comments for each of the user's blogs."""
    return get_blog_performance(db, current_user.id)


@router.get(
    "/recent-activity",
    response_model=list[RecentActivityItem],
    summary="Get recent activity across user's blogs",
)
def read_recent_activity(
    limit: int = Query(default=10, ge=1, le=30),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[RecentActivityItem]:
    """Return recent creations, publications, likes, and comments."""
    return get_recent_activity(db, current_user.id, limit=limit)
