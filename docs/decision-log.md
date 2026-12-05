# TahiPh Decision Log

**Status:** Living document — owner decisions of 2026-12-05 recorded
**Date:** 2026-12-05

This log holds everything the owner brief leaves open: decisions, assumptions, and risks.
Nothing here is decided until its status says **Approved**. Each entry has a
recommendation so the owner can answer with "agree" or a correction.

When a significant architectural decision is approved, it is written up as an ADR in
`docs/adr/` and linked from here.

**Status values:** Open · Approved · Rejected · Deferred

---

## 1. Decisions needed before feature specifications start

These change the shape of several specifications.

### D-01 — How the public storefront is rendered

**Status:** Approved 2026-12-05 — **option D: the storefront is built with Next.js.**
Recorded in [ADR-0001](adr/0001-storefront-on-nextjs.md). The portal and platform admin
stay on React + Vite. The recommendation below is kept for the record.

The brief sets the frontend to React + Vite. A plain Vite app renders in the browser:
the server sends an almost empty page and JavaScript fills it in. For the portal that is
fine. For a public storefront it has two costs: search engines index it less reliably,
and links shared on Facebook or Messenger show no title, description, or photo, because
those previews do not run JavaScript. Both matter for a fashion business's public site.

| Option | Trade-off |
|---|---|
| A. Client-rendered only | Simplest. Weak search results and no link previews. |
| B. Storefront as its own Vite app with server rendering (React Router's framework mode) | Stays inside React + Vite + React Router. Needs a Node server for the storefront and a second frontend app. |
| C. Client-rendered app plus a small server route that injects title, description, and image tags per tenant page | Fixes link previews cheaply. Search indexing still depends on JavaScript. |
| D. A different framework for the storefront | A stack change; needs an ADR. |

**Recommendation:** B. It keeps the approved stack and solves both problems. The exact
setup must be checked against current React Router documentation before the ADR is
written. If the storefront is moved later in the roadmap (see D-14), this can wait, but
it should be decided before the frontend foundation is built because it affects D-02.

### D-02 — Frontend apps and repository layout

**Status:** Approved 2026-12-05 — **option B**, as a consequence of D-01: `backend/`,
`frontend/` (Vite: portal + platform admin), `storefront/` (Next.js).

| Option | Trade-off |
|---|---|
| A. One Vite app for all three experiences | Least setup. Platform-admin code ships to every tenant user; storefront cannot be server-rendered separately. |
| B. One app for Platform Admin + Tenant Portal, a second app for the Storefront | Portal and admin share layout parts, components, and login. Storefront is separate because its audience, design, and rendering differ. |
| C. Three apps | Cleanest separation. Most setup and duplication for a small team. |

**Recommendation:** B, in one repository using npm workspaces:
`backend/`, `frontend/` (admin + portal), and `storefront/` when its milestone starts.
Platform-admin routes are code-split and guarded on the server regardless.

### D-03 — Addresses and tenant identification

**Status:** Approved 2026-12-05 as proposed. `tahiph.ph` is **not registered yet**; the
owner will register it later. Until then the base domain is a configuration value and
nothing may hardcode it. Slug changes after registration: still open, decided in the
onboarding specification.

**Proposal:**

- Storefront: `{slug}.tahiph.ph`
- Tenant portal and platform admin: `app.tahiph.ph` (admin under a separate path)
- API: `api.tahiph.ph`
- The slug is chosen at registration: lowercase letters, digits, and hyphens; unique;
  a reserved list (`app`, `api`, `www`, `admin`, `mail`, and similar) cannot be used.
- Custom domains: later release; the data model keeps room for them.

**Questions for the owner:** Is `tahiph.ph` registered and is it the final domain?
May a tenant change its slug after registration? (Recommendation: yes, rarely, with the
old address redirecting for a period.)

### D-05 — Can one user belong to more than one tenant?

**Status:** Approved 2026-12-05 with the authentication specification (Q-AUTH-07).

**Recommendation:** Model it from the start (a membership links a user to a tenant with
a role), because adding it later means reworking authentication. In the MVP the
interface assumes one tenant per user and has no tenant switcher.

### D-06 — Tenant lifecycle and approval

**Status:** Approved 2026-12-05 — **free trial of 1 month.** Option C (storefront
public only after platform approval) was confirmed with the onboarding specification
(Q-ONB-04). The trial is 30 days from email verification (Q-ONB-02). What happens when
the trial ends is in specification 01.

| Option | Trade-off |
|---|---|
| A. Self-registration, active after email verification | Fastest growth. Some risk of fake or abusive storefronts. |
| B. Self-registration, platform admin approves before activation | Safer. Manual work and a waiting customer. |
| C. Self-registration; portal works at once, storefront goes public only after approval | Customer can start working; public abuse is still gated. |

**Recommendation:** C.
Proposed states: `Pending verification → Trial → Active → Past due → Suspended → Closed`.
A suspended tenant cannot sign in to the portal and its storefront shows an
"unavailable" page; data is kept.

**Questions for the owner:** Is there a free trial, and how long?

### D-07 — Roles and permissions

**Status:** Approved 2026-12-05 — **one tenant role for now, built so more can be added.**
This replaces the four-role recommendation below. Every tenant member has the single
role (named *Owner*) with full access to their tenant. A membership still stores a role,
and every endpoint checks a named permission through one guard, so adding roles later
means adding rows to a role-to-permission map, not rewriting endpoints.
Consequence to settle in the onboarding specification: any invited staff member would
have full access, including finances.

The brief proposes six tenant roles and says they need not all be hardcoded at once.

**Recommendation for MVP:** four fixed roles with a fixed permission matrix in code.
Custom roles are a later release.

| Role | Summary |
|---|---|
| Owner | Everything, including subscription, staff, and tenant settings. One per tenant at minimum. |
| Administrator | Everything except subscription and ownership transfer. |
| Staff | Clients, measurements, appointments, orders, production. No financial totals or reports. |
| Finance | Payments, balances, financial reports; read-only on clients and orders. |

Designer, Tailor / Production Staff, and Receptionist become finer roles later if real
tenants need them.

**Questions for the owner:** May Staff see the price and balance of an individual order?
May Staff record a payment? Are measurements visible to every role?

### D-08 — Customer payments

**Status:** Approved 2026-12-05 — **option A now (payments recorded by hand); PayMongo
later.** How PayMongo is connected (option B or C) is decided in the payment
specification.

| Option | Trade-off |
|---|---|
| A. Records only: staff record cash, bank transfer, and e-wallet payments by hand | No gateway work, no compliance exposure. No online payment. |
| B. Online payment through each tenant's own PayMongo account | Money goes straight to the tenant. Each tenant must open and connect a PayMongo account. |
| C. TahiPh collects and pays out to tenants | Smoothest for tenants. TahiPh holds other people's money, which brings regulatory and reconciliation obligations. |

**Recommendation:** A for the MVP. B when online payment is added. Avoid C unless there
is a clear business reason and legal advice.

### D-09 — Subscription plans and billing

**Status:** Approved 2026-12-05 — **plans are hardcoded for now; billing will move to
PayMongo later.** (My reading of the owner's reply "for now hard coded but it will
eventually be paymongo", which I applied to both D-08 and D-09.) On 2026-12-05 the owner asked for **three plans** and left their contents to TahiPh's
engineering partner; they are defined in specification 01 §7 (Starter ₱499, Studio ₱999, Atelier ₱1,999 per
month) and were approved with that specification on 2026-12-05.

**Questions for the owner:** What plans and prices? What separates plans (staff seats,
storage, number of orders, storefront features)? Monthly, yearly, or both?

**Recommendation:** In the MVP, plans exist as data and the Super Admin sets a tenant's
plan and paid-until date by hand. Automated billing through PayMongo comes with the SaaS
Administration milestone.

### D-10 — Do the tenant's customers get a login?

**Status:** Approved 2026-12-05 — no customer login in the MVP.

**Recommendation:** Not in the MVP. Customers use the storefront forms (inquiry,
appointment request, quotation request) and receive email. A customer portal for order
progress and balances is a later release. This keeps the MVP to one kind of account.

### D-14 — MVP scope and order of milestones

**Status:** Approved 2026-12-05 as proposed in PRD §11 and §12.

The brief's suggested order puts the storefront at Milestone 6 and says the final order
depends on the approved PRD.

**Recommendation:** see [PRD §11](../specs/00-product/PRD.md#11-proposed-mvp-scope).
In short: the MVP is the foundation, onboarding, core business management, quotations,
orders, payment records, a minimal platform admin, and a **basic storefront** (profile,
services, gallery, inquiry form) moved forward from Milestone 6. Reasons: the storefront
is what a tenant can show to customers on day one, and the inquiry form is the first
step of the journey the rest of the product manages. Production tracking, appointment
booking on the storefront, automated SaaS billing, and analytics follow the MVP.

---

## 2. Decisions needed during architecture (Phase 4)

### D-04 — PostgreSQL Row-Level Security

**Status:** Approved 2026-12-05 — option B from the first tenant-owned table
([ADR-0002](adr/0002-tenant-isolation-with-scoped-client-and-rls.md)).

| Option | Trade-off |
|---|---|
| A. Application-level enforcement only | Simple. One missed filter is a data leak. |
| B. Application-level enforcement plus Row-Level Security policies keyed to a per-transaction tenant setting | A missed filter returns nothing instead of leaking. Every tenant query must run in a transaction that sets the tenant; adds care around connection pooling and Prisma. |

**Recommendation:** Design every tenant-owned table so B is possible, and settle it with
a short technical trial during Phase 4, recorded as an ADR. Adding B is far cheaper
before there are many tables than after.

### D-11 — File storage provider

**Status:** Open

| Option | Trade-off |
|---|---|
| Cloudinary | Image resizing and delivery built in, which suits galleries. Private files need its authenticated delivery. Cost grows with transformations. |
| S3-compatible storage | Cheap, simple private files with signed links. Image resizing must be added separately. |

**Recommendation:** Cloudinary for the MVP, because storefront image quality and speed
depend on resizing, and it also supports access-controlled files. Revisit if cost grows.

### D-12 — Email provider

**Status:** Open — owner's choice. Any transactional email service with an API and
domain verification is suitable. Needed from Milestone 1 (email verification, password
reset).

### D-13 — Hosting and deployment

**Status:** Open

**Requirements:** a Node host for the API, managed PostgreSQL with backups, wildcard
subdomain (`*.tahiph.ph`) with TLS, and Redis when background jobs arrive.

**Questions for the owner:** Preferred provider and monthly budget?
Is a staging environment wanted from the start? (Recommendation: yes.)

### D-18 — Platform roles

**Status:** Approved 2026-12-05 with the authentication specification (Q-AUTH-08).

**Recommendation:** Super Admin only in the MVP. Add Platform Administrator when there
is a second person operating the platform.

### D-24 — Redis and BullMQ timing

**Status:** Proposed 2026-12-05 in
[ADR-0003](adr/0003-repository-layout-and-shared-contracts.md): a simple scheduler now,
Redis and BullMQ with the first feature that needs queues. Approved 2026-12-05.

**Recommendation:** Not in the foundation. Add them with the first feature that needs
scheduled or retried work, most likely appointment reminders.

---

## 3. Decisions that can wait for their feature specification

| ID | Question | Recommendation |
|---|---|---|
| D-15 | Data privacy (Data Privacy Act of 2012): consent wording, retention periods, erasure of a client's data, privacy notice on storefront forms | Decide in the client-management and storefront specifications. Erasure anonymizes records that must be kept for accounting. Owner to confirm with their own legal source. |
| D-16 | Measurement model | Tenant-defined templates per garment type, each with a list of fields (name, unit, order). A measurement record stores values against a snapshot of the template, so later template edits do not change old records. A revision is a new record, not an overwrite. |
| D-17 | Production stages | Each tenant has its own ordered list of stages, seeded with a default set at registration. Stages can be renamed, added, removed, and reordered. |
| D-19 | Currency, language, time zone | Philippine peso, English, `Asia/Manila` only in the MVP. |
| D-20 | Depth of storefront customization | Settings, not a page builder: logo, colors, a font pairing from a fixed list, sections switched on or off, and content. Layouts are designed by TahiPh. |
| D-21 | Notification channels | In-app and email. No SMS in the MVP. |
| D-22 | Order structure | An order belongs to one client and has one or more garment items. A quotation is optional; an accepted quotation converts into an order and stays linked. |
| D-23 | Receipts and tax | Payment receipts are acknowledgement receipts. Official BIR receipts and tax reporting are out of scope. |
| D-25 | Appointment booking from the storefront | A request that staff confirm, not instant booking, in the first release. |
| D-26 | Non-functional targets | Portal pages usable within 2 seconds; 99.5% monthly availability; daily backups; WCAG 2.1 level AA; current Chrome, Safari, Edge, Firefox. Owner to confirm or adjust. |
| D-27 | Business objectives, value proposition, and success metrics | As drafted in PRD §2, §6, and §16. Owner to set real targets. |
| D-28 | Personas, problems, and journey steps | As drafted in PRD §4, §5, and §8. Owner to check them with at least one real business (see R-10). |
| D-29 | Lifecycle states for tenant, inquiry, appointment, quotation, order, and payment | As drafted in PRD §9. Finalized in each feature specification. |
| D-30 | Out-of-scope list | As drafted in PRD §15 (inventory, payroll, accounting, online cart, native apps, website builder, tenant directory). Owner to confirm nothing on it is wanted. |

---

## 4. Risks

| ID | Risk | Effect | Response |
|---|---|---|---|
| R-01 | Cross-tenant data leak | Loss of trust; legal exposure | Central tenant scoping, isolation tests on every tenant-owned endpoint, D-04 |
| R-02 | Scope: fourteen modules and three experiences | MVP never ships | Strict MVP (D-14); one specification and one task at a time |
| R-03 | Storefront invisible to search engines and link previews | Weak value for tenants | Resolved by D-01 (Next.js) |
| R-11 | Two frontend frameworks (Vite and Next.js) | Design tokens and components can drift apart; two build setups to maintain | Shared design tokens; see ADR-0001 |
| R-04 | Configurable measurements and production stages become over-engineered | Slow delivery, hard-to-use screens | Keep to templates and ordered lists (D-16, D-17); no rule engine |
| R-05 | Storefront customization grows into a website builder | Unbounded work | D-20 |
| R-06 | Handling customer money | Regulatory and reconciliation burden | D-08: records only, then tenant-owned gateway accounts |
| R-07 | Personal data (body measurements, contact details, photos) | Privacy obligations | D-15; private files behind authorization; audit logs |
| R-08 | Wildcard subdomains and TLS limit hosting choices | Late deployment surprises | Confirm in D-13 before the storefront milestone |
| R-09 | Abusive or fake storefronts under the TahiPh domain | Reputation damage | D-06 option C; suspension by Super Admin |
| R-10 | Requirements not yet checked with real designers | Building the wrong workflows | Owner to review the PRD workflows with at least one real business before feature specifications are approved |

---

## 5. Approved decisions

| Date | ID | Decision | ADR |
|---|---|---|---|
| 2026-12-05 | — | New local git repository; the remote is chosen later | — |
| 2026-12-05 | D-01 | Storefront on Next.js | [ADR-0001](adr/0001-storefront-on-nextjs.md) |
| 2026-12-05 | D-02 | `backend/`, `frontend/` (Vite), `storefront/` (Next.js) | ADR-0001 |
| 2026-12-05 | D-03 | `{slug}.tahiph.ph`, `app.`, `api.`; domain to be registered; base domain configurable | — |
| 2026-12-05 | D-06 | Free trial of 1 month | — |
| 2026-12-05 | D-07 | One tenant role, expandable | — |
| 2026-12-05 | D-08 | Customer payments recorded by hand now; PayMongo later | — |
| 2026-12-05 | D-09 | Hardcoded plans now; PayMongo billing later | — |
| 2026-12-05 | D-10 | No customer login in the MVP | — |
| 2026-12-05 | D-14 | MVP scope and milestone order as in the PRD | — |
| 2026-12-05 | D-05, D-18 | Membership model, one tenant per user in the MVP; Super Admin only | — |
| 2026-12-05 | D-04 | Scoped Prisma client plus Row-Level Security | [ADR-0002](adr/0002-tenant-isolation-with-scoped-client-and-rls.md) |
| 2026-12-05 | D-24 | npm workspaces, shared Zod contracts, scheduler before BullMQ | [ADR-0003](adr/0003-repository-layout-and-shared-contracts.md) |
| 2026-12-05 | — | Backend on ES modules, tested with Vitest instead of Jest | [ADR-0004](adr/0004-backend-on-esm-with-vitest.md) |

---

## 6. Notes from implementation

| Date | Task | Note |
|---|---|---|
| 2026-12-05 | T001 | TypeScript pinned to 6.0.3; version 7.0 is not yet supported by `typescript-eslint`. |
| 2026-12-05 | T004 | Backend on ES modules and Vitest instead of Jest; owner decision, [ADR-0004](adr/0004-backend-on-esm-with-vitest.md). |
| 2026-12-05 | T004 | No configuration library: environment variables are checked with a Zod schema, and `backend/.env` is read with Node's built-in loader. |
| 2026-12-05 | T004 | `npm audit` reports 2 low-severity findings in a dependency of the NestJS command-line tool (development only). CI fails on high severity only. |
| 2026-12-05 | T001 | `packages/contracts` is built to ES modules with `tsc` and tested with Node's built-in test runner, so it needs no test library of its own. |
| 2026-12-05 | T001 | Prettier does not format Markdown; the documents' tables and diagrams are hand-formatted. |
