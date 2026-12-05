# ADR-0003: One repository with npm workspaces and shared Zod contracts

**Status:** Proposed — awaiting owner approval
**Date:** 2026-12-05
**Decision-log entries:** D-02, D-24

## Context

There are three applications (API, Vite portal, Next.js storefront). The brief asks for
Zod on the frontend, DTO validation on the backend, and "shared validation schemas where
practical". NestJS's customary validation uses decorated classes, which the frontends
cannot reuse; rules such as the password policy and the slug format would then be
written twice and drift apart.

## Decision

1. **One repository, npm workspaces:** `backend/`, `frontend/`, `storefront/` (from
   Milestone 4), and `packages/contracts/`. No extra build orchestrator for now.
2. **`packages/contracts` holds Zod schemas** for every request and response, the types
   inferred from them, and shared constants (permission names, error codes, plan
   definitions, enumerations).
3. **The backend validates with those schemas** through one small validation pipe
   written in the project. Request schemas are strict, so unknown fields are refused.
   The types inferred from the schemas are the DTO types.
4. **The frontends use the same schemas** for forms and for typing API calls.
5. **Background work** in Milestones 1 and 2 uses the NestJS scheduling module with a
   PostgreSQL advisory lock. Redis and BullMQ are added with the first feature that
   needs queued or retried jobs.

## Consequences

- A validation rule is written once and cannot differ between the form and the API.
- Zod becomes a backend dependency. No third-party NestJS–Zod bridge is added; the pipe
  is a few lines.
- NestJS's decorator-based validation and its automatic API documentation are not used.
  API documentation is written per module in `docs/api/` and points at the schemas.
- `packages/contracts` must contain no server-only or browser-only code.
- A change to a schema is visible to all apps in the same pull request, and type checks
  in CI catch a mismatch.

## Alternatives considered

| Option | Why not |
|---|---|
| Decorated DTO classes on the backend, Zod on the frontend | Two copies of every rule |
| Generate frontend types from an API description | More tooling; still two sources for validation rules |
| Separate repositories per app | Shared contracts would need publishing; changes span several pull requests |
| A build orchestrator from the start | Not needed for three small apps; easy to add later |
