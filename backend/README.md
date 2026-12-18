# Creators API

FastAPI service for creator profiles, booking requests and weekly availability.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

The API creates local development tables on startup. Use Alembic migrations for
production. PostgreSQL is the default in the root Docker Compose setup; SQLite is
supported for isolated tests by overriding `DATABASE_URL`.

## Routes

- `GET /health`
- `GET /api/profile/me`
- `GET /api/bookings`
- `POST /api/bookings/{id}/respond` — `{ "status": "accepted" | "declined" }`
- `GET /api/availability`
- `PUT /api/availability`

  ```json
  {
    "slots": [
      { "weekday": 0, "start_time": "10:00", "end_time": "18:00", "enabled": true }
    ]
  }
  ```

## Firebase token verification

Set `AUTH_REQUIRED=true` and configure either `FIREBASE_SERVICE_ACCOUNT_JSON` or
`FIREBASE_SERVICE_ACCOUNT_PATH`. The API validates Firebase ID tokens using Firebase
Admin. Keep credentials outside source control. `AUTH_REQUIRED=false` plus `demo-token`
is for local evaluation only.
