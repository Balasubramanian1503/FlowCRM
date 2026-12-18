# FlowCRM – Customer Relationship Management API

A modular CRM backend built with Node.js, TypeScript, Express, PostgreSQL and Prisma. It supports account registration/login, contacts, sales leads, dashboard metrics, validation, pagination, filtering and per-user data isolation.

## Requirements
- Node.js 20+
- Docker Desktop (or a local PostgreSQL 14+ server)

## Run locally

```bash
npm install
cp .env.example .env
# Start PostgreSQL with Docker:
docker compose up -d
# Generate Prisma client and create database tables:
npm run db:generate
npm run db:migrate
# Start the API:
npm run dev
```

API base URL: `http://localhost:4000/api/v1`
Health check: `GET http://localhost:4000/api/health`

## API overview

| Method | Endpoint | Auth | Purpose |
|---|---|---:|---|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Login and receive JWT |
| GET | `/auth/me` | Yes | Current user |
| GET | `/contacts?page=1&limit=10&search=alex` | Yes | List/search contacts |
| POST | `/contacts` | Yes | Create contact |
| GET | `/contacts/:id` | Yes | Get contact and linked leads |
| PATCH | `/contacts/:id` | Yes | Update contact |
| DELETE | `/contacts/:id` | Yes | Delete contact |
| GET | `/leads?page=1&limit=10&status=NEW` | Yes | List/filter leads |
| POST | `/leads` | Yes | Create lead |
| GET | `/leads/:id` | Yes | Get lead |
| PATCH | `/leads/:id` | Yes | Update lead |
| DELETE | `/leads/:id` | Yes | Delete lead |
| GET | `/leads/stats` | Yes | Dashboard metrics |

Protected endpoints require `Authorization: Bearer <token>`.

## Example requests

Register:
```json
{ "name": "Alex Morgan", "email": "alex@example.com", "password": "SecurePass123" }
```

Create contact:
```json
{ "name": "Jordan Lee", "email": "jordan@example.com", "company": "Acme", "phone": "+1-555-0100" }
```

Create lead:
```json
{ "title": "Website redesign", "description": "Potential redesign project", "status": "NEW", "source": "WEBSITE", "value": 12500 }
```

## Security and design decisions
- Passwords are hashed using bcrypt (12 rounds); hashes are never returned by API responses.
- JWT secrets are read from environment variables and validated at startup.
- All contact and lead reads/updates/deletes are scoped to the authenticated owner to prevent cross-account access.
- Lead-to-contact association is checked against the current owner.
- Zod validates request bodies and query parameters; unknown/invalid values are rejected.
- Prisma parameterizes database queries; no SQL string concatenation is used.
- Helmet adds common HTTP security headers, CORS is restricted to configured origins, request bodies are size-limited, and rate limiting is enabled.
- Pagination has a maximum page size of 100; common owner/status/search access paths have indexes.
- Centralized error handling avoids leaking stack traces or internal database messages to clients.

## Notes before production
Use a strong unique JWT secret, TLS, managed PostgreSQL with backups, a secret manager, structured logging/monitoring, automated tests, and refresh-token/session revocation if long-lived sessions are required. Configure CORS to the exact deployed frontend origin. Add migrations to source control.


## Customer Support CRM frontend
The `client/` folder contains the React + TypeScript support desk. It includes sign-in/registration, support overview, ticket creation, ticket status updates, customer list and support insights.

### Start the website
In a second terminal, from the project root:
```powershell
npm install --prefix client
npm run dev --prefix client
```
Open http://localhost:5173. Keep the API running on port 4000.

### Add the support ticket database table
After updating the project files, run from the root:
```powershell
npm run db:generate
npm run db:migrate
```
When Prisma asks for a migration name, enter `add_support_tickets`.

API endpoints (JWT protected): `GET/POST /api/v1/tickets`, `PATCH/DELETE /api/v1/tickets/:id`, and `GET /api/v1/tickets/stats`. Existing contacts are used as customers and existing leads remain available.
