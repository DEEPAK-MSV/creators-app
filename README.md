# Creators.app — Full-stack assignment starter

A modular creator registration, authentication, profile onboarding and bookings
dashboard built from the supplied PurpleMerit design exports. The
[frontend preview](frontend/README.md) runs independently. It stores profile, theme,
availability and booking changes locally in the browser. The separate API supports
PostgreSQL persistence.

## Stack

- **Frontend:** React, TypeScript, Vite, React Router, Firebase Authentication (email,
  Google, Apple and phone OTP when configured), responsive CSS and Tailwind utilities.
- **API:** Python 3.11+, FastAPI, SQLAlchemy 2, Pydantic, PostgreSQL.
- **Auth:** Firebase ID tokens are verified by the API when Firebase Admin credentials
  are configured. Local demo mode is available for development only.

## Run locally

For the frontend preview alone, skip to step 3 and use **Try a demo account**.

### 1. PostgreSQL

```bash
docker compose up -d db
```

### 2. API

```bash
cd backend
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. The frontend uses `/api` as a Vite proxy to the API.

## Firebase setup (Google + phone OTP)

1. Create a Firebase project and register a Web app.
2. In **Authentication → Sign-in method**, enable Google and Phone.
3. Add your local and deployed domains to **Authentication → Settings → Authorized
   domains**.
4. Copy the Web app config into `frontend/.env` (see `.env.example`).
5. Create a service account for server-side token verification. Set
   `FIREBASE_SERVICE_ACCOUNT_JSON` to the one-line JSON string, or set
   `FIREBASE_SERVICE_ACCOUNT_PATH` to a local service-account file path in
   `backend/.env`.
6. Never commit service-account JSON, private keys, or real `.env` files. For phone
   auth, use Firebase test phone numbers during development.

If Firebase is not configured, the UI exposes a clearly-labelled local demo sign-in.
Demo auth is not production authentication. The backend's `AUTH_REQUIRED=false` setting
is also development-only.

## Useful commands

```bash
# frontend
cd frontend && npm run build && npm run lint

# backend
cd backend && pytest
```

## Project structure

```text
creators-app/
├── frontend/                 # React application
│   └── src/
│       ├── app/              # Router and app shell
│       ├── components/       # Shared UI primitives
│       ├── features/         # Auth and booking feature modules
│       ├── lib/              # API client and Firebase setup
│       ├── pages/            # Route-level screens
│       └── styles/           # Design tokens and global styles
├── backend/                  # FastAPI application
│   └── app/
│       ├── api/routes/       # HTTP endpoints
│       ├── core/             # Settings, DB, auth
│       ├── models/           # SQLAlchemy entities
│       ├── schemas/          # Pydantic contracts
│       └── services/         # Business logic
└── docker-compose.yml
```

## Preview scope

The booking dashboard uses sample data. Calls, refunds, booking links and website
customization are browser previews. Sidebar items outside the supplied flows and the AI
agent are placeholders. For repeatable browser checks see the
[frontend test instructions](frontend/README.md#checks).
