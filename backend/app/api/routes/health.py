"""Health-check API endpoints."""

from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.db.session import get_db
from app.schemas.health import DatabaseHealthResponse, HealthResponse
from app.services.health_service import check_database_health, get_api_health

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse, summary="API health check")
def health_check(settings: Settings = Depends(get_settings)) -> HealthResponse:
    """Return service health status."""
    return get_api_health(settings)


@router.get(
    "/health/db",
    response_model=DatabaseHealthResponse,
    summary="Database health check",
)
def database_health_check(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> DatabaseHealthResponse | JSONResponse:
    """Verify MySQL database connectivity."""
    result = check_database_health(db, settings)
    if not result.connected:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content=result.model_dump(),
        )
    return result
