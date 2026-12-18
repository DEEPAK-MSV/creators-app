from pydantic import BaseModel, ConfigDict, Field


class ProfileOut(BaseModel):
    id: int
    display_name: str
    email: str | None
    username: str
    photo_url: str | None = None
    model_config = ConfigDict(from_attributes=True)


class ProfileUpdate(BaseModel):
    display_name: str = Field(min_length=1, max_length=120)
    username: str = Field(min_length=3, max_length=40, pattern=r"^[a-zA-Z0-9_.]+$")
    photo_url: str | None = None
