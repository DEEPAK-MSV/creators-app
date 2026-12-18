from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_creator
from app.models import Creator
from app.schemas.profile import ProfileOut, ProfileUpdate

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("/me", response_model=ProfileOut)
def get_profile(creator: Creator | None = Depends(current_creator)):
    if creator is None:
        raise HTTPException(status_code=401, detail="Sign in required")
    return creator


@router.put("/me", response_model=ProfileOut)
def update_profile(
    payload: ProfileUpdate,
    db: Session = Depends(get_db),
    creator: Creator | None = Depends(current_creator),
):
    if creator is None:
        raise HTTPException(status_code=401, detail="Sign in required")

    creator.display_name = payload.display_name.strip()
    creator.username = payload.username.lower()
    creator.photo_url = payload.photo_url

    try:
        db.commit()
        db.refresh(creator)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409, detail="That username is already taken"
        ) from exc
    return creator
