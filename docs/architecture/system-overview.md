# System Overview (proposal)

**Status:** Approved by owner 2026-12-05 — open items remain in the [decision log](../decision-log.md)
**Date:** 2026-12-05
**Related:** [Constitution](../constitution.md) · [PRD](../../specs/00-product/PRD.md) ·
[Decision log](../decision-log.md) · [Multi-tenancy](multi-tenancy.md)

This is the proposed high-level architecture for review. It contains no data models,
endpoints, or code. The detailed architecture documents (frontend, backend, database,
authentication, security, API conventions) are written in SDD Phase 4, after the PRD and
the feature specifications are approved. Items marked `D-nn` are open in the decision log.

## 1. Shape of the system

```mermaid
flowchart TB
    subgraph Users
        V[Visitor / Customer]
        T[Tenant owner and staff]
        S[Super Admin]
    end

    subgraph Frontends
        SF["Storefront app (Next.js)<br/>{slug}.tahiph.ph"]
        FE["Portal + Platform Admin app (Vite)<br/>app.tahiph.ph"]
    end

    subgraph Backend
        API["NestJS REST API<br/>api.tahiph.ph"]
        JOBS["Background workers<br/>(BullMQ, added when needed)"]
    end

    DB[(PostgreSQL)]
    REDIS[(Redis<br/>added when needed)]
    FILES[File storage]
    MAIL[Email service]
    PAY[PayMongo<br/>later]

    V --> SF
    T --> FE
    S --> FE
    SF -->|public endpoints| API
    FE -->|authenticated endpoints| API
    API --> DB
    API --> FILES
    API --> MAIL
    API --> REDIS
    REDIS --> JOBS
    JOBS --> DB
    JOBS --> MAIL
    PAY -.->|signed webhooks| API
```

One backend and one database serve all three experiences. The frontends never talk to
the database, file storage, or email service directly.

## 2. Components and responsibilities

| Component | Responsibility | Notes |
|---|---|---|
| **Portal + Platform Admin app** | The tenant business portal and the platform administration area. React, Vite, shadcn/ui. | One app, two route areas with separate layouts; admin code is loaded only for admins (D-02). |
| **Storefront app** | Public pages for each tenant, styled by that tenant's branding settings. | Next.js, rendered on the server for search engines and link previews ([ADR-0001](../adr/0001-storefront-on-nextjs.md)). It has no database access; it reads only the API's public endpoints. |
| **API** | All business rules, validation, authentication, authorization, tenant isolation, and data access. | NestJS modules per domain area, added as specifications are approved. |
| **PostgreSQL** | The single source of truth. | Shared database and schema; every tenant-owned row carries its tenant (see [Multi-tenancy](multi-tenancy.md)). |
| **Background workers** | Scheduled and retried work: reminders, emails in bulk, cleanup. | Not part of the foundation (D-24). |
| **File storage** | Logos, gallery images, reference photos, client documents. | Provider open (D-11). |
| **Email service** | Verification, password reset, invitations, notifications. | Provider open (D-12). |
| **PayMongo** | Online payments. | Only after the payment specifications (D-08, D-09). |

## 3. Three kinds of API access

| Access | Caller | Tenant comes from | Can see |
|---|---|---|---|
| **Public** | Storefront, no login | The storefront hostname | Only what the tenant published: profile, branding, services, gallery. Can submit inquiries. |
| **Tenant** | Signed-in tenant user | The user's membership, checked on the server | That tenant's data, limited by role |
| **Platform** | Signed-in Super Admin | Chosen explicitly per action, and logged | Platform data; tenant data only through audited admin operations |

These are separate route groups with separate guards, so a mistake in one cannot open
another.

## 4. Request flow (tenant portal)

1. The browser sends a request with a short-lived access token.
2. The authentication guard verifies the token and loads the user.
3. Tenant context is resolved from the user's membership — one central step.
4. The authorization guard checks the user's role against the permission the endpoint needs.
5. The request body is validated against its DTO; unknown fields are rejected.
6. The service runs the business operation. All data access is scoped to the tenant.
7. The response is mapped to a response DTO. Errors pass through one exception filter
   and leave in one format.
8. Important operations write an audit log entry.

## 5. Authentication (summary)

- Passwords are stored only as hashes.
- The access token is short-lived and held in browser memory, not in local storage.
- The refresh token is long-lived, sent only as a `Secure`, `HttpOnly` cookie, stored
  hashed on the server, and replaced on every use. Reuse of an old refresh token revokes
  the whole session family.
- Logout, password change, and suspension revoke refresh tokens.
- Sign-in, registration, and password-reset endpoints are rate limited.
- Tenant users and platform admins sign in through separate endpoints.

Full detail belongs in `docs/architecture/authentication.md` (Phase 4).

## 6. Files

- Uploads go through the API, or through short-lived signed upload permissions that the
  API issues after checking the user and the file's type and size.
- Each file record belongs to a tenant and is marked public (storefront images) or
  private (client documents, measurement photos).
- Private files are served only through short-lived signed links issued after an
  authorization check.

## 7. Payments

Two separate areas that share no tables for money:

| | Customer payments | Subscription payments |
|---|---|---|
| Who pays whom | Customer → tenant | Tenant → TahiPh |
| Owner of the record | The tenant | The platform |
| MVP | Recorded by hand by tenant staff (D-08) | Plan and paid-until date set by the Super Admin (D-09) |
| Later | Online through the tenant's own gateway account | Automated billing |

In both areas an internal payment record is distinct from a gateway transaction. A
gateway event is verified by signature, stored, and then matched to an internal record;
it never edits balances directly.

## 8. Deployment (sketch)

| Piece | Needs |
|---|---|
| API | A Node host; environment-based configuration; health check endpoint |
| Portal + admin app | Static hosting |
| Storefront app | A host that runs Next.js; wildcard subdomain `*.tahiph.ph` with TLS; the base domain is configuration (D-03) |
| Database | Managed PostgreSQL with daily backups and point-in-time recovery if available |
| Environments | Local, staging, production (D-13) |
| CI | Checks on every pull request (Constitution §7); deployment only from `main` |

Provider choice is open (D-13).

## 9. Detailed documents

[Backend](backend-architecture.md) · [Frontend](frontend-architecture.md) ·
[Database](database-architecture.md) · [Multi-tenancy](multi-tenancy.md) ·
[Authentication](authentication.md) · [Security](security.md) ·
[API conventions](api-conventions.md) · [ADRs](../adr/)

## 10. Not decided here

File storage provider (D-11), email provider (D-12), and hosting (D-13). None blocks the
start of Milestone 1: development uses a local database, a local mail catcher, and local
file storage behind the same modules.
