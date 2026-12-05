# Multi-Tenant Strategy (proposal)

**Status:** Approved by owner 2026-12-05 — open items remain in the [decision log](../decision-log.md)
**Date:** 2026-12-05
**Related:** [Constitution §4.1](../constitution.md#41-multi-tenancy) ·
[System overview](system-overview.md) · [Decision log](../decision-log.md)

This is the proposed strategy for review. It describes rules and flows, not a database
schema. The schema is designed in Phase 4 from the approved feature specifications.

## 1. Model

One PostgreSQL database, one schema, shared by all tenants (fixed by the brief).
Every row falls into one of three groups:

| Group | Examples | Tenant column |
|---|---|---|
| **Tenant-owned** | Clients, measurements, templates, appointments, services, quotations, orders, production records, customer payments, storefront settings, inquiries, tenant files, tenant audit entries | Required, not nullable, foreign key to the tenant, indexed |
| **Platform-owned** | Tenants, subscription plans, subscription payments, platform settings, announcements, platform audit entries | None, or a reference to the tenant they describe |
| **Identity** | User accounts, sessions / refresh tokens | None. A user is linked to a tenant through a **membership** that carries the role (D-05) |

Rules for tenant-owned tables:

- The tenant column is on the table itself, even when it could be reached through a
  parent. This keeps every query filterable directly and makes Row-Level Security
  possible.
- Uniqueness is per tenant (for example, a quotation number is unique within a tenant,
  not across the platform).
- A relationship between two tenant-owned rows must stay inside one tenant. The database
  enforces this where practical, so an order can never point at another tenant's client.

## 2. Resolving the tenant

The tenant is resolved once per request, in one central place, before any business code
runs.

| Access | How the tenant is resolved |
|---|---|
| **Tenant portal** | From the signed-in user's active membership. A tenant identifier sent by the browser is never trusted on its own; if one is sent, it must match a membership of that user. |
| **Storefront (public)** | From the hostname: `{slug}.tahiph.ph` → the tenant with that slug. Unknown, unapproved, or suspended slugs get a "not available" page. |
| **Platform admin** | No ambient tenant. An admin action names its target tenant explicitly, and the action is logged. |
| **Background jobs** | The tenant is part of the job's data and is re-established before the job touches tenant data. |
| **Webhooks** | The tenant is derived from the verified event's stored reference, never from a field an outside party can set freely. |

A request for tenant-owned data with no resolved tenant fails. It never falls back to
"all tenants".

## 3. Enforcing isolation

**Layer 1 — one tenant-scoped path to the data (required).**
Services reach tenant-owned data only through a data-access layer that adds the tenant
condition to every read, update, and delete, and sets the tenant on every create.
Feature code does not write the tenant filter by hand each time; forgetting it should be
impossible, not merely unlikely. The mechanism is a tenant-scoped Prisma client
([ADR-0002](../adr/0002-tenant-isolation-with-scoped-client-and-rls.md),
[Backend §5](backend-architecture.md)).

**Layer 2 — lookups by ID include the tenant (required).**
A record is fetched by its ID *and* the tenant. Another tenant's ID returns "not found",
the same as an ID that does not exist. This is the protection against IDOR.

**Layer 3 — input whitelisting (required).**
Request DTOs never accept a tenant identifier or an owner field for tenant-owned
records. The server sets them.

**Layer 4 — Row-Level Security in PostgreSQL (proposed in ADR-0002, D-04).**
The database itself refuses rows of another tenant, so a bug in Layer 1 returns nothing
instead of leaking. It adds work around transactions and connection pooling. It is
enabled from the first tenant-owned table and must pass the proof tests listed in
ADR-0002 before features rely on it.

**Layer 5 — tests (required).**
Every tenant-owned endpoint has an isolation test: tenant A's user tries to list, read,
update, and delete tenant B's record and must fail each time. A shared test helper makes
this cheap to add, and CI runs these tests on every pull request.

Also scoped by tenant: file storage paths, cache keys, search, exports, and counters
such as quotation and order numbers.

## 4. Authorization inside a tenant

Isolation answers "which tenant". Roles answer "what within it".

- A membership gives a user one role in one tenant.
- Each endpoint declares the permission it needs; a guard checks the role's permissions.
- Sensitive areas have their own permissions: financial data, measurements, staff
  management, tenant settings, subscription.
- MVP: one tenant role, *Owner*, holding every tenant permission (D-07, approved).
  Endpoints still declare named permissions, so later roles are added as data in the
  role-to-permission map without touching endpoints.

## 5. Platform (Super Admin) access

- Platform administrators are a separate kind of account with a separate sign-in. A
  tenant role can never grant platform access.
- Platform endpoints are a separate route group with their own guard.
- Routine platform work uses tenant *metadata* (name, status, plan, counts), not tenant
  business data.
- Reading a tenant's business data is a distinct, explicit operation that records who,
  which tenant, when, and why in an audit log the tenant cannot alter.
- There is no "sign in as tenant" feature in the MVP.

## 6. Tenant status

| Status | Portal | Storefront |
|---|---|---|
| Pending verification | Blocked until email is verified | Not public |
| Trial (1 month) / Active | Full access | Public once approved (D-06) |
| Past due | Access with a payment notice | Public |
| Suspended | Sign-in blocked with an explanation | "Not available" page |
| Closed | Blocked | Removed; data handled under the retention rules (D-15) |

Status is checked in the central tenant-resolution step, so suspension takes effect on
the next request.

## 7. Storefront data boundary

The storefront uses only public endpoints, and those return a fixed set of published
fields: business profile, branding, about text, services, gallery, and contact details
the tenant chose to show. They never return clients, measurements, orders, prices marked
internal, staff details, or anything unpublished.

Public forms (inquiry) only create data. They are rate limited, validated, and protected
against spam, and they reveal nothing about existing records.

## 8. Subscription isolation

- Subscription payments (tenant → TahiPh) are platform-owned.
- Customer payments (customer → tenant) are tenant-owned.
- They use separate tables, separate reports, and separate gateway credentials. Platform
  revenue reports read only subscription payments. A tenant's reports read only its own
  customer payments.

## 9. Growth path

The shared-schema model is the starting point. Because the tenant column is on every
tenant-owned table, later options stay open without redesign: Row-Level Security,
partitioning large tables by tenant, or moving a very large tenant to its own database.
None of these is planned now.
