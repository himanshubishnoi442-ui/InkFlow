"""Pydantic schemas for Dashboard Analytics endpoints."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class AnalyticsOverviewResponse(BaseModel):
    """Aggregated statistics for the authenticated user's blogs."""

    total_blogs: int
    published_blogs: int
    draft_blogs: int
    total_views: int
    total_likes: int
    total_comments: int


class BlogPerformanceItem(BaseModel):
    """Per-blog engagement metrics for the authenticated user."""

    blog_id: int
    title: str
    slug: str
    status: str
    views: int
    likes: int
    comments: int
    updated_at: datetime


class RecentActivityItem(BaseModel):
    """Real workspace activity event for the authenticated user."""

    id: str
    type: Literal["create", "publish", "like", "comment"]
    action: str
    target: str
    actor: str | None = None
    timestamp: datetime
