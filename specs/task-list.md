# Task List — Milestones 1 and 2

**Status:** Approved by owner 2026-12-05
**Date:** 2026-12-05
**Plan:** [implementation-plan.md](implementation-plan.md)

Each task is one branch and one pull request. Sizes: **S** up to about half a day of
work, **M** about a day, **L** more than a day — an L task is split if it grows.
"Files" lists the main places touched, not every file. Every task also runs format,
lint, type check, tests, and build, and updates the documents it affects.

Status values: `todo` · `in progress` · `in review` · `done`.

## Summary

| ID | Task | Spec | Size | Depends on | Status |
|---|---|---|---|---|---|
| T001 | Workspaces and tooling | — | M | — | done |
| T002 | Continuous integration | — | S | T001 | in review |
| T003 | Local environment | — | S | T001 | todo |
| T004 | API skeleton | — | M | T001, T003 | todo |
| T005 | Database base and isolation proof | ADR-0002 | L | T004 | todo |
| T006 | Audit log recording | 14, 03 | S | T005 | todo |
| T007 | Security baseline | 03 | M | T004 | todo |
| T008 | Mail module | 03 | S | T004 | todo |
| T009 | Accounts and passwords | 03 | M | T005 | todo |
| T010 | Sign-in, sessions, refresh, sign-out | 03 | L | T006, T007, T009 | todo |
| T011 | Tenant context and permission guards | 03 | M | T010 | todo |
| T012 | Email verification | 03 | S | T008, T010 | todo |
| T013 | Password reset and change | 03 | M | T012 | todo |
| T014 | Platform sign-in | 03 | M | T010 | todo |
| T015 | Sign-in throttling and audit coverage | 03 | S | T013, T014 | todo |
| T016 | Scheduler and cleanup job | 03 | S | T010 | todo |
| T017 | Frontend skeleton | — | M | T001 | todo |
| T018 | Design sheet and tokens | Const. §10 | M | T017 | todo |
| T019 | Shared components, set 1 | 03 §16 | M | T018 | todo |
| T020 | Session handling in the browser | 03 | M | T010, T019 | todo |
| T021 | Authentication pages | 03 | M | T013, T020 | todo |
| T022 | Portal shell and change password | 03 | M | T021 | todo |
| T023 | Platform sign-in and admin shell | 03 | S | T014, T022 | todo |
| T024 | Milestone 1 review | 03 | S | T011–T023 | todo |
| T025 | Business registration | 02 | L | T024 | todo |
| T026 | Trial start and unverified cleanup | 02 | S | T025 | todo |
| T027 | Business profile, colors, slug change | 02 | M | T025 | todo |
| T028 | Files module and logo | 02 | M | T027 | todo |
| T029 | Team and invitations | 02 | L | T025 | todo |
| T030 | Onboarding checklist | 02 | S | T028, T029 | todo |
| T031 | Plans, limits, and usage | 01 | M | T028, T029 | todo |
| T032 | Status transitions and read-only mode | 01 | L | T031 | todo |
| T033 | Tenant subscription endpoints | 01 | S | T032 | todo |
| T034 | Platform tenant list and detail | 01 | M | T032 | todo |
| T035 | Platform tenant actions | 01 | M | T034 | todo |
| T036 | Subscription payments and requests | 01 | L | T033, T034 | todo |
| T037 | Audit log reader | 01 | S | T034 | todo |
| T038 | Shared components, set 2 | 02, 01 §16 | L | T024 | todo |
| T039 | Registration page | 02 | M | T025, T038 | todo |
| T040 | Setup flow, checklist card, trial bar | 02 | M | T030, T039 | todo |
| T041 | Settings: business profile and branding | 02 | M | T028, T038 | todo |
| T042 | Settings: team, and accept invitation | 02 | M | T029, T038 | todo |
| T043 | Subscription page and read-only handling | 01 | M | T033, T041 | todo |
| T044 | Admin: tenants | 01 | L | T035, T038 | todo |
| T045 | Admin: requests, payments, settings | 01 | M | T036, T044 | todo |
| T046 | Admin: audit log | 01 | S | T037, T044 | todo |
| T047 | Browser journeys | 01, 02, 03 | M | T043, T045 | todo |
| T048 | Milestone 2 review | 01, 02 | S | T039–T047 | todo |

---

## Phase A — Tooling

### T001 — Workspaces and tooling
- **Requirements:** Constitution §3, §4.5, §5; ADR-0003.
- **Description:** Root `package.json` with npm workspaces (`backend`, `frontend`, `packages/contracts`); shared TypeScript base config in strict mode; ESLint and Prettier with one config; `.editorconfig`; `.nvmrc`; root scripts `format:check`, `lint`, `typecheck`, `test`, `build`. `packages/contracts` exports one placeholder schema to prove the link. Confirm the versions in the plan install and work together; record any pin.
- **Files:** `package.json`, `tsconfig.base.json`, `eslint.config.*`, `.prettierrc`, `packages/contracts/`.
- **Acceptance:** A clean clone installs with one command; every root script runs and passes; the TypeScript version decision is written in the plan's version table.
- **Tests:** One unit test in `packages/contracts` to prove the test runner works.

### T002 — Continuous integration
- **Requirements:** Constitution §7; plan §7.
- **Description:** GitHub Actions workflow running the nine steps of plan §7 on pull requests and on `main`, with a PostgreSQL service container. Steps for workspaces that do not exist yet are added by the tasks that create them.
- **Files:** `.github/workflows/ci.yml`.
- **Acceptance:** A pull request shows the check; a deliberately failing test turns it red (shown once, then removed). The owner is told how to turn on branch protection.
- **Tests:** The workflow itself.

### T003 — Local environment
- **Requirements:** Constitution §11; plan §6.
- **Description:** `docker-compose.yml` with PostgreSQL and a mail catcher; `.env.example` files with placeholders; `docs/development-setup.md` with the exact steps from clone to running.
- **Files:** `docker-compose.yml`, `backend/.env.example`, `docs/development-setup.md`.
- **Acceptance:** Following the document on a clean machine brings up the database and mail catcher; no real secret is in the repository.
- **Tests:** Manual run-through recorded in the pull request.

## Phase B — Backend base

### T004 — API skeleton
- **Requirements:** Backend architecture §2, §3, §7, §8, §10; API conventions §2, §3, §6.
- **Description:** NestJS application; configuration module that validates environment variables at startup; request ID and structured logging; exception filter producing the standard error body; Zod validation pipe with strict schemas; response wrapper (`data`, `meta`); `@Public` decorator and the closed-by-default check; `GET /api/v1/health`.
- **Files:** `backend/src/main.ts`, `app.module.ts`, `config/`, `common/`.
- **Acceptance:** Health returns 200; a missing environment variable stops startup with a clear message; unknown body fields give 400 `VALIDATION_FAILED`; an unexpected error gives 500 with a request ID and no internals; a route without an access declaration fails a test.
- **Tests:** API tests for health, error format, validation, and the route-coverage check.

### T005 — Database base and isolation proof
- **Requirements:** ADR-0002 (all four proofs); Multi-tenancy §3; Database §1, §5, §6, §7.
- **Description:** Prisma set up with two connection roles (migration, application). First migration: `tenants`, `users`, `memberships` with only the columns needed now. Tenant-scoped client, system-context client, and the transaction helper. A reusable SQL snippet for policies. Test helper that creates two tenants with users. The proofs run against a test-only tenant-owned table created by the test setup.
- **Files:** `backend/prisma/`, `backend/src/database/`, `backend/test/helpers/`.
- **Acceptance:** The four proofs of ADR-0002 pass as automated tests run as the application role; a test fails if any table with `tenant_id` lacks a policy; migrations apply to an empty database in CI. **If a proof cannot be met, stop and revise ADR-0002.**
- **Tests:** Database tests for scoped reads and writes, raw query without context, multi-step transaction, role cannot bypass; policy-coverage test.

### T006 — Audit log recording
- **Requirements:** FR-AUTH-025; BR-AUTH-013; Database §6; Security §8.
- **Description:** `audit_logs` table; `AuditLogService.record()` that takes part in the caller's transaction; database grants so the application role cannot update or delete entries.
- **Files:** `backend/src/modules/audit-logs/`, migration.
- **Acceptance:** An entry written inside a rolled-back transaction does not exist; an update or delete by the application role is refused by the database.
- **Tests:** Database tests for both; unit test that entries reject password and token fields.

### T007 — Security baseline
- **Requirements:** SR-AUTH-002, SR-AUTH-003, SR-AUTH-008, SR-AUTH-009; Security §3, §4, §5.
- **Description:** Security headers; CORS allow-list from configuration with the strict pattern for storefront origins; `Origin` check helper for cookie routes; rate limiter with the default limit and per-route overrides; trusted-proxy setting.
- **Files:** `backend/src/common/security/`, `main.ts`.
- **Acceptance:** Responses carry the headers of Security §4; a disallowed origin gets no CORS headers; the default rate limit returns 429 with `Retry-After`.
- **Tests:** API tests for headers, CORS allowed and refused, rate limit.

### T008 — Mail module
- **Requirements:** FR-AUTH-011, FR-AUTH-015, FR-AUTH-018; ER-AUTH-009.
- **Description:** `MailService.send(template, to, data)` over SMTP; plain-text and simple HTML templates with one shared layout; in-memory fake for tests; sending happens after commit and failures are logged, not thrown.
- **Files:** `backend/src/modules/mail/`.
- **Acceptance:** A message sent locally appears in the mail catcher; a transport failure does not fail the calling request.
- **Tests:** Unit tests for template rendering and failure handling.

## Phase C — Authentication API

### T009 — Accounts and passwords
- **Requirements:** BR-AUTH-001, BR-AUTH-002, BR-AUTH-003, BR-AUTH-006; AC-AUTH-014, AC-AUTH-022.
- **Description:** Complete `users`; add `sessions` and `one_time_tokens`. Password hashing service (Argon2id, parameters from configuration, re-hash on sign-in when parameters change). Password policy and email schemas in `packages/contracts`. Common-password list. Token generator and hasher shared by sessions and one-time links.
- **Files:** migration, `backend/src/modules/auth/passwords/`, `packages/contracts/src/auth/`.
- **Acceptance:** Policy accepts and rejects per BR-AUTH-003; stored hashes are Argon2id; tokens are stored only as hashes.
- **Tests:** Unit tests for policy, hashing, re-hash decision, token hashing.

### T010 — Sign-in, sessions, refresh, sign-out
- **Requirements:** FR-AUTH-001 to FR-AUTH-010; BR-AUTH-004, 005, 008, 010; SR-AUTH-004, 005; AC-AUTH-001 to AC-AUTH-008; Authentication §2–§5.
- **Description:** `POST /auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/logout-all`, `GET /auth/me`. Access tokens; refresh cookie; rotation; 10-second window; reuse detection revoking the session; session expiry rules; constant-time behavior for unknown emails; audit entries.
- **Files:** `backend/src/modules/auth/`, `packages/contracts/src/auth/`, `docs/api/auth.md`.
- **Acceptance:** AC-AUTH-001 to AC-AUTH-008 pass.
- **Tests:** API tests for each criterion, including cookie attributes, rotation, reuse inside and outside the window, idle and absolute expiry, unverified user, suspended tenant.

### T011 — Tenant context and permission guards
- **Requirements:** FR-AUTH-019, FR-AUTH-020; BR-AUTH-011, BR-AUTH-012; AC-AUTH-017, 018, 020; Backend §3; Authentication §8.
- **Description:** Authentication guard; tenant context guard (membership, tenant status, session not revoked) that provides the scoped client; `permissions` module with the role-to-permission map and `@RequirePermission`; permission names in `packages/contracts`; a test-only role with no permissions.
- **Files:** `backend/src/common/guards/`, `backend/src/modules/permissions/`.
- **Acceptance:** AC-AUTH-017, 018, 020 pass; a revoked session's access token is refused on its next request.
- **Tests:** API tests on a sample protected route: no token, bad token, missing permission, tenant named in header/query/body, revoked session.

### T012 — Email verification
- **Requirements:** FR-AUTH-011 to FR-AUTH-013; BR-AUTH-007; AC-AUTH-012, AC-AUTH-013, AC-AUTH-011 (verification part).
- **Description:** Issue the verification link on account creation (exposed as a service for T025); `POST /auth/verify-email`; `POST /auth/resend-verification` with identical responses for any email.
- **Files:** `backend/src/modules/auth/verification/`.
- **Acceptance:** The listed criteria pass.
- **Tests:** API tests for valid, expired, used, altered, and superseded links; resend for known and unknown emails.

### T013 — Password reset and change
- **Requirements:** FR-AUTH-014 to FR-AUTH-018; AC-AUTH-009, 010, 011, 016.
- **Description:** `POST /auth/forgot-password`, `/auth/reset-password`, `/auth/change-password`; session revocation rules; notification email.
- **Files:** `backend/src/modules/auth/passwords/`.
- **Acceptance:** The listed criteria pass.
- **Tests:** API tests for identical responses, single use, sessions revoked after reset, other sessions revoked after change, notification sent.

### T014 — Platform sign-in
- **Requirements:** FR-AUTH-021, FR-AUTH-022; AC-AUTH-019; Authentication §1, §10.
- **Description:** `platform_admins` table; `/platform/auth/login`, `/refresh`, `/logout`, `/me`, `/change-password` with their own secret, audience, and cookie; platform guard; `create-super-admin` command.
- **Files:** `backend/src/modules/platform-auth/`, command file, `docs/api/platform-auth.md`.
- **Acceptance:** AC-AUTH-019 passes in both directions; the command creates an admin and, run again, resets the password and revokes sessions.
- **Tests:** API tests for realm separation; a test for the command.

### T015 — Sign-in throttling and audit coverage
- **Requirements:** FR-AUTH-023 to FR-AUTH-025; BR-AUTH-009; AC-AUTH-015, AC-AUTH-021.
- **Description:** Per-route limits of Security §5 on all authentication routes; per-account failure counter with the 15-minute refusal; a check that every event of FR-AUTH-025 writes an entry.
- **Files:** `backend/src/modules/auth/`, `backend/src/common/security/`.
- **Acceptance:** AC-AUTH-015 and AC-AUTH-021 pass.
- **Tests:** API tests for the sixth attempt, and one assertion per audit event.

### T016 — Scheduler and cleanup job
- **Requirements:** Specification 03 §13 retention; Backend §9; ADR-0003.
- **Description:** `scheduler` module with the advisory-lock wrapper; daily job deleting sessions and one-time tokens 30 days after they expire, are revoked, or are used.
- **Files:** `backend/src/modules/scheduler/`.
- **Acceptance:** Two overlapping runs do the work once; only records past retention are removed.
- **Tests:** Unit test for the selection rule; database test for the lock.

## Phase D — Frontend base

### T017 — Frontend skeleton
- **Requirements:** Frontend architecture §1, §2, §3, §5.
- **Description:** Vite app in strict TypeScript; Tailwind; shadcn/ui initialised; router with the three areas as lazy groups; providers; Axios instance and response/error unwrapping; error boundary and not-found page; Vitest and React Testing Library; CI steps added.
- **Files:** `frontend/`.
- **Acceptance:** The app builds and serves a placeholder page per area; lint, type check, and one sample test pass in CI; the browser console is clean.
- **Tests:** Sample component test; unit tests for the error unwrapping.

### T018 — Design sheet and tokens
- **Requirements:** Constitution §10.1, §10.2, §10.7; Frontend §7. **Owner approval required.**
- **Description:** Propose the palette, the serif and sans-serif typefaces, radius, shadows, and the look of core controls as a page inside the app (`/design-system`, development only), with two or three directions to choose from. After the owner chooses, write the final values to `tokens.css` and the Tailwind theme, and add the lint rule against raw colors.
- **Files:** `frontend/src/styles/tokens.css`, Tailwind theme, the preview route.
- **Acceptance:** The owner has approved one direction in writing; all tokens of Frontend §7 are defined; text and control colors meet the contrast target.
- **Tests:** A contrast check over the token pairs.

### T019 — Shared components, set 1
- **Requirements:** Specification 03 §16 "Components needed"; Constitution §10.3, §10.5.
- **Description:** Button, text input, password input with show/hide, form field wrapper, alert, toast, full-page loader, dialog, confirmation dialog, authentication layout. Shown on the design-system page.
- **Files:** `frontend/src/components/ui/`, `components/shared/`, `app/layouts/AuthLayout`.
- **Acceptance:** Each component works by keyboard, has a visible focus ring and accessible names, and passes the automated accessibility check.
- **Tests:** Component tests for states (default, disabled, loading, error) and accessibility.

## Phase E — Authentication pages

### T020 — Session handling in the browser
- **Requirements:** SR-AUTH-001; AW-1, AW-2, AW-3; AC-AUTH-024; Authentication §9.
- **Description:** In-memory session store; session restore on load; Axios interceptor with one shared refresh and replay; cross-tab lock; `RequireSession` guard with return address; clearing cached data on sign-out.
- **Files:** `frontend/src/stores/`, `frontend/src/lib/`, `app/router/`.
- **Acceptance:** Nothing is written to browser storage; a reload keeps the user signed in without a flash of the sign-in page; several simultaneous 401s cause one refresh.
- **Tests:** Unit tests for the refresh queue, failure path, and guard redirects.

### T021 — Authentication pages
- **Requirements:** Specification 03 §9, §10, §16; AC-AUTH-023, AC-AUTH-025.
- **Description:** Sign in, forgot password, check your email, reset password, and link-result pages, using the contract schemas, with all states and messages of the specification.
- **Files:** `frontend/src/features/authentication/`.
- **Acceptance:** Each workflow W1, W3, W4 can be completed in the browser against the local API; AC-AUTH-023 and AC-AUTH-025 pass.
- **Tests:** Page tests for validation, each server error code, loading, and success redirects.

### T022 — Portal shell and change password
- **Requirements:** FR-AUTH-006, FR-AUTH-007, FR-AUTH-017; W5; AW-5, AW-6; Frontend §6, §9.
- **Description:** Portal layout (sidebar, top bar, account menu, drawer on small screens); sign out and sign out of all devices; a placeholder dashboard; Settings → Change password.
- **Files:** `frontend/src/app/layouts/PortalLayout`, `features/settings/`, `features/dashboard/`.
- **Acceptance:** A signed-in user can navigate, change their password, and sign out; the layout adapts at the four breakpoints.
- **Tests:** Page tests for change password; layout test for the navigation drawer.

### T023 — Platform sign-in and admin shell
- **Requirements:** FR-AUTH-021; Specification 01 §16 (layout only).
- **Description:** Platform sign-in page; separate session store and Axios instance; admin layout with its sidebar and an empty Tenants page; loaded as a separate bundle.
- **Files:** `frontend/src/features/platform/`, `app/layouts/PlatformLayout`.
- **Acceptance:** A Super Admin can sign in and out; a tenant session cannot open `/platform` pages; the admin bundle is not loaded on tenant pages.
- **Tests:** Page test for sign-in; guard test for realm separation.

### T024 — Milestone 1 review
- **Requirements:** All `AC-AUTH`; plan §11.
- **Description:** Map every `AC-AUTH` criterion to its test or recorded manual check; fill gaps; bring `docs/api/` and `docs/development-setup.md` up to date; write a short milestone report; walk the owner through sign-in, reset, and sign-out.
- **Files:** `specs/03-authentication/verification.md`, documents.
- **Acceptance:** The mapping has no empty row; CI is green on `main`; the owner signs off.
- **Tests:** None new, unless the mapping finds a gap.

## Phase G — Onboarding API

### T025 — Business registration
- **Requirements:** FR-ONB-001 to FR-ONB-007; BR-ONB-001 to BR-ONB-004, BR-ONB-007; SR-ONB-002, 003, 010; AC-ONB-001 to AC-ONB-006.
- **Description:** Complete `tenants` with profile, slug, status, primary owner, and version; `terms_acceptances`. Slug rules and reserved list in `packages/contracts`. `POST /registration` in one transaction; `GET /registration/slug-availability` with suggestions; the existing-email path with its email; rate limit and hidden-field trap.
- **Files:** `backend/src/modules/registration/`, migration, `packages/contracts/src/registration/`, `docs/api/registration.md`.
- **Acceptance:** AC-ONB-001 to AC-ONB-006 pass.
- **Tests:** API tests per criterion, including a forced mid-transaction failure and two simultaneous registrations with one slug; unit tests for slug rules.

### T026 — Trial start and unverified cleanup
- **Requirements:** FR-ONB-008, FR-ONB-010; BR-ONB-005, BR-ONB-006; AC-ONB-007, AC-ONB-008.
- **Description:** On the primary owner's verification, move the tenant to *Trial* and set the trial end (end of the 30th day in `Asia/Manila`); daily job deleting registrations unverified for 7 days.
- **Files:** `backend/src/modules/registration/`, `scheduler/`.
- **Acceptance:** AC-ONB-007 and AC-ONB-008 pass.
- **Tests:** Unit tests for the trial-end calculation around midnight and month ends; database test for the cleanup.

### T027 — Business profile, colors, slug change
- **Requirements:** FR-ONB-016, 018, 019 (server part), 020; BR-ONB-013, 014, 017; SR-ONB-001, 007, 008; AC-ONB-013, 018, 027, 028, 031.
- **Description:** `GET /tenant`, `PATCH /tenant/profile`, `PATCH /tenant/branding`, `PATCH /tenant/slug`, with version checks and audit entries.
- **Files:** `backend/src/modules/tenants/`, `packages/contracts/src/tenant/`, `docs/api/tenant.md`.
- **Acceptance:** The listed criteria pass.
- **Tests:** API tests including protected-field attempts, stale version, slug change before and after the lock flag, and the tenant-named-in-request case.

### T028 — Files module and logo
- **Requirements:** FR-ONB-017; BR-ONB-011; SR-ONB-006; ER-ONB-007, ER-ONB-008; AC-ONB-014 to AC-ONB-016; Security §6.
- **Description:** `files` table with its policy; files module with a storage interface, the local-folder implementation, and the in-memory fake; content-based validation and re-encoding; usage counters on the tenant; `PUT` and `DELETE /tenant/logo`. The production storage implementation is a follow-up task once D-11 is decided.
- **Files:** `backend/src/modules/files/`, `tenants/`, migration.
- **Acceptance:** AC-ONB-014 to AC-ONB-016 pass; counters match the stored files after upload, replace, and remove.
- **Tests:** API tests with real sample files (valid, wrong type, disguised type, too large, too small); isolation test on file records.

### T029 — Team and invitations
- **Requirements:** FR-ONB-021 to FR-ONB-026 (server part); BR-ONB-008 to BR-ONB-010, BR-ONB-015; SR-ONB-004, 005, 009; AC-ONB-019 to AC-ONB-026.
- **Description:** `invitations` table with its policy; `GET /tenant/members`; `POST /tenant/invitations`, resend, revoke; `GET /invitations/{token}` and `POST /invitations/{token}/accept` (system context, creates the user and membership, signs them in); `DELETE /tenant/members/{id}` with the primary-owner and self rules and session revocation.
- **Files:** `backend/src/modules/team/`, migration, `packages/contracts/src/team/`, `docs/api/team.md`.
- **Acceptance:** The listed criteria pass.
- **Tests:** API tests per criterion; cross-tenant tests on every member and invitation endpoint.

### T030 — Onboarding checklist
- **Requirements:** FR-ONB-011 to FR-ONB-015, FR-ONB-027; BR-ONB-012, BR-ONB-013; AC-ONB-010 (server part), AC-ONB-011, AC-ONB-012, AC-ONB-029.
- **Description:** Checklist item registry in the `tenants` module; the five items of this milestone registered by their modules; `GET` and `PATCH /tenant/onboarding`; a first-setup-seen flag for the primary owner. As the last onboarding API task, it also adds a check that every event of FR-ONB-027 (written by T025 to T029) records an audit entry for the right tenant.
- **Files:** `backend/src/modules/tenants/onboarding/`.
- **Acceptance:** AC-ONB-011, AC-ONB-012, and AC-ONB-029 pass; adding a test item requires no change to the registry code.
- **Tests:** API tests for item states from real data and for hide/show; unit test for registration of an extra item.

## Phase H — Subscriptions and platform API

### T031 — Plans, limits, and usage
- **Requirements:** FR-PLAT-011, FR-PLAT-023; BR-PLAT-001 to BR-PLAT-004; AC-PLAT-020 to AC-PLAT-023, AC-PLAT-029.
- **Description:** Plan definitions in `packages/contracts`; `GET /plans`; limit service (effective limits for trial and each plan, current usage); enforcement in invitation creation and file upload with `PLAN_LIMIT_REACHED`.
- **Files:** `backend/src/modules/subscriptions/`, `packages/contracts/src/plans/`.
- **Acceptance:** The listed criteria pass.
- **Tests:** Unit tests for limits per plan and trial; API tests at, under, and over each limit, and after a move to a smaller plan.

### T032 — Status transitions and read-only mode
- **Requirements:** FR-PLAT-020 to FR-PLAT-022, FR-PLAT-027 (server part); BR-PLAT-006 to BR-PLAT-012, BR-PLAT-018; AC-PLAT-014 to AC-PLAT-017, AC-PLAT-019.
- **Description:** Plan, paid-until, suspension cause and reason on the tenant; `tenant_status_history`; one status service that decides the status from dates and causes, used by the guard and the daily job; subscription guard with `@AllowWhenPastDue`; daily job for transitions and the reminder emails, each sent once.
- **Files:** `backend/src/modules/subscriptions/status/`, `common/guards/`, `scheduler/`, migration.
- **Acceptance:** The listed criteria pass.
- **Tests:** Unit tests for the status decision table and period arithmetic; API tests for writes refused and reads allowed while *Past due*; job tests for transitions and no duplicate emails across repeated runs.

### T033 — Tenant subscription endpoints
- **Requirements:** FR-PLAT-024 to FR-PLAT-026; SR-PLAT-008; AC-PLAT-024, AC-PLAT-026, AC-PLAT-031.
- **Description:** `subscription_requests` table; `GET /tenant/subscription`, `POST /tenant/subscription/requests`, `GET /tenant/subscription/payments`; email to the Super Admin on a new request.
- **Files:** `backend/src/modules/subscriptions/`, `docs/api/subscriptions.md`.
- **Acceptance:** The listed criteria pass.
- **Tests:** API tests including replacement of an open request and the cross-tenant case.

### T034 — Platform tenant list and detail
- **Requirements:** FR-PLAT-001 to FR-PLAT-005; SR-PLAT-001, 002, 010; AC-PLAT-001 to AC-PLAT-004.
- **Description:** `GET /platform/tenants` with search, filters, sorting, pagination; `/summary`; `GET /platform/tenants/{id}` returning metadata, members, usage, and counts only.
- **Files:** `backend/src/modules/platform/tenants/`, `docs/api/platform.md`.
- **Acceptance:** The listed criteria pass.
- **Tests:** API tests for combined filters, pagination bounds, unknown sort field, tenant token refused, and a response-shape test proving no business content is present.

### T035 — Platform tenant actions
- **Requirements:** FR-PLAT-006 to FR-PLAT-009, FR-PLAT-019; BR-PLAT-010, 014, 017; SR-PLAT-003, 005, 007; AC-PLAT-005 to AC-PLAT-008, AC-PLAT-027.
- **Description:** Suspend, reactivate, extend trial, change slug — each with a reason, an audit entry in the same transaction, emails, and session revocation on suspension.
- **Files:** `backend/src/modules/platform/tenants/`.
- **Acceptance:** The listed criteria pass.
- **Tests:** API tests per action including invalid states and missing reasons; a forced failure proving neither change nor audit entry remains.

### T036 — Subscription payments and requests
- **Requirements:** FR-PLAT-012 to FR-PLAT-016; BR-PLAT-005, 006, 009, 013, 015, 016; SR-PLAT-004; AC-PLAT-009 to AC-PLAT-013, AC-PLAT-018, AC-PLAT-025.
- **Description:** `subscription_payments` and `platform_settings` tables; record a payment (sets plan, extends paid-until, activates, closes the request, emails); void with reversal; open requests list; payments list with filters and total; payment instructions get and update.
- **Files:** `backend/src/modules/platform/subscriptions/`, migration.
- **Acceptance:** The listed criteria pass.
- **Tests:** Unit tests for paid-until arithmetic (during trial, active, past due, month ends, void reversal); API tests per criterion; database test that payments cannot be updated or deleted outside voiding.

### T037 — Audit log reader
- **Requirements:** FR-PLAT-017, FR-PLAT-018; AC-PLAT-028.
- **Description:** `GET /platform/audit-logs` with filters and pagination.
- **Files:** `backend/src/modules/platform/audit-logs/`.
- **Acceptance:** AC-PLAT-028 passes.
- **Tests:** API tests for filters, order, pagination, and absence of write routes.

## Phases I–K — Pages

### T038 — Shared components, set 2
- **Requirements:** Specification 02 §16 and 01 §16 "Components needed".
- **Description:** Data table with sorting and pagination and its card form for small screens; filter chips; search input; select; checkbox; tabs; badge with icon; dropdown menu; card; skeleton; empty state; progress and usage bars; file drop area; color input with contrast warning; step indicator; date input; money input; notice bar; settings layout. Split into two pull requests if it grows.
- **Files:** `frontend/src/components/`.
- **Acceptance:** Same bar as T019; all appear on the design-system page.
- **Tests:** Component tests for behavior and accessibility.

### T039 — Registration page
- **Requirements:** FR-ONB-001 to FR-ONB-004; W1; AW-1 to AW-4; Specification 02 §16.
- **Description:** Create-account form with slug suggestion and live availability, terms checkbox, and the check-your-email page.
- **Files:** `frontend/src/features/registration/`.
- **Acceptance:** W1 can be completed in the browser; values are kept on error; availability changes are announced.
- **Tests:** Page tests for slug following and detaching, availability states, each server error.

### T040 — Setup flow, checklist card, trial bar
- **Requirements:** FR-ONB-009, FR-ONB-011 to FR-ONB-014; W2, W3; AW-5; AC-ONB-009, AC-ONB-010.
- **Description:** Two-step setup with skip; the dashboard checklist card; the trial notice bar in the portal layout.
- **Files:** `frontend/src/features/onboarding/`, `dashboard/`, `PortalLayout`.
- **Acceptance:** AC-ONB-009 and AC-ONB-010 pass in the browser.
- **Tests:** Page tests for skip and continue, checklist states, hide and show, days-left text.

### T041 — Settings: business profile and branding
- **Requirements:** FR-ONB-016 to FR-ONB-020; AW-9, AW-10; AC-ONB-017.
- **Description:** Profile form; branding page with logo drop area, color inputs, contrast warning, and preview; slug display and change; unsaved-changes prompt; stale-version message.
- **Files:** `frontend/src/features/settings/`.
- **Acceptance:** AC-ONB-017 passes; upload errors name the rule; the previous logo stays on failure.
- **Tests:** Page tests for save, stale version, upload states, contrast warning.

### T042 — Settings: team, and accept invitation
- **Requirements:** FR-ONB-021 to FR-ONB-026; W4, W5; AW-6 to AW-8.
- **Description:** Team page with members and pending invitations, invite dialog with the full-access notice, resend, revoke, remove with confirmation; the public accept-invitation page.
- **Files:** `frontend/src/features/settings/team/`, `features/registration/`.
- **Acceptance:** W4 and W5 can be completed in the browser; the primary owner has no remove action. With T039 to T041, AC-ONB-030 (phone width, keyboard only) is checked on every onboarding page.
- **Tests:** Page tests for each action, empty state, and each invitation-link error.

### T043 — Subscription page and read-only handling
- **Requirements:** FR-PLAT-024 to FR-PLAT-027; W1; AW-4, AW-8, AW-10; AC-PLAT-030.
- **Description:** Settings → Subscription with status, usage, plan cards, request dialog, and payment history; ending-soon and past-due notice bars; `useCanWrite()` applied to existing save and create controls; the suspended page; limit messages with the upgrade link.
- **Files:** `frontend/src/features/settings/subscription/`, `lib/`, `PortalLayout`.
- **Acceptance:** AC-PLAT-030 passes; a past-due tenant sees disabled save controls with the reason and can still request a plan.
- **Tests:** Page tests per status, request flow, and limit message.

### T044 — Admin: tenants
- **Requirements:** FR-PLAT-001 to FR-PLAT-009; W3; Specification 01 §16.
- **Description:** Tenants list with status chips, search, filters in the URL, sorting, pagination; tenant detail with its four tabs; suspend, reactivate, extend trial, and change address dialogs.
- **Files:** `frontend/src/features/platform/tenants/`.
- **Acceptance:** Every action in FR-PLAT-006 to FR-PLAT-009 can be done in the browser; filters survive reload.
- **Tests:** Page tests for list states, filter combinations, each dialog's validation and success.

### T045 — Admin: requests, payments, settings
- **Requirements:** FR-PLAT-012 to FR-PLAT-016; W1; AW-1 to AW-3.
- **Description:** Subscription requests queue; record-payment dialog with the paid-until preview; void dialog; payments list with total; payment instructions form.
- **Files:** `frontend/src/features/platform/subscriptions/`, `settings/`.
- **Acceptance:** W1 can be completed end to end between a tenant session and an admin session.
- **Tests:** Page tests for the record and void flows and the preview calculation display.

### T046 — Admin: audit log
- **Requirements:** FR-PLAT-017.
- **Description:** Audit log table with filters and expandable rows.
- **Files:** `frontend/src/features/platform/audit-log/`.
- **Acceptance:** Entries can be filtered by tenant, event, account, and date range.
- **Tests:** Page tests for filters and empty state.

### T047 — Browser journeys
- **Requirements:** Plan §9; PRD journeys J1 and J5.
- **Description:** Playwright tests against a locally started stack: (1) register → verify through the mail catcher → setup → dashboard; (2) sign in → invite → accept in a second browser context → remove; (3) request a plan → Super Admin records the payment → tenant is active. Added to CI as a separate job.
- **Files:** `e2e/`, CI workflow.
- **Acceptance:** All three pass locally and in CI.
- **Tests:** The three journeys.

### T048 — Milestone 2 review
- **Requirements:** All `AC-ONB` and `AC-PLAT` except those of FR-PLAT-010; plan §11.
- **Description:** Map every criterion to its test or recorded manual check; fill gaps; run the full isolation set; update documents; write the milestone report; walk the owner through registration to payment recording.
- **Files:** `specs/02-tenant-onboarding/verification.md`, `specs/01-platform-admin/verification.md`, documents.
- **Acceptance:** No empty row in either mapping; CI green on `main`; the owner signs off.
- **Tests:** None new, unless the mapping finds a gap.

---

## Not in this list

| Item | Where it goes |
|---|---|
| FR-PLAT-010 storefront approval | With specification 12 (Milestone 4) |
| Production file storage implementation | A follow-up to T028 after D-11 |
| Production mail settings | Deployment tasks after D-12 |
| Deployment, staging, backups, monitoring | Planned after D-13 |
| Two-step verification for the Super Admin | A small specification before launch |
