# ADR-0002: Tenant isolation by a scoped Prisma client plus Row-Level Security

**Status:** Proposed — awaiting owner approval
**Date:** 2026-12-05
**Decision-log entry:** D-04

## Context

All tenants share one database and schema. The constitution requires isolation to be
enforced at the data-access boundary and asks for Row-Level Security to be evaluated as
a second layer. A single forgotten tenant filter in application code would expose one
business's clients and finances to another.

## Decision

Use two layers from the first tenant-owned table.

1. **A tenant-scoped Prisma client.** A Prisma Client extension, created per request
   from the resolved tenant, adds the tenant to every query on tenant-owned models and
   sets it on creates. Feature services can only obtain this client.
2. **PostgreSQL Row-Level Security.** Each tenant-owned table has a forced policy that
   allows a row only when its `tenant_id` equals a per-transaction setting. The scoped
   client sets that setting (`set_config(..., true)`, local to the transaction) around
   its queries. The application connects with a role that does not own the tables and
   cannot bypass policies.

A separate **system-context client** sets a different per-transaction flag that the
policies also accept. It is used only by a short, reviewed list of services: sign-in,
registration, accepting an invitation, scheduled jobs, and platform operations.

With no setting at all, the policies match no rows.

## Why both

| | Scoped client only | Row-Level Security only | Both |
|---|---|---|---|
| A developer forgets the filter | Cannot, unless they bypass the client | Returns nothing | Returns nothing |
| A raw SQL query | Unprotected | Protected | Protected |
| A bug in the extension | Leak | Protected | Protected |
| A wrong or missing policy | Protected | Leak | Protected |

Either layer alone leaves one kind of mistake open. Adding Row-Level Security now costs
one policy per table; adding it after twenty tables exist is a risky migration.

## Evidence

Prisma documents this pattern: a Client extension that runs `set_config` and the query
in one transaction, with policies reading `current_setting` (checked against Prisma's
documentation on 2026-12-05).

## Consequences

- Every tenant-scoped query runs inside a transaction, which adds a small cost per query.
- Multi-step operations must use one helper that opens a single transaction, sets the
  context once, and runs all steps in it; Prisma's batch form used by the simple
  extension does not cover interactive transactions. This helper is part of the first
  database task.
- Connection pooling must be in a mode that keeps a transaction on one connection.
  Transaction-local settings are compatible with that.
- Tests run as the application role, never as the table owner, or the policies would
  not be exercised.

## Proof required before it is relied on

The first database task of Milestone 1 must show, as automated tests:

1. A query for tenant A through the scoped client never returns tenant B's rows.
2. A raw query without context returns no rows from a tenant-owned table.
3. A multi-step transaction keeps its context across all steps.
4. The application role cannot disable or bypass a policy.

If any of these cannot be met with the chosen Prisma version, work stops and this ADR
is revised before any feature is built on it.

## Alternatives considered

| Option | Why not |
|---|---|
| Filters written by hand in each service | One omission is a breach |
| A database or schema per tenant | Fixed by the brief as shared schema; also heavy to operate for many small tenants |
| Row-Level Security added later | Cheapest now, most expensive later |
