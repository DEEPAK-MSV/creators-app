from datetime import datetime, time

from pydantic import BaseModel, ConfigDict, Field


class BookingOut(BaseModel):
    id: int
    customer_name: str
    handle: str
    kind: str
    duration_minutes: int
    amount: int
    status: str
    starts_at: datetime
    message: str | None = None
    model_config = ConfigDict(from_attributes=True)


class BookingResponse(BaseModel):
    status: str = Field(pattern="^(accepted|declined)$")


class AvailabilityItem(BaseModel):
    weekday: int = Field(ge=0, le=6)
    start_time: time
    end_time: time
    enabled: bool = True


class AvailabilityUpdate(BaseModel):
    slots: list[AvailabilityItem]


class AvailabilityOut(AvailabilityItem):
    id: int
    model_config = ConfigDict(from_attributes=True)
