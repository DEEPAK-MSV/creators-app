from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import current_creator
from app.models import Booking, Creator
from app.schemas.bookings import BookingOut, BookingResponse
from app.services.booking_service import seed_demo_bookings

router = APIRouter(prefix="/bookings", tags=["bookings"])


def owner(creator: Creator | None) -> Creator:
    if creator is None:
        raise HTTPException(status_code=401, detail="Sign in required")
    return creator


@router.get("", response_model=list[BookingOut])
def list_bookings(
    db: Session = Depends(get_db), creator: Creator | None = Depends(current_creator)
):
    user = owner(creator)
    seed_demo_bookings(db, user)
    return (
        db.query(Booking)
        .filter(Booking.creator_id == user.id)
        .order_by(Booking.starts_at.asc())
        .all()
    )


@router.post("/{booking_id}/respond", response_model=BookingOut)
def respond(
    booking_id: int,
    payload: BookingResponse,
    db: Session = Depends(get_db),
    creator: Creator | None = Depends(current_creator),
):
    user = owner(creator)
    booking = (
        db.query(Booking)
        .filter(Booking.id == booking_id, Booking.creator_id == user.id)
        .first()
    )
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status != "pending":
        raise HTTPException(
            status_code=409, detail="This request has already been answered"
        )

    booking.status = payload.status
    db.commit()
    db.refresh(booking)
    return booking
