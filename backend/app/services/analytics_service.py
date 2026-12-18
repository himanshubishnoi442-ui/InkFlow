"""Dashboard Analytics SQL aggregation service (strictly user-scoped)."""

from sqlalchemy import case, desc, func, select
from sqlalchemy.orm import Session

from app.models.blog import BlogPost
from app.models.comment import Comment
from app.models.like import Like
from app.models.user import User
from app.schemas.analytics import (
    AnalyticsOverviewResponse,
    BlogPerformanceItem,
    RecentActivityItem,
)


def get_analytics_overview(db: Session, user_id: int) -> AnalyticsOverviewResponse:
    """Compute aggregated blog, view, like, and comment counts for user_id."""
    blog_stats = db.execute(
        select(
            func.count(BlogPost.id).label("total_blogs"),
            func.coalesce(
                func.sum(case((BlogPost.status == "published", 1), else_=0)), 0
            ).label("published_blogs"),
            func.coalesce(
                func.sum(case((BlogPost.status == "draft", 1), else_=0)), 0
            ).label("draft_blogs"),
            func.coalesce(func.sum(BlogPost.views), 0).label("total_views"),
        ).where(BlogPost.user_id == user_id)
    ).one()

    total_likes = (
        db.scalar(
            select(func.count(Like.id))
            .join(BlogPost, Like.blog_id == BlogPost.id)
            .where(BlogPost.user_id == user_id)
        )
        or 0
    )

    total_comments = (
        db.scalar(
            select(func.count(Comment.id))
            .join(BlogPost, Comment.blog_id == BlogPost.id)
            .where(BlogPost.user_id == user_id)
        )
        or 0
    )

    return AnalyticsOverviewResponse(
        total_blogs=int(blog_stats.total_blogs or 0),
        published_blogs=int(blog_stats.published_blogs or 0),
        draft_blogs=int(blog_stats.draft_blogs or 0),
        total_views=int(blog_stats.total_views or 0),
        total_likes=int(total_likes),
        total_comments=int(total_comments),
    )


def get_blog_performance(db: Session, user_id: int) -> list[BlogPerformanceItem]:
    """Return per-blog views, likes, and comments using grouped subqueries (no N+1)."""
    likes_subq = (
        select(
            Like.blog_id.label("blog_id"),
            func.count(Like.id).label("likes_count"),
        )
        .group_by(Like.blog_id)
        .subquery()
    )

    comments_subq = (
        select(
            Comment.blog_id.label("blog_id"),
            func.count(Comment.id).label("comments_count"),
        )
        .group_by(Comment.blog_id)
        .subquery()
    )

    rows = db.execute(
        select(
            BlogPost.id,
            BlogPost.title,
            BlogPost.slug,
            BlogPost.status,
            BlogPost.views,
            func.coalesce(likes_subq.c.likes_count, 0).label("likes"),
            func.coalesce(comments_subq.c.comments_count, 0).label("comments"),
            BlogPost.updated_at,
        )
        .outerjoin(likes_subq, BlogPost.id == likes_subq.c.blog_id)
        .outerjoin(comments_subq, BlogPost.id == comments_subq.c.blog_id)
        .where(BlogPost.user_id == user_id)
        .order_by(desc(BlogPost.updated_at), desc(BlogPost.id))
    ).all()

    return [
        BlogPerformanceItem(
            blog_id=row.id,
            title=row.title,
            slug=row.slug,
            status=row.status,
            views=int(row.views),
            likes=int(row.likes),
            comments=int(row.comments),
            updated_at=row.updated_at,
        )
        for row in rows
    ]


def get_recent_activity(
    db: Session,
    user_id: int,
    limit: int = 10,
) -> list[RecentActivityItem]:
    """Return recent blog creations, publications, likes, and comments for user_id."""
    events: list[RecentActivityItem] = []

    recent_blogs = db.scalars(
        select(BlogPost)
        .where(BlogPost.user_id == user_id)
        .order_by(desc(BlogPost.created_at), desc(BlogPost.id))
        .limit(limit)
    ).all()

    for blog in recent_blogs:
        events.append(
            RecentActivityItem(
                id=f"create-{blog.id}",
                type="create",
                action="Created draft" if blog.status == "draft" else "Created article",
                target=blog.title,
                timestamp=blog.created_at,
            )
        )
        if blog.published_at is not None:
            events.append(
                RecentActivityItem(
                    id=f"publish-{blog.id}",
                    type="publish",
                    action="Published article",
                    target=blog.title,
                    timestamp=blog.published_at,
                )
            )

    recent_likes = db.execute(
        select(Like.id, Like.created_at, BlogPost.title, User.username)
        .join(BlogPost, Like.blog_id == BlogPost.id)
        .join(User, Like.user_id == User.id)
        .where(BlogPost.user_id == user_id)
        .order_by(desc(Like.created_at), desc(Like.id))
        .limit(limit)
    ).all()

    for row in recent_likes:
        events.append(
            RecentActivityItem(
                id=f"like-{row.id}",
                type="like",
                action=f"@{row.username} liked",
                target=row.title,
                actor=row.username,
                timestamp=row.created_at,
            )
        )

    recent_comments = db.execute(
        select(Comment.id, Comment.created_at, BlogPost.title, User.username)
        .join(BlogPost, Comment.blog_id == BlogPost.id)
        .join(User, Comment.user_id == User.id)
        .where(BlogPost.user_id == user_id)
        .order_by(desc(Comment.created_at), desc(Comment.id))
        .limit(limit)
    ).all()

    for row in recent_comments:
        events.append(
            RecentActivityItem(
                id=f"comment-{row.id}",
                type="comment",
                action=f"@{row.username} commented on",
                target=row.title,
                actor=row.username,
                timestamp=row.created_at,
            )
        )

    events.sort(key=lambda item: item.timestamp, reverse=True)
    return events[:limit]
