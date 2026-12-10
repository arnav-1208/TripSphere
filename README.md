# TripSphere — Travel Search, Hotel Inventory & Reservation Platform

A modular full-stack travel reservation demo with a separate frontend, Node.js API, FastAPI pricing service, relational schema, Docker configuration and role-based workspaces.

## Project layout

```text
TripSphere/
├── frontend/public/       # Website UI and separate role pages
│   ├── index.html         # Public travel discovery and booking
│   ├── traveler.html      # Traveler booking dashboard
│   ├── manager.html       # Property inventory and reservations
│   ├── admin.html         # Platform metrics and reservations
│   ├── support.html       # Booking support desk
│   ├── portal.js          # Role dashboard API integration
│   ├── app.js             # Public booking UI and checkout
│   ├── styles.css         # Public site design
│   └── portal.css         # Workspace design system
├── backend/               # Node.js API and local JSON demo store
├── pricing-service/       # FastAPI pricing and ranking service
├── database/schema.sql    # PostgreSQL schema starter
├── docs/                  # Architecture and flow documentation
├── tests/                 # API smoke tests
└── docker-compose.yml
```

## Requirements
- Node.js 20+
- Python 3.10+ (only for the pricing service)
- Docker Desktop (optional)

## Run locally on Windows PowerShell

From the project root:

```powershell
npm start
```

Open **http://localhost:5000**. The API health endpoint is **http://localhost:5000/api/health**.

The backend serves the independently organized frontend files from `frontend/public`. The demo API persists records in `backend/data/db.json` and creates the file on first run.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Traveler | traveler@tripsphere.demo | Traveler@123 |
| Property manager | manager@tripsphere.demo | Manager@123 |
| Platform admin | admin@tripsphere.demo | Admin@123 |
| Booking support | support@tripsphere.demo | Support@123 |

Sign in from the public homepage. Manager, admin and support accounts get a workspace shortcut in the top navigation. Traveler can open **My trips** or `/traveler.html`.

## Pages
- `/` — public destination search, curated hotel listings, room selection and sandbox checkout.
- `/traveler.html` — personal reservations and cancellation.
- `/manager.html` — room inventory updates and reservation overview.
- `/admin.html` — user/property/booking/revenue metrics and platform reservations.
- `/support.html` — reservation and payment-status lookup.

## Implemented API
- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/properties`, `GET /api/properties/:id`, `GET /api/availability`
- `POST /api/bookings`, `GET /api/bookings`, `POST /api/bookings/:id/cancel`
- `POST /api/payments/sandbox`
- `GET /api/manager/properties`, `GET /api/manager/bookings`, `PATCH /api/manager/rooms`
- `GET /api/admin/summary`, `GET /api/support/bookings`, `GET /api/notifications`

## Pricing service

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r pricing-service/requirements.txt
uvicorn main:app --app-dir pricing-service --reload --port 8000
```

API docs: `http://localhost:8000/docs`.

## Docker

Docker compose is supplied as a development stack. Run `docker compose up --build -d` from the root. Review the compose file and environment values before deployment.

## Important implementation notes

This is a working educational demo. The booking API uses a local JSON store and in-memory demo sessions; PostgreSQL schema and Redis are supplied as infrastructure starters, not the active persistence layer. Payment is a sandbox simulation only. Before production use, implement PostgreSQL transactions/locking for overlapping stays, durable sessions, property-level manager ownership, verified payment webhooks, refund reconciliation, rate limiting, CSRF/CORS hardening, audit logs, backups, monitoring and full concurrency/security/E2E tests. Do not use real customer or payment data.
