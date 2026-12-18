import pytest
from fastapi.testclient import TestClient
from firebase_admin import auth
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app import main
from app.core import database, security


@pytest.fixture
def client(tmp_path, monkeypatch):
    engine = create_engine(f"sqlite:///{tmp_path / 'test.db'}")
    monkeypatch.setattr(main, "engine", engine)
    monkeypatch.setattr(database, "SessionLocal", sessionmaker(bind=engine))
    monkeypatch.setattr(security.settings, "auth_required", True)
    monkeypatch.setattr(security, "firebase_app", lambda: object())

    def verify(token, app):
        if token not in ("alice", "bob"):
            raise ValueError("Invalid test token")
        return {"uid": token, "name": token.title()}

    monkeypatch.setattr(auth, "verify_id_token", verify)
    with TestClient(main.app) as session:
        session.headers["Authorization"] = "Bearer alice"
        yield session
    engine.dispose()


@pytest.mark.parametrize("token", [None, "invalid", "demo-token"])
def test_required_auth(client, token):
    if token is None:
        del client.headers["Authorization"]
    else:
        client.headers["Authorization"] = f"Bearer {token}"
    assert client.get("/api/profile/me").status_code == 401


def test_profile_persistence_and_unique_username(client):
    url = "/api/profile/me"
    profile = {"display_name": "Alice Smith", "username": "ASmith"}
    assert client.put(url, json=profile).status_code == 200
    assert client.get(url).json()["username"] == "asmith"

    client.headers["Authorization"] = "Bearer bob"
    assert client.put(url, json=profile).status_code == 409
    assert client.get(url).json()["display_name"] == "Bob"


def test_availability_preserved_after_invalid_update(client):
    url = "/api/availability"
    slot = {"weekday": 2, "start_time": "09:00", "end_time": "10:00"}
    saved = client.put(url, json={"slots": [slot]})
    assert saved.status_code == 200
    assert saved.json()[0]["weekday"] == 2

    invalid = dict(slot, end_time="08:00")
    assert client.put(url, json={"slots": [invalid]}).status_code == 422
    assert client.get(url).json() == saved.json()


def test_booking_ownership_and_response(client):
    booking = client.get("/api/bookings").json()[0]
    url = f"/api/bookings/{booking['id']}/respond"
    payload = {"status": "accepted"}
    bob = {"Authorization": "Bearer bob"}
    assert client.post(url, headers=bob, json=payload).status_code == 404
    assert client.post(url, json=payload).json()["status"] == "accepted"
    assert client.post(url, json={"status": "declined"}).status_code == 409
    assert client.get("/api/bookings").json()[0]["status"] == "accepted"
