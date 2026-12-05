# TahiPh Project Constitution

**Status:** Approved by owner 2026-12-05 — open items remain in the [decision log](decision-log.md)
**Date:** 2026-12-05
**Source:** TahiPh Master Project Instructions (owner brief, 2026-12-05)

This is the governing engineering document for TahiPh. Specifications, architecture,
and code must follow it. Where another document disagrees with it, this document wins
until it is amended (see [§14](#14-amending-this-constitution)).

Items that the brief leaves open are not decided here. They are tracked in the
[decision log](decision-log.md) and referenced as `D-nn`.

---

## 1. Product in one paragraph

TahiPh is a multi-tenant SaaS platform for bespoke fashion businesses: bridal ateliers,
tailors, suit makers, fashion designers, dressmakers, and alteration shops. Each business
(a *tenant*) gets a business management portal and a personalized public storefront.
The platform covers the customer journey from inquiry to delivery. It is not a
bridal-only product; tenants configure their own services, workflows, and branding.

Three experiences share one backend and one database:

| | Experience | Users |
|---|---|---|
| A | Platform Administration | TahiPh staff |
| B | Tenant Business Management Portal | The business owner and staff |
| C | Public Tenant Storefront | The public and the tenant's customers |

## 2. Principles

1. **Specification first.** No feature is built before its specification and the
   architecture it depends on are approved.
2. **Tenant isolation is not negotiable.** A user of one tenant must never read or change
   another tenant's data. Isolation is enforced on the server and proven by tests.
3. **Security, correctness, maintainability, then speed** — in that order.
4. **Small steps.** One approved task at a time, each one tested and reviewed.
5. **No silent changes.** Requirements, stack, and architecture change only through a
   documented and approved decision.
6. **Nothing extra.** No feature, library, abstraction, or module that an approved
   specification does not need.
7. **Configurable, not hardcoded, where businesses differ.** Measurements, services,
   production stages, and branding are tenant data, not code.
8. **UI/UX is engineering work.** A page is not done because it renders.
9. **Done means verified.** A task is complete when its acceptance criteria pass, not
   when the code exists.

## 3. Technology stack

Changing any item requires an approved Architecture Decision Record (ADR).

| Area | Technology |
|---|---|
| Language | TypeScript (strict mode) on frontend and backend |
| Frontend (portal and platform admin) | React, Vite, Tailwind CSS, shadcn/ui, React Router, Lucide Icons |
| Frontend (public storefront) | Next.js with React, Tailwind CSS, shadcn/ui, Lucide Icons — see [ADR-0001](adr/0001-storefront-on-nextjs.md) |
| Frontend data | Axios (shared instances), TanStack Query (server state), Zustand (only for shared client state) |
| Forms | React Hook Form, Zod |
| Backend | NestJS, REST API |
| Database | PostgreSQL, Prisma ORM, Prisma migrations |
| Authentication | JWT access tokens, rotating refresh tokens in HttpOnly cookies |
| Background work | Redis and BullMQ, added only when a specification needs background processing |
| Files | Cloudinary or S3-compatible object storage (D-11) |
| Payments | PayMongo, only after the payment specifications are approved (D-08) |
| Frontend tests | Vitest, React Testing Library |
| Backend tests | Vitest, Supertest, PostgreSQL test database ([ADR-0004](adr/0004-backend-on-esm-with-vitest.md)) |

## 4. Architectural constraints

### 4.1 Multi-tenancy

- One shared PostgreSQL database and one shared schema. Every tenant-owned record has a
  tenant relationship.
- Every tenant-scoped query enforces tenant ownership at the service / data-access
  boundary. Frontend filtering is never a security control.
- A tenant ID sent by a client is never trusted. The server derives the tenant from the
  authenticated user's membership, or from the storefront hostname for public pages.
- Tenant context is resolved in one central place.
- Super Admin access to tenant data is explicitly authorized, logged, and separate from
  normal tenant operations.
- PostgreSQL Row-Level Security is evaluated as a second layer (D-04).
- Sensitive operations have tenant-isolation tests.

### 4.2 Two kinds of money

- **Subscription payments:** a tenant pays TahiPh.
- **Customer payments:** a customer pays a tenant.

These have separate records, ownership, reconciliation, reporting, and workflows.
A customer payment is never TahiPh revenue. Internal payment records are separate from
payment-gateway transactions.

### 4.3 Backend structure

- NestJS modules, one per domain area, created only when their specification is approved.
- Controllers handle HTTP only. Services hold business logic. Prisma handles persistence.
  Controllers do not touch the database.
- DTOs at every request and response boundary. Prisma models are never returned as
  unrestricted API responses.
- All incoming requests are validated. Guards enforce authentication and authorization.
- One central exception filter. One consistent response and error format.
- Configuration comes from environment variables. No hardcoded secrets.
- Multi-step operations run in a database transaction.
- Lists are paginated.

### 4.4 Frontend structure

- Feature-based folders. Pages are separate from reusable components.
- API calls live in service modules that use shared Axios instances. Components do not
  call Axios or `fetch` directly. (The storefront fetches on the server through its own
  service modules; see ADR-0001.)
- Server state lives in TanStack Query and is not copied into Zustand.
- Every data view handles loading, empty, error, and success states.
- Styling uses Tailwind and design tokens (see §10). No scattered hardcoded colors.

### 4.5 Repository layout

`backend/` (NestJS API), `frontend/` (Vite app: tenant portal and platform admin), and
`storefront/` (Next.js app, created when its milestone starts) at the repository root,
with `docs/` and `specs/` (D-01, D-02).

## 5. Coding standards

### 5.1 General

- Readable code over clever code. Descriptive names. Focused functions.
- SOLID and dependency injection where they help; no abstraction without a present need.
- No duplicated business logic.
- Errors are handled explicitly.
- No `any` as a shortcut. No suppressed TypeScript errors (`@ts-ignore`,
  `@ts-expect-error`, disabled lint rules) to make a build pass.
- No new library without a written justification in the pull request.

### 5.2 Frontend

- Functional components and hooks.
- Business logic in hooks and services, not in rendering code.
- Reusable form components; shared Zod schemas where practical.
- No unnecessary `useEffect`. No prop drilling when a suitable state solution exists.
- Components stay focused and reasonably small.
- Accessible patterns: labels, focus states, keyboard navigation.

### 5.3 Backend

- Thin controllers, business operations in services.
- DTOs validate all external input and whitelist accepted fields (no mass assignment).
- Guards for authentication and authorization.
- Tenant scope in every tenant-owned operation.
- Records are looked up by ID **and** tenant, so another tenant's ID behaves as not found
  (protection against IDOR).

### 5.4 Database

- Relational modeling with explicit relationships and foreign keys.
- Unique constraints where the business requires uniqueness; indexes based on real query
  patterns.
- Money uses decimal types, never floating point.
- Timestamps are stored in UTC. Presentation uses `Asia/Manila`.
- Consistent naming. Nullable fields only when the value is truly optional.
- Schema changes go through Prisma migrations. Production is never changed by hand.
- No destructive change or database reset on an important database without explicit
  owner approval. Migration SQL is reviewed when it alters or drops existing data.
- Complex relationships and business constraints are documented.

## 6. Security

- Tenant data isolation and role-based access control on every protected endpoint.
- Passwords are hashed with a modern password-hashing algorithm. Plaintext passwords and
  plaintext refresh tokens are never stored.
- Refresh tokens rotate on use, are stored hashed, and can be revoked. Logout revokes.
- Password reset, email verification, and account activation flows.
- Rate limiting, secure HTTP headers, and an explicit CORS allow-list.
- Request validation everywhere. Protection against IDOR and mass assignment.
- File uploads are validated (type, size). Private files require authorization to read.
- Payment webhooks are verified by signature.
- Audit logs for authentication events, tenant administration, user and role changes,
  financial changes, order status changes, and measurement revisions. Audit logs are
  tenant-aware and cannot be edited by tenants.
- Measurements, client information, financial records, and private documents are never
  publicly accessible. Storefront pages expose only data the tenant published.
- `.env` files and credentials are never committed. `.env.example` holds placeholders only.
- A database backup and restore procedure exists before production launch.

## 7. Testing

Testing is part of each task, not a later phase.

| Layer | Required |
|---|---|
| Backend | Unit and service tests, controller/API tests (Supertest), Prisma tests against a PostgreSQL test database, authentication and authorization tests, tenant-isolation tests, validation and error tests |
| Frontend | Type checks, lint, component tests, form validation tests, API integration, responsive check |
| Feature level | Functional test against acceptance criteria; regression tests where applicable |

Tests are never skipped or disabled to finish a task faster.

### Continuous integration

On every pull request: install, format check, lint, type check, unit tests, integration
tests where configured, production build, and security checks where appropriate
(for example a dependency audit). A failed required check blocks the merge.

## 8. Git workflow

```
NEW BRANCH → IMPLEMENT → TEST → COMMIT → OPEN PR → WAIT FOR CI → REVIEW → MERGE → DELETE BRANCH
```

1. No direct work on `main`. `main` stays stable.
2. One branch per task or logical feature, named `feature/…`, `fix/…`, `refactor/…`,
   `docs/…`, `test/…`, or `chore/…`.
3. Conventional commits: `feat(clients): implement client registration`.
4. The pull request description lists the specification and requirement IDs it implements.
5. No merge while CI fails or review comments are open.
6. The branch is deleted after merge.
7. A PR is never reported as merged, and CI is never reported as passed, without checking.
   If the environment cannot open a PR or run CI, the limitation and the exact manual
   steps are stated.

## 9. Spec-Driven Development

```
CONSTITUTION → PRODUCT REQUIREMENTS → FEATURE SPECIFICATIONS → ARCHITECTURE
→ IMPLEMENTATION PLAN → TASKS → IMPLEMENTATION → TESTING → REVIEW → APPROVAL
```

No phase is skipped. The owner approves each phase before the next one starts.

| Phase | Output |
|---|---|
| 1 Constitution | `docs/constitution.md` |
| 2 Product requirements | `specs/00-product/PRD.md` |
| 3 Feature specifications | `specs/NN-feature/` — one per feature |
| 4 Architecture | `docs/architecture/*.md`, ADRs in `docs/adr/` |
| 5 Planning | `specs/implementation-plan.md`, `specs/task-list.md` |
| 6 Implementation | Code and tests, one approved task at a time |
| 7 Verification and review | Test results against acceptance criteria |

### 9.1 Feature specification contents

Each feature specification has these sections:

1. Feature overview
2. Business problem
3. Goals
4. Actors and permissions
5. Preconditions
6. Functional requirements
7. Business rules
8. User stories
9. Main workflows
10. Alternative workflows
11. Error scenarios
12. Validation rules
13. Data requirements
14. API requirements
15. Security requirements
16. UI/UX (see §10.4)
17. Acceptance criteria
18. Dependencies
19. Out-of-scope items

Requirements have unique IDs and must be testable:
`FR-CLIENT-001` (functional requirement), `BR-CLIENT-001` (business rule),
`AC-CLIENT-001` (acceptance criterion, written as Given / When / Then).

### 9.2 Task contents

Each task has: task ID, related feature, requirement references, description,
dependencies, expected files or modules, acceptance criteria, and required tests.
A task is small enough to implement, test, and review on its own.

### 9.3 Implementation rules

1. Work on one approved task at a time.
2. Read the related specifications before coding.
3. Implement only the approved scope.
4. Follow the approved architecture.
5. Write tests with the implementation.
6. Run the related tests, lint, and type checks.
7. Update documentation.
8. Report completed work and remaining issues.
9. If implementation shows a problem in a specification, stop and propose a
   specification update. Do not work around it silently.

## 10. UI/UX and design system

### 10.1 Design language

Modern, minimalist, premium SaaS. The interface should feel professional, simple,
elegant, reliable, and efficient. No clutter, excess color, needless animation, or
inconsistent spacing. It must not look like a generic admin template.

| Experience | Character |
|---|---|
| Platform Administration | Data-focused; efficient tables, forms, dialogs, and analytics |
| Tenant Portal | Business dashboard with sidebar navigation; clients, orders, calendar, measurement forms, production tracking, financial summaries; desktop-first but usable on small screens |
| Public Storefront | Premium, editorial, image-led, elegant typography; fully responsive and mobile-friendly; branding and content set by the tenant without code changes |

### 10.2 Design system

One central design system defines: color tokens, typography scale, font weights, spacing
scale, border radius, shadows, breakpoints, component sizes, iconography, layout
conventions, and light and dark themes where appropriate.

Tokens are CSS variables wired into the Tailwind theme. shadcn/ui is the component
foundation and is customized to the TahiPh design language.

### 10.3 Shared components

Buttons, inputs, selects, date pickers, dropdown menus, dialogs, drawers, cards, data
tables, pagination, tabs, badges, tooltips, breadcrumbs, navigation, sidebar, empty
states, loading states, confirmation dialogs, and toast notifications are built once and
reused. Prefer composition over large all-purpose components.

### 10.4 UI/UX section of a feature specification

Documents: user journey, page layout, navigation behavior, user interactions, component
requirements, responsive behavior, validation feedback, loading and empty states, error
handling, and accessibility considerations.

Before a page is implemented, these are settled: purpose, primary user, main actions,
information hierarchy, layout, components, responsive behavior, loading state, empty
state, error state, success feedback, and accessibility requirements.
Every page has one clear purpose and one primary action.

### 10.5 Interaction standards

- Few steps; clear feedback after every action.
- Confirmation dialogs for important destructive actions.
- Form values are kept when validation fails; validation messages are meaningful.
- Loading indicators for asynchronous work; skeletons where suitable.
- Empty states offer a relevant next action.
- Consistent navigation and keyboard support.
- Sufficient color contrast. Status is never shown by color alone.
- Accessible labels and visible focus states.

### 10.6 Responsive design

Desktop, laptop, tablet, and mobile are supported. Layouts are adapted, not shrunk:
navigation, tables, forms, and content hierarchy change with screen size.

### 10.7 UI workflow

```
FEATURE SPECIFICATION → UX FLOW → WIREFRAME → DESIGN APPROVAL → COMPONENT IMPLEMENTATION
→ PAGE IMPLEMENTATION → RESPONSIVE TESTING → ACCESSIBILITY REVIEW → FINAL UI REVIEW
```

### 10.8 UI quality check before a UI task is complete

Visual consistency, alignment, typography hierarchy, spacing, responsive behavior, form
usability, navigation, loading / error / empty states, accessibility, no browser console
errors, and working interactions.

## 11. Documentation

Kept in step with the implementation:

`README.md`, `CLAUDE.md`, `docs/constitution.md`, `docs/decision-log.md`,
`docs/architecture/`, `docs/adr/`, `specs/`, `docs/development-setup.md`, `docs/api/`,
`docs/deployment/`.

A change to architecture, API contracts, business rules, database models, or development
procedures updates the related document in the same pull request. Files are created when
they have content, not as empty placeholders.

## 12. Working rules for the engineering partner (Claude)

1. Explain the reasoning behind major architectural decisions; do not make them alone.
2. Do not assume missing business requirements. Ask focused questions.
3. Keep unresolved matters in the decision log.
4. Where there is a real trade-off, present the alternatives, recommend one, and say why.
5. Stay inside the approved scope.
6. Do not generate the whole project in one operation.
7. Review an existing file before overwriting it.
8. No unnecessary dependencies. No silent stack changes.
9. Do not skip tests. Do not mark work complete without verification.
10. On an unexpected issue, explain it and propose a solution.

Progress reports include: completed tasks, files created or changed, requirements
implemented, tests run, test results, outstanding issues, and the next recommended task.

## 13. Definition of Done

A task is done when all of these are true:

- [ ] It implements only its approved scope, and its requirement IDs are referenced.
- [ ] All acceptance criteria pass.
- [ ] Required tests exist and pass, including authorization and tenant-isolation tests
      for tenant-owned data.
- [ ] Lint, type check, and production build pass.
- [ ] For UI work: the checks in §10.8 pass.
- [ ] Documentation and specifications are updated; nothing diverges silently.
- [ ] No secrets are committed.
- [ ] The pull request passed CI, was reviewed, was merged, and the branch was deleted.

## 14. Amending this constitution

1. Propose the change in a pull request that edits this file and states the reason.
2. A change to the stack or architecture also needs an ADR in `docs/adr/`.
3. The owner approves before the merge.
4. Add a row to the table below.

| Date | Change | Approved by |
|---|---|---|
| 2026-12-05 | First version | Owner |
| 2026-12-05 | Storefront on Next.js (ADR-0001) | Owner |
| 2026-12-05 | Backend on ES modules, tested with Vitest instead of Jest (ADR-0004) | Owner |
