# Implementation Plan — Milestones 1 and 2

**Status:** Approved by owner 2026-12-05
**Date:** 2026-12-05
**Covers:** [Specification 03 Authentication](03-authentication/spec.md) ·
[Specification 02 Onboarding](02-tenant-onboarding/spec.md) ·
[Specification 01 Platform administration](01-platform-admin/spec.md)
**Tasks:** [task-list.md](task-list.md)
**Governed by:** [Constitution](../docs/constitution.md) ·
[Architecture](../docs/architecture/system-overview.md)

## 1. Goal

At the end of this plan a business can register, verify its email, set up its profile
and branding, invite its team, see its trial and plans, and request a subscription; and
the Super Admin can see tenants, act on them, record payments, and read the audit log.
Every endpoint is covered by isolation, permission, and validation tests, and CI blocks
any merge that fails them.

Not in this plan: the storefront, clients, measurements, and everything after
Milestone 2. FR-PLAT-010 (storefront approval) is built with Milestone 4.

## 2. Order of work

```mermaid
flowchart LR
    A[A. Tooling<br/>T001–T003] --> B[B. Backend base<br/>T004–T008]
    B --> C[C. Authentication API<br/>T009–T016]
    A --> D[D. Frontend base<br/>T017–T019]
    C --> E[E. Authentication pages<br/>T020–T023]
    D --> E
    E --> F[M1 review<br/>T024]
    F --> G[G. Onboarding API<br/>T025–T030]
    G --> H[H. Subscriptions and platform API<br/>T031–T037]
    F --> I[I. Shared components 2<br/>T038]
    G --> J[J. Onboarding pages<br/>T039–T042]
    I --> J
    H --> K[K. Subscription and platform pages<br/>T043–T046]
    J --> K
    K --> L[M2 review<br/>T047–T048]
```

The backend of a feature is built and tested before its pages, so pages are built
against a real, tested API. One task is in progress at a time (Constitution §9.3).

| Phase | Tasks | Result |
|---|---|---|
| A. Tooling | T001–T003 | Workspaces, CI, local environment |
| B. Backend base | T004–T008 | API skeleton, isolation proven, audit, security baseline, mail |
| C. Authentication API | T009–T016 | Specification 03 backend complete |
| D. Frontend base | T017–T019 | App skeleton, approved design system, first components |
| E. Authentication pages | T020–T023 | A user can sign in through the browser |
| **Milestone 1 review** | T024 | Owner sign-off |
| G. Onboarding API | T025–T030 | Specification 02 backend complete |
| H. Subscriptions and platform API | T031–T037 | Specification 01 backend complete |
| I–K. Pages | T038–T046 | Specifications 02 and 01 in the browser |
| **Milestone 2 review** | T047–T048 | Owner sign-off |

## 3. How each task is carried out

1. Branch from `main`: `feature/…`, `chore/…`, or `docs/…`.
2. Re-read the requirements the task references.
3. Write the tests named in the task alongside the code.
4. Run format check, lint, type check, tests, and build locally.
5. Update the documents the task touches (`docs/api/`, `docs/development-setup.md`,
   architecture if something changed).
6. Commit with a conventional message; open a pull request listing the specification
   and requirement IDs.
7. Wait for CI. Fix failures; never skip or disable a test.
8. Report: what was done, files, requirements, tests and results, open issues, next task.
9. The owner reviews; merge; delete the branch.

If a task shows a problem in a specification or the architecture, work stops and a
change to that document is proposed first.

UI tasks add the steps of Constitution §10.7: the layout in the specification is the
wireframe; the page is checked at phone, tablet, and desktop widths, by keyboard, and
with a screen reader before the pull request.

## 4. Technology versions

Latest stable versions on the npm registry on 2026-12-05. T001 installs them and
confirms they work together; a pin is recorded if one does not.

| Package | Version | Note |
|---|---|---|
| Node.js | 24 (LTS line) | Satisfies Prisma 7, NestJS 12, and Vite 8 engine ranges |
| TypeScript | **6.0.3** | **Pinned in T001.** TypeScript 7.0 is not yet supported by the lint tooling (`typescript-eslint` 8.74 accepts versions below 6.1). Revisit when it supports 7. |
| NestJS | 12.6 | |
| Prisma | **7.10.1** | **Pinned.** The registry's `latest` tag currently points at a release candidate (8.0.0-rc.40). A release candidate is not used; the pin is revisited when 8.0 is stable. |
| PostgreSQL | 17 or the version the chosen host offers (D-13) | Local Docker image matches production once hosting is chosen |
| Zod | 4.6 | |
| React | 19.3 | |
| Vite | 8.4 | |
| Tailwind CSS | 4.3 | |
| React Router | 8.5 | |
| TanStack Query | 5.108 | |
| Zustand | 5.1 | |
| React Hook Form / resolvers | 7.92 / 7.0 | |
| Axios | 1.22 | |
| Lucide React | 1.88 | |
| Vitest / Supertest | 5.1 / 7.3 | Backend ([ADR-0004](../docs/adr/0004-backend-on-esm-with-vitest.md); replaces Jest) |
| Vitest / React Testing Library | 5.1 / 16.3 | Frontend |

Each library's setup is checked against its current documentation in the task that
introduces it, because several of these are recent major versions.

## 5. Dependencies beyond the brief — for approval

The constitution requires a reason for every added library.

| Package | Used for | Why not avoid it |
|---|---|---|
| `argon2` | Password hashing (BR-AUTH-002) | Hashing must not be hand-written |
| `@nestjs/jwt` | Signing and verifying access tokens | Standard, small; avoids hand-rolled token code |
| `@nestjs/throttler` | Rate limits (FR-AUTH-023) | The framework's own module |
| `helmet` | Security headers | Standard; one line of setup |
| `cookie-parser` | Reading the refresh cookie | Standard |
| `@nestjs/schedule` | Daily jobs (ADR-0003) | The framework's own module |
| `nodemailer` | Sending mail over SMTP — the local mail catcher in development, and any provider that offers SMTP | Keeps the mail module provider-neutral until D-12 is decided |
| `sharp` | Reading image type and size, removing metadata (BR-ONB-011) | Image decoding must not be hand-written |
| `@hookform/resolvers` | Connecting React Hook Form to Zod | The official bridge |
| `@playwright/test` | Three browser journeys (T047) | The only way to test real sign-in cookies and redirects end to end |
| ESLint, Prettier, and their TypeScript/React plugins | Lint and format checks in CI | Required by the constitution |
| An accessibility test helper for Vitest | Automated checks on shared components | Named in T019 after checking current options |

shadcn/ui components are copied into the repository, and bring their own small
dependencies (accessible primitives, a class-merging helper). Each is added only with
the component that needs it.

Not added: a NestJS–Zod bridge, an API-mocking library, a date library (the built-in
`Intl` API is tried first), a state library beyond Zustand, a build orchestrator.

## 6. Environments

| | Local | CI | Staging / production |
|---|---|---|---|
| Database | PostgreSQL in Docker | PostgreSQL service container | Managed (D-13) |
| Mail | Mail catcher in Docker (messages viewable in a browser) | In-memory fake | Provider (D-12) |
| Files | A local folder behind the files module | In-memory fake | Provider (D-11) |
| Secrets | Untracked `.env` from `.env.example` | None needed | Host settings |

No task in this plan needs a hosted service. Deployment is its own set of tasks, planned
once D-13 is decided; it can run in parallel with Milestone 2.

## 7. Continuous integration

Created in T002, on every pull request and on `main`:

1. Install with the lockfile.
2. Format check.
3. Lint.
4. Type check (all workspaces).
5. Backend tests against a PostgreSQL service container, as the application role.
6. Frontend tests.
7. Production build of every workspace.
8. Dependency audit (fails on high severity).
9. Migration check: all migrations apply to an empty database.

After T002 the owner turns on branch protection for `main` in GitHub (require the CI
check and a pull request). From then on nothing is merged without green CI.

## 8. Things only the owner can do

| When | What | Blocks |
|---|---|---|
| After T002 | Turn on branch protection for `main` | Nothing, but it is what enforces "no merge on red" |
| T018 | Approve the design sheet: palette, typefaces, core components | All page tasks |
| Before T028 is finished for production | Choose file storage (D-11) | Real logo storage; local development is not blocked |
| Before deployment | Choose email provider (D-12) and hosting (D-13); register the domain (D-03) | Deployment only |
| Before launch | Supply Terms of Service and Privacy Policy text (Q-ONB-09); confirm privacy handling (D-15) | Launch only |
| T024, T048 | Milestone reviews | The next milestone |

## 9. Test strategy

Summarized from the architecture documents; each task names its own tests.

| Layer | Rule |
|---|---|
| API tests | Every endpoint has: one success case per main path, validation failures, unauthenticated, wrong realm, missing permission (using a test-only role), and — for tenant-owned data — the cross-tenant case |
| Isolation helper | Built in T005: two tenants with signed-in clients. Used by every later API task. |
| Policy coverage | A test fails if a table with a `tenant_id` column has no Row-Level Security policy |
| Route coverage | A test fails if a route has no access declaration |
| Unit tests | Date and period arithmetic, plan limits, slug rules, token rotation, status transitions |
| Frontend tests | Each page's loading, empty, error, and success states; form validation; server errors placed on fields |
| Browser journeys | Three, in T047 |
| Acceptance criteria | Each `AC-…` maps to at least one named test; the milestone review tasks check the mapping |

## 10. Risks in this plan

| Risk | Response |
|---|---|
| Row-Level Security with Prisma does not behave as ADR-0002 expects | T005 is the fifth task and proves it before any feature depends on it; work stops if it fails |
| Recent major versions (NestJS 12, Vite 8, Zod 4, React Router 8) differ from older examples | TypeScript pinned to 6.0 in T001; documentation checked per task |
| The design sheet takes several rounds | T018 is early and blocks only page work; backend tasks continue |
| Tasks grow beyond their scope | A task that needs unlisted files or requirements is split, and the list is updated first |
| Solo review: the owner is the only reviewer | CI is the safety net; each pull request stays small and lists what to check |

## 11. Definition of done for each milestone

**Milestone 1:** every `AC-AUTH` criterion passes in an automated test or a recorded
manual check; a person can sign in, refresh, reset a password, and sign out in the
browser; the Super Admin can sign in to an empty admin area; CI is green on `main`;
`docs/development-setup.md` and `docs/api/` are current.

**Milestone 2:** every `AC-ONB` and `AC-PLAT` criterion (except those tied to
FR-PLAT-010) passes the same way; the three browser journeys pass; the documents are
current; the owner has walked through registration to payment recording on a local or
staging environment.
