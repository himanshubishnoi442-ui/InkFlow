"""API route modules."""

from app.api.routes.analytics import router as analytics_router
from app.api.routes.auth import router as auth_router
from app.api.routes.blogs import router as blogs_router
from app.api.routes.categories import router as categories_router
from app.api.routes.engagement import router as engagement_router
from app.api.routes.health import router as health_router
from app.api.routes.public_blogs import router as public_blogs_router
from app.api.routes.users import router as users_router

__all__ = [
    "analytics_router",
    "auth_router",
    "blogs_router",
    "categories_router",
    "engagement_router",
    "health_router",
    "public_blogs_router",
    "users_router",
]
