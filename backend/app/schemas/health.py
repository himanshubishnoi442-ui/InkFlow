"""Schemas for root and health-check endpoints."""

from pydantic import BaseModel


class RootResponse(BaseModel):
    """Response schema for GET /."""

    name: str
    version: str
    status: str
    docs_url: str


class HealthResponse(BaseModel):
    """Response schema for GET /api/health."""

    status: str
    environment: str
    service: str


class DatabaseHealthResponse(BaseModel):
    """Response schema for GET /api/health/db."""

    status: str
    database: str
    connected: bool
    detail: str | None = None
