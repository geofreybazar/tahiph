# Backend Architecture

**Status:** Approved by owner 2026-12-05
**Date:** 2026-12-05
**Scope:** Milestones 1 and 2 (specifications 01, 02, 03). Later modules follow the
same rules and are added to this document with their specifications.
**Related:** [System overview](system-overview.md) · [Multi-tenancy](multi-tenancy.md) ·
[Database](database-architecture.md) · [Authentication](authentication.md) ·
[Security](security.md) · [API conventions](api-conventions.md)

## 1. Repository layout

One repository with npm workspaces ([ADR-0003](../adr/0003-repository-layout-and-shared-contracts.md)).

```
tahiph/
  backend/              NestJS API
  frontend/             Vite app: tenant portal + platform admin
  storefront/           Next.js app (created in Milestone 4)
  packages/
    contracts/          Zod schemas and the types inferred from them, shared by all apps
  docs/  specs/
```

No build orchestrator beyond npm workspaces until build times make one necessary.

## 2. Layers

```mermaid
flowchart LR
    REQ[HTTP request] --> G[Guards]
    G --> P[Validation pipe]
    P --> C[Controller]
    C --> S[Service]
    S --> D[Tenant-scoped data access]
    D --> DB[(PostgreSQL)]
    S --> X[Mail / Files / Audit]
    C --> M[Response mapping]
    M --> RES[HTTP response]
    G -. errors .-> F[Exception filter]
    S -. errors .-> F
    F --> RES
```

| Layer | Does | Does not |
|---|---|---|
| Controller | Routes, declares the permission, reads validated input, calls one service method, returns the mapped result | Business rules, database access |
| Service | Business rules, transactions, calls to other modules' services | HTTP details, raw request objects |
| Data access | Prisma queries through the tenant-scoped client | Business decisions |
| Infrastructure modules | Mail, files, scheduling, audit recording | Feature rules |

Rules:

- A module reaches another module only through that module's exported service, never
  its tables.
- A service never returns a Prisma model to a controller as the response; a mapping
  function produces the response type defined in `packages/contracts`.
- Multi-step writes run in one transaction, with the audit entry inside it.
- Emails are sent after the transaction commits. A send failure is logged and never
  rolls back the change (specifications: ER-AUTH-009, ER-ONB-009, ER-PLAT-011).

## 3. Request pipeline

Order matters; each step can stop the request.

| # | Step | Purpose |
|---|---|---|
| 1 | Request ID and logging | Every request gets an ID that appears in logs and error responses |
| 2 | Security headers, CORS, origin check | See [Security](security.md) |
| 3 | Rate limit | Per IP, and per account on authentication routes |
| 4 | Authentication guard | Verifies the access token and its audience (tenant or platform) |
| 5 | Tenant context guard | Loads membership and tenant; refuses suspended or closed tenants; applies date-based status changes (BR-PLAT-018) |
| 6 | Permission guard | Checks the permission the route declares |
| 7 | Subscription guard | Refuses writes while *Past due* (BR-PLAT-007), except routes marked as allowed |
| 8 | Validation pipe | Parses the body, query, and parameters with the route's Zod schema; unknown fields are rejected |
| 9 | Controller → service | |
| 10 | Exception filter | Turns every error into the one error format |

Routes are **closed by default**: a route with no access declaration fails at startup
or in a test, so an endpoint cannot be public by accident. Public routes are marked
explicitly.

Three route groups, each with its own guard set (see [System overview §3](system-overview.md)):
`/api/v1/...` public, `/api/v1/...` tenant, and `/api/v1/platform/...`.

## 4. Modules for Milestones 1 and 2

| Module | Responsibility | Specification |
|---|---|---|
| `config` | Loads and validates environment variables at startup; the app refuses to start if one is missing or malformed | — |
| `database` | Prisma client; the tenant-scoped client; the system-context client; transaction helper | Multi-tenancy |
| `common` | Guards, decorators (`@Public`, `@RequirePermission`, `@AllowWhenPastDue`), validation pipe, exception filter, pagination helpers | — |
| `auth` | Tenant sign-in, refresh, sign-out, current account, email verification, password reset and change, sessions | 03 |
| `platform-auth` | Platform sign-in and sessions; the command that creates a Super Admin | 03 |
| `permissions` | The role-to-permission map; the permission guard | 03, D-07 |
| `registration` | Business registration, slug rules and availability | 02 |
| `tenants` | Own-tenant profile, branding, slug change, onboarding checklist | 02 |
| `team` | Members, invitations | 02 |
| `subscriptions` | Plans, limits, usage, status transitions, tenant subscription page, requests | 01 |
| `platform` | Tenant list and detail, suspend, reactivate, extend trial, change slug, record and void payments, payment instructions, audit log reader | 01 |
| `audit-logs` | One `record()` operation used by all modules; no update or delete | 14 (recording only) |
| `mail` | Sends templated emails through the chosen provider | D-12 |
| `files` | Validates, stores, and deletes files; tracks usage | D-11 |
| `scheduler` | Daily jobs: status transitions, reminder emails, cleanup | 01, 02 |

Dependency direction: feature modules depend on `common`, `database`, `permissions`,
`audit-logs`, `mail`, and `files`. Infrastructure modules never depend on feature
modules. `platform` may call `subscriptions`, `tenants`, and `team` services; none of
them call `platform`.

Modules are created by the task that first needs them, not in advance.

### The onboarding checklist stays open for extension

Each feature module registers its checklist items (key, label, link, and a function
that answers "done?" from real data) with the `tenants` module. Adding an item later
changes only the new feature's module (FR-ONB-015).

## 5. Tenant-scoped data access

The mechanism behind Layers 1 and 4 of [Multi-tenancy §3](multi-tenancy.md), decided in
[ADR-0002](../adr/0002-tenant-isolation-with-scoped-client-and-rls.md):

- Feature services receive a **tenant-scoped Prisma client** for the current request.
  It adds the tenant condition to every query on tenant-owned tables, sets the tenant
  on creates, and sets the PostgreSQL tenant setting that Row-Level Security reads.
- A **system-context client** exists for the few flows that have no tenant yet or span
  tenants: sign-in, registration, accepting an invitation by token, scheduled jobs, and
  platform operations. Its use is limited to a short list of services, enforced by a
  lint rule or test, and reviewed in every pull request that touches the list.
- The unscoped Prisma client is not injectable into feature modules.

## 6. Validation and contracts

[ADR-0003](../adr/0003-repository-layout-and-shared-contracts.md): request and response
shapes are Zod schemas in `packages/contracts`. The backend validates with them through
one validation pipe; the frontends build forms and types from the same schemas. A rule
such as the password policy or the slug format is written once.

Request schemas are strict (unknown fields rejected). Server-only rules that need the
database (uniqueness, limits, state) live in services.

## 7. Errors

- Services throw typed application errors carrying a stable code (for example
  `PLAN_LIMIT_REACHED`). Codes are listed in [API conventions §6](api-conventions.md).
- The exception filter maps them to the HTTP status and the standard error body.
- Unexpected errors return a generic 500 with the request ID; details go to the log only.
- Not-found and not-yours are the same error.

## 8. Configuration

All configuration comes from environment variables, validated at startup. Groups:
database URLs (application role and migration role), token secrets (tenant and
platform), cookie settings, allowed origins, base domain, mail provider, file storage
provider, rate-limit values, and the trial and grace lengths.

`backend/.env.example` lists every variable with a placeholder. Real `.env` files are
never committed.

## 9. Background work

Milestones 1 and 2 need only daily jobs and after-commit emails. They use the NestJS
scheduling module inside the API process, with a PostgreSQL advisory lock so a job runs
once even with several API instances. Each job is safe to run twice (it checks what it
already did), which is how "no email is sent twice" (AC-PLAT-019) is met.

Redis and BullMQ are introduced when a feature needs queued, retried, or per-item
delayed work — expected with appointment reminders (D-24).

## 10. Logging and health

- Structured JSON logs with request ID, route, status, duration, account ID, and tenant
  ID. Never passwords, tokens, cookies, or request bodies of authentication routes.
- `GET /api/v1/health` reports the API and database state for the host's health check.

## 11. Testing

| Kind | Tool | What |
|---|---|---|
| Unit | Vitest | Services with pure rules: dates and periods, plan limits, slug rules, token rotation logic |
| Integration / API | Vitest + Supertest against a real PostgreSQL (Docker locally, a service container in CI) | Every endpoint: success, validation, authentication, permission, tenant isolation, error format |
| Database | Same setup | Constraints, Row-Level Security policies, migrations apply cleanly from empty |

- No mocked database for API tests; isolation cannot be proven against a mock.
- A shared helper creates two tenants with users and returns signed-in clients, so each
  endpoint's isolation test is a few lines.
- Mail and file storage are replaced by in-memory fakes in tests.
- Each test file starts from a clean database state.

## 12. Dependencies to approve

Beyond NestJS, Prisma, and the test tools (Vitest and Supertest, [ADR-0004](../adr/0004-backend-on-esm-with-vitest.md)), the plan will ask approval for:
an Argon2 library, a rate-limiting module, a security-headers middleware, a cookie
parser, the NestJS scheduling module, Zod, an image library (type, dimensions, metadata
stripping), and the SDKs of the chosen mail and storage providers. Exact packages and
versions are confirmed against current documentation in the implementation plan.
