import json
from functools import lru_cache

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models import Creator


@lru_cache(maxsize=1)
def firebase_app():
    try:
        import firebase_admin
        from firebase_admin import credentials

        if firebase_admin._apps:
            return firebase_admin.get_app()
        if settings.firebase_service_account_json:
            cert = credentials.Certificate(
                json.loads(settings.firebase_service_account_json)
            )
        elif settings.firebase_service_account_path:
            cert = credentials.Certificate(settings.firebase_service_account_path)
        else:
            return None
        return firebase_admin.initialize_app(cert)
    except Exception as exc:
        raise RuntimeError(f"Firebase Admin initialization failed: {exc}") from exc


def current_creator(
    authorization: str | None = Header(default=None), db: Session = Depends(get_db)
) -> Creator | None:
    if not authorization or not authorization.startswith("Bearer "):
        if settings.auth_required:
            raise HTTPException(status_code=401, detail="Sign in required")
        return db.query(Creator).filter(Creator.firebase_uid == "local-demo").first()

    token = authorization.removeprefix("Bearer ").strip()
    if token == "demo-token" and not settings.auth_required:
        creator = db.query(Creator).filter(Creator.firebase_uid == "local-demo").first()
        if creator:
            return creator
        creator = Creator(
            firebase_uid="local-demo",
            display_name="Aanya Kapoor",
            email="aanya@example.com",
            username="aanya",
        )
        db.add(creator)
        db.commit()
        db.refresh(creator)
        return creator

    app = firebase_app()
    if not app:
        if settings.auth_required:
            raise HTTPException(
                status_code=503, detail="Firebase Admin is not configured"
            )
        raise HTTPException(
            status_code=401,
            detail="Demo mode only: configure Firebase to verify this token",
        )

    try:
        from firebase_admin import auth

        decoded = auth.verify_id_token(token, app=app)
    except Exception as exc:
        raise HTTPException(
            status_code=401, detail="Invalid or expired authentication token"
        ) from exc

    uid = decoded["uid"]
    creator = db.query(Creator).filter(Creator.firebase_uid == uid).first()
    if not creator:
        creator = Creator(
            firebase_uid=uid,
            display_name=decoded.get("name") or "Creator",
            email=decoded.get("email"),
            username=f"creator-{uid[:8]}",
        )
        db.add(creator)
        db.commit()
        db.refresh(creator)
    return creator
