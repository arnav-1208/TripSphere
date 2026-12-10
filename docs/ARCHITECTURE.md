# TripSphere Architecture

```mermaid
flowchart LR
  T[Traveler browser] --> FE[Frontend static pages]
  M[Property manager] --> FE
  A[Platform admin] --> FE
  S[Booking support] --> FE
  FE --> API[Node.js booking API]
  API --> JSON[(Local JSON demo store)]
  API -. target relational store .-> PG[(PostgreSQL schema)]
  FE --> PY[FastAPI pricing service]
  API -. optional cache/jobs .-> R[(Redis)]
```

## Service responsibilities
- Frontend: public discovery and booking flow plus independent traveler, manager, administrator and support workspaces.
- Backend: authentication, property catalog, availability, reservations, sandbox payment state, cancellation, inventory administration and summary endpoints.
- Pricing service: decimal-safe pricing quote and property ranking.
- PostgreSQL: documented target schema; the current local API still persists to JSON.
- Redis: provisioned for future caching and background jobs; not currently required by the demo API.

## Booking flow

```mermaid
flowchart TD
  A[Search destination] --> B[Open property]
  B --> C[Select room and dates]
  C --> D{Valid and available?}
  D -- No --> E[Show safe validation error]
  D -- Yes --> F[Create pending-payment reservation]
  F --> G[Sandbox checkout]
  G --> H{Payment outcome}
  H -- Success --> I[Confirm booking]
  H -- Failure --> J[Keep booking unconfirmed]
  I --> K[Traveler dashboard]
```

## Security note
This is a learning/demo application. Demo sessions are process-memory only, and the local persistence adapter is JSON. Replace with durable auth, PostgreSQL transactions, property-level authorization, rate limiting, CSRF/CORS policy and verified payment webhooks before production deployment.
