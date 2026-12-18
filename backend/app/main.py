"""FastAPI application entry point for InkFlow."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import (
    analytics_router,
    auth_router,
    blogs_router,
    categories_router,
    engagement_router,
    health_router,
    public_blogs_router,
    users_router,
)
from app.core.config import get_settings
from app.db.init_db import init_db
from app.schemas.health import RootResponse

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize missing database tables safely on startup."""
    init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="InkFlow Full Stack Blogging Platform API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", response_model=RootResponse, tags=["Root"], summary="API root")
def read_root() -> RootResponse:
    """Return basic API metadata."""
    return RootResponse(
        name=settings.APP_NAME,
        version=settings.APP_VERSION,
        status="running",
        docs_url="/docs",
    )


app.include_router(health_router, prefix=settings.API_PREFIX)
app.include_router(auth_router, prefix=settings.API_PREFIX)
app.include_router(blogs_router, prefix=settings.API_PREFIX)
app.include_router(categories_router, prefix=settings.API_PREFIX)
app.include_router(public_blogs_router, prefix=settings.API_PREFIX)
app.include_router(engagement_router, prefix=settings.API_PREFIX)
app.include_router(users_router, prefix=settings.API_PREFIX)
app.include_router(analytics_router, prefix=settings.API_PREFIX)
