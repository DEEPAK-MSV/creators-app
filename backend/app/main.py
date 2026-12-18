from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, engine
from app.api.routes import bookings, availability, profile
from app import models  # noqa: F401 — register SQLAlchemy metadata


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)  # Use Alembic migrations for production.
    yield


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(bookings.router, prefix="/api")
app.include_router(availability.router, prefix="/api")
app.include_router(profile.router, prefix="/api")


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "environment": settings.environment}
