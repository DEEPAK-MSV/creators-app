from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_creator
from app.models import AvailabilitySlot, Creator
from app.schemas.bookings import AvailabilityOut, AvailabilityUpdate

router = APIRouter(prefix="/availability", tags=["availability"])


def owner(creator: Creator | None) -> Creator:
    if creator is None:
        raise HTTPException(status_code=401, detail="Sign in required")
    return creator


@router.get("", response_model=list[AvailabilityOut])
def get_availability(
    db: Session = Depends(get_db), creator: Creator | None = Depends(current_creator)
):
    return (
        db.query(AvailabilitySlot)
        .filter(AvailabilitySlot.creator_id == owner(creator).id)
        .order_by(AvailabilitySlot.weekday)
        .all()
    )


@router.put("", response_model=list[AvailabilityOut])
def update_availability(
    payload: AvailabilityUpdate,
    db: Session = Depends(get_db),
    creator: Creator | None = Depends(current_creator),
):
    user = owner(creator)
    for slot in payload.slots:
        if slot.end_time <= slot.start_time and slot.enabled:
            raise HTTPException(
                status_code=422, detail="End time must be after start time"
            )

    db.query(AvailabilitySlot).filter(AvailabilitySlot.creator_id == user.id).delete()
    rows = [
        AvailabilitySlot(creator_id=user.id, **slot.model_dump())
        for slot in payload.slots
    ]
    db.add_all(rows)
    db.commit()

    return (
        db.query(AvailabilitySlot)
        .filter(AvailabilitySlot.creator_id == user.id)
        .order_by(AvailabilitySlot.weekday)
        .all()
    )
