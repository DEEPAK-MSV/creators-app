from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models import Booking, Creator


def seed_demo_bookings(db: Session, creator: Creator) -> None:
    if db.query(Booking).filter(Booking.creator_id == creator.id).count():
        return
    now = datetime.now(timezone.utc)
    rows = [
        Booking(
            creator_id=creator.id,
            customer_name="Priya Sharma",
            handle="priya.wellness",
            kind="Video",
            duration_minutes=30,
            amount=1500,
            status="pending",
            starts_at=now + timedelta(days=1),
            message="Excited to chat about my wellness routine — first time booking!",
        ),
        Booking(
            creator_id=creator.id,
            customer_name="Rohan Mehta",
            handle="rohan.lifts",
            kind="Voice",
            duration_minutes=15,
            amount=800,
            status="pending",
            starts_at=now + timedelta(days=2),
            message="Quick fitness Q&A, following up on your last reel.",
        ),
    ]
    db.add_all(rows)
    db.commit()
