# 🌍 TripSphere
## Full Stack Travel Booking & Property Management Platform

**TripSphere** is a full-stack web-based travel booking and property management platform designed to simplify hotel discovery, room availability, reservation management, pricing and customer support.

The platform provides different role-based portals for Travelers, Property Managers, Administrators and Booking Support. It combines a responsive frontend, Node.js backend API, Python-based pricing service and Docker-based infrastructure.

**Project Type:** Full Stack Web Application  
**Project Domain:** Travel & Hospitality Management  
**Architecture:** Client–Server Architecture with Modular Services  
**Deployment Environment:** Docker and Docker Compose  
**Repository:** https://github.com/arnav-1208/TripSphere

---

# 1. About the Project

TripSphere aims to provide a centralized digital platform where travelers can explore properties, compare room options, check availability and make reservations through a simple interface.

Property managers can manage room inventory and review reservation information. Administrators can access platform-level information, while support staff can look up booking and payment details.

The system is divided into multiple modules:

- User Authentication and Authorization
- Property Listing and Discovery
- Room and Inventory Management
- Availability Checking
- Reservation Management
- Pricing Calculation
- Sandbox Payment Processing
- Admin Dashboard
- Manager Dashboard
- Customer Support Portal

The project demonstrates how multiple application services can work together in a modular full-stack architecture.

**Implementation note:** This repository is an educational working demo. The current Node.js API uses JSON-file persistence and process-memory sessions. PostgreSQL and Redis are provisioned through Docker Compose but are not yet connected to the active API. Payment processing is simulated.

---

# 2. Project Objectives

The main objectives of TripSphere are:

1. Develop a centralized travel and property booking platform.
2. Provide a simple and responsive user interface.
3. Allow travelers to search and explore properties.
4. Provide room availability checking.
5. Simplify reservation and booking management.
6. Implement dynamic pricing calculations.
7. Provide role-based portals for different users.
8. Enable property managers to manage inventory.
9. Provide administrative monitoring features.
10. Demonstrate containerized full-stack application deployment.

---

# 3. Technology Stack

## Frontend Technologies

| Technology | Purpose |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Client-side functionality |
| Fetch API | Communication with backend APIs |

## Backend Technologies

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| JavaScript | Backend application logic |
| HTTP Server | Handles incoming API requests |
| REST-style APIs | Communication between frontend and backend |
| JSON File Storage | Current demo application persistence |

## Pricing Service

| Technology | Purpose |
|---|---|
| Python | Pricing service development |
| FastAPI | Pricing REST API framework |
| Pydantic | Request validation |
| Uvicorn | ASGI application server |

## Database and Infrastructure

| Technology | Purpose |
|---|---|
| PostgreSQL 16 | Relational database schema and provisioned service |
| Redis 7 | Provisioned cache infrastructure |
| Docker | Containerization |
| Docker Compose | Multi-container application orchestration |

## Development and Testing Tools

| Tool | Purpose |
|---|---|
| Git | Version control |
| GitHub | Source code hosting |
| GitHub Actions | CI workflow |
| Node.js Test Runner | Smoke testing |
| Pytest | Pricing service testing |
| PowerShell | Local development and Docker commands |

---

# 4. System Architecture

TripSphere follows a modular client-server architecture.

The browser communicates with the Node.js backend API for authentication, property information, bookings and user operations. The separate FastAPI service provides pricing and property-ranking functionality.

Docker Compose provisions the application containers and supporting infrastructure.

## Architecture Diagram

```mermaid
flowchart TB
    subgraph USERS["USER LAYER"]
        T["Traveler"]
        M["Property Manager"]
        A["Administrator"]
        S["Booking Support"]
    end

    subgraph FRONTEND["PRESENTATION LAYER"]
        WEB["HTML5 + CSS3 + JavaScript"]
        TP["Traveler Portal"]
        MP["Manager Portal"]
        AP["Admin Portal"]
        SP["Support Portal"]
    end

    subgraph BACKEND["APPLICATION LAYER"]
        API["Node.js Backend API"]
        AUTH["Authentication Module"]
        PROPERTY["Property Management"]
        BOOKING["Reservation Management"]
        PAYMENT["Sandbox Payment"]
        NOTIFY["Notifications"]
    end

    subgraph SERVICE["SERVICE LAYER"]
        FAST["Python FastAPI"]
        PRICE["Pricing Calculation"]
        RANK["Property Ranking"]
    end

    subgraph STORAGE["DATA AND INFRASTRUCTURE"]
        JSON[("JSON Demo Storage")]
        PG[("PostgreSQL Schema")]
        REDIS[("Redis")]
    end

    T --> WEB
    M --> WEB
    A --> WEB
    S --> WEB

    WEB --> TP
    WEB --> MP
    WEB --> AP
    WEB --> SP

    TP --> API
    MP --> API
    AP --> API
    SP --> API

    API --> AUTH
    API --> PROPERTY
    API --> BOOKING
    API --> PAYMENT
    API --> NOTIFY

    API --> JSON
    API --> FAST

    FAST --> PRICE
    FAST --> RANK

    PG -. "Future database integration" .- API
    REDIS -. "Future cache integration" .- API
```

**Architecture clarification:** JSON is the active API persistence layer. PostgreSQL and Redis are provisioned but are not currently active application integrations.

---

# 5. Data Flow Diagram (DFD)

## DFD Level 0 – Context Diagram

DFD Level 0 shows the overall interaction between the TripSphere system and external users.

```mermaid
flowchart LR
    T["Traveler"]
    M["Property Manager"]
    A["Administrator"]
    S["Booking Support"]

    SYS(("TRIPSPHERE<br/>TRAVEL BOOKING SYSTEM"))

    T -->|"Search, registration, dates, booking"| SYS
    SYS -->|"Properties, availability, booking status"| T

    M -->|"Inventory updates and requests"| SYS
    SYS -->|"Property and reservation information"| M

    A -->|"Administration requests"| SYS
    SYS -->|"Platform summary and reports"| A

    S -->|"Reservation lookup requests"| SYS
    SYS -->|"Booking and payment status"| S
```

## DFD Level 1 – Detailed Data Flow

DFD Level 1 explains the internal processes and data movement.

```mermaid
flowchart TB
    T["Traveler"]
    M["Property Manager"]
    A["Administrator"]
    S["Booking Support"]

    P1(("1.0 User Authentication"))
    P2(("2.0 Property Search"))
    P3(("3.0 Availability Checking"))
    P4(("4.0 Reservation Management"))
    P5(("5.0 Payment Processing"))
    P6(("6.0 Role-Based Management"))
    P7(("7.0 Pricing Service"))

    D1[("D1: User Data")]
    D2[("D2: Property Data")]
    D3[("D3: Reservation Data")]
    D4[("D4: Payment Data")]

    T --> P1
    P1 <--> D1

    T --> P2
    P2 <--> D2

    P2 --> P3
    P3 --> P7
    P7 --> P3
    P3 <--> D2

    T --> P4
    P4 <--> D3

    P4 --> P5
    P5 <--> D4

    M --> P6
    A --> P6
    S --> P6

    P6 <--> D1
    P6 <--> D2
    P6 <--> D3
    P6 <--> D4
```

---

# 6. Database Design

The project contains a PostgreSQL relational schema in:

`database/schema.sql`

The schema provides a starting point for organizing the main entities and their relationships.

## Main Database Tables

| Table | Description |
|---|---|
| users | User accounts and roles |
| properties | Property information |
| room_types | Room categories, capacity and prices |
| reservations | Reservation and booking information |
| payments | Payment transaction records |
| inventory_holds | Temporary room inventory holds |

## Entity Relationship Diagram (ER Diagram)

```mermaid
erDiagram
    USERS ||--o{ RESERVATIONS : creates
    USERS ||--o{ INVENTORY_HOLDS : owns
    PROPERTIES ||--o{ ROOM_TYPES : contains
    ROOM_TYPES ||--o{ RESERVATIONS : booked_for
    ROOM_TYPES ||--o{ INVENTORY_HOLDS : held_for
    RESERVATIONS ||--o{ PAYMENTS : has

    USERS {
        uuid id PK
        varchar name
        varchar email UK
        text password_hash
        varchar role
        timestamptz created_at
    }

    PROPERTIES {
        uuid id PK
        varchar name
        varchar city
        varchar country
        text description
        numeric rating
        timestamptz created_at
    }

    ROOM_TYPES {
        uuid id PK
        uuid property_id FK
        varchar name
        smallint capacity
        numeric nightly_rate
        integer inventory_count
    }

    RESERVATIONS {
        uuid id PK
        varchar reference UK
        uuid user_id FK
        uuid room_type_id FK
        date check_in
        date check_out
        smallint guests
        varchar status
        numeric total
        timestamptz created_at
    }

    PAYMENTS {
        uuid id PK
        uuid reservation_id FK
        varchar provider_reference
        numeric amount
        varchar status
        timestamptz created_at
    }

    INVENTORY_HOLDS {
        uuid id PK
        uuid room_type_id FK
        uuid user_id FK
        date check_in
        date check_out
        timestamptz expires_at
        varchar status
    }
```

**Note:** This ER diagram represents the PostgreSQL schema starter, not the currently active JSON-file data store.

---

# 7. Main Application Modules

## 7.1 Traveler Module

- User registration and login.
- Search and browse properties.
- View room details.
- Check availability.
- Make reservations.
- Simulate payment.
- View booking history.
- Cancel eligible reservations.
- View notifications.

## 7.2 Property Manager Module

- Manager login.
- Access manager workspace.
- Review managed property information.
- View reservation details.
- Update room inventory through the available API.

## 7.3 Administrator Module

- Administrator login.
- Access administration dashboard.
- Review platform summary.
- View property and reservation information.
- Review available booking and revenue metrics.

## 7.4 Booking Support Module

- Support staff login.
- Open support workspace.
- Search booking information.
- Review reservation and payment status.

## 7.5 Pricing Module

- Calculate booking price.
- Apply seasonal multiplier.
- Apply discount.
- Calculate tax.
- Return total price.
- Rank supplied property results.

---

# 8. Project Workflow

```mermaid
flowchart TD
    A["Open TripSphere Website"]
    B["User Login or Registration"]
    C["Search Properties"]
    D["Select Property and Room"]
    E["Choose Travel Dates"]
    F{"Availability Valid?"}
    G["Create Reservation"]
    H["Sandbox Payment"]
    I{"Payment Successful?"}
    J["Confirm Reservation"]
    K["Display Payment Failure"]
    L["Show Booking in Traveler Portal"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F -- No --> D
    F -- Yes --> G
    G --> H
    H --> I
    I -- Yes --> J
    I -- No --> K
    J --> L
```

---

# 9. Project Folder Structure

```text
TripSphere/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── database/
│   └── schema.sql
│
├── docs/
│   └── ARCHITECTURE.md
│
├── frontend/
│   └── public/
│       ├── index.html
│       ├── traveler.html
│       ├── manager.html
│       ├── admin.html
│       ├── support.html
│       ├── app.js
│       ├── portal.js
│       ├── styles.css
│       └── portal.css
│
├── pricing-service/
│   ├── Dockerfile
│   ├── main.py
│   ├── requirements.txt
│   └── test_pricing.py
│
├── tests/
│   └── smoke.test.js
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── README.md
├── .env.example
└── .gitignore
```

---

# 10. Installation and Setup

## Prerequisites

- Docker Desktop
- Docker Compose
- Git
- Node.js 20+
- Python 3.10+

## Step 1: Clone the Repository

```bash
git clone https://github.com/arnav-1208/TripSphere.git
```

```bash
cd TripSphere
```

## Step 2: Configure Environment

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Review local environment settings before starting the project.

## Step 3: Build Docker Images

```bash
docker compose build
```

## Step 4: Start All Services

```bash
docker compose up --build -d
```

## Step 5: Verify Containers

```bash
docker compose ps
```

## Step 6: View Application Logs

```bash
docker compose logs --tail=100
```

---

# 11. Application URLs

The current local port configuration can use:

| Component | URL |
|---|---|
| TripSphere Website | http://localhost:5005 |
| Backend Health | http://localhost:5005/api/health |
| Pricing API | http://localhost:8005/health |
| Pricing API Documentation | http://localhost:8005/docs |
| PostgreSQL | localhost:5436 |
| Redis | localhost:6382 |

Host ports may be different if changed in `docker-compose.yml`.

---

# 12. Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| Traveler | traveler@tripsphere.demo | Traveler@123 |
| Manager | manager@tripsphere.demo | Manager@123 |
| Administrator | admin@tripsphere.demo | Admin@123 |
| Support | support@tripsphere.demo | Support@123 |

These are educational demo accounts for local testing only. Replace them before public or production deployment.

---

# 13. API Endpoints

| Method | Endpoint | Function |
|---|---|---|
| GET | /api/health | API health |
| POST | /api/auth/register | User registration |
| POST | /api/auth/login | User authentication |
| GET | /api/auth/me | Current user |
| POST | /api/auth/logout | User logout |
| GET | /api/properties | Property listing |
| GET | /api/properties/:id | Property details |
| GET | /api/availability | Availability checking |
| POST | /api/bookings | Create reservation |
| GET | /api/bookings | View reservations |
| POST | /api/bookings/:id/cancel | Cancel reservation |
| POST | /api/payments/sandbox | Simulated payment |
| GET | /api/manager/properties | Manager properties |
| GET | /api/manager/bookings | Manager reservations |
| PATCH | /api/manager/rooms | Update inventory |
| GET | /api/admin/summary | Admin summary |
| GET | /api/support/bookings | Support lookup |
| GET | /api/notifications | Notifications |

---

# 14. Testing

### Node.js Tests

```bash
npm test
```

### Pricing Service Tests

```bash
pip install -r pricing-service/requirements.txt
```

```bash
pytest pricing-service/test_pricing.py
```

### Backend Health Check

```powershell
Invoke-RestMethod http://localhost:5005/api/health
```

### Pricing Health Check

```powershell
Invoke-RestMethod http://localhost:8005/health
```

### PostgreSQL Health Check

```powershell
docker compose exec postgres pg_isready -U tripsphere -d tripsphere
```

### Redis Health Check

```powershell
docker compose exec redis redis-cli ping
```

Expected Redis response:

`PONG`

---

# 15. Security and Current Limitations

TripSphere is an educational project and requires further work before production use.

Current implementation limitations:

- The Node.js API uses JSON-file persistence.
- PostgreSQL is provisioned but not yet used by the active API.
- Redis is provisioned but not yet integrated.
- Sessions are stored in process memory.
- Payments are simulated and do not process real money.
- Property-level authorization and concurrency-safe inventory management require further implementation.

Recommended future improvements:

1. Integrate PostgreSQL repositories and migrations.
2. Implement transactional inventory management.
3. Add concurrency-safe room reservation handling.
4. Integrate Redis for caching and persistent sessions.
5. Add secure authentication and authorization.
6. Integrate a real payment provider with verified webhooks.
7. Add email and SMS notifications.
8. Add automated end-to-end testing.
9. Add monitoring, backups and audit logs.
10. Prepare a production deployment pipeline.

---

# 16. Future Scope

- Real-time room availability.
- Advanced property filters.
- Secure payment gateway integration.
- Booking invoice generation.
- Email and SMS booking confirmations.
- Redis caching and background processing.
- Advanced analytics and reporting.
- Cloud hosting and automated CI/CD.
- Mobile application integration.

---

# 17. Project Information

**Project Name:** TripSphere  
**Project Domain:** Travel and Hospitality  
**Project Category:** Full Stack Web Development  
**Architecture:** Modular Client–Server Architecture  
**Frontend:** HTML, CSS, JavaScript  
**Backend:** Node.js  
**Pricing Service:** Python FastAPI  
**Infrastructure:** Docker, PostgreSQL, Redis  
**Source Code:** https://github.com/arnav-1208/TripSphere

---

## Conclusion

TripSphere demonstrates a modular full-stack travel booking application with property discovery, reservation management, role-specific workspaces and pricing functionality.

The project brings together frontend development, backend API development, service separation, database schema design, containerization and automated testing concepts.

It provides a foundation for further development into a complete travel and hospitality management platform.

**Developed as a Full Stack Software Engineering Project.**
