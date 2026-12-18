"""Health-check service for API and database connectivity."""

from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.schemas.health import DatabaseHealthResponse, HealthResponse


def get_api_health(settings: Settings) -> HealthResponse:
    """Return basic API health status."""
    return HealthResponse(
        status="ok",
        environment=settings.APP_ENV,
        service=settings.APP_NAME,
    )


def check_database_health(db: Session, settings: Settings) -> DatabaseHealthResponse:
    """Verify MySQL connectivity by executing a lightweight SELECT 1 query."""
    try:
        db.execute(text("SELECT 1"))
        return DatabaseHealthResponse(
            status="ok",
            database=settings.DB_NAME,
            connected=True,
            detail="MySQL connection is healthy",
        )
    except SQLAlchemyError as exc:
        return DatabaseHealthResponse(
            status="error",
            database=settings.DB_NAME,
            connected=False,
            detail=str(exc.__cause__ or exc),
        )
