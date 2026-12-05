# TahiPh Product Requirements Document

**Status:** Approved by owner 2026-12-05 — open items remain in the [decision log](../../docs/decision-log.md)
**Date:** 2026-12-05
**Governed by:** [Project Constitution](../../docs/constitution.md)
**Open items:** [Decision log](../../docs/decision-log.md)

## How to read this document

Every statement is one of two kinds:

- **[C] Confirmed** — stated in the owner brief.
- **[A → D-nn]** — an assumption or proposal of mine. `D-nn` is the entry in the
  decision log where the owner confirms or corrects it. Nothing marked [A] is a
  requirement until that entry is approved.

Sections without tags on each line state their kind in the first line.

---

## 1. Product vision

[C] TahiPh is a multi-tenant SaaS platform for independent fashion designers, bridal
ateliers, tailoring shops, and bespoke clothing businesses. It digitizes their operations
through a central business management platform and a personalized public storefront for
each business.

[C] It helps a business manage the whole customer journey: inquiry, consultation,
measurements, quotation, order, fittings, production, payments, and delivery.

[C] It is not built only for bridal businesses. Each tenant configures its own services,
workflows, branding, and operations.

## 2. Business objectives

All items in this section are [A → D-27].

1. Give a bespoke fashion business one place for clients, measurements, appointments,
   orders, and payments, replacing notebooks, chat threads, and spreadsheets.
2. Give every tenant a professional public site without hiring a web developer.
3. Earn recurring subscription revenue from tenants.
4. Serve many businesses from one platform with strict data separation, so operating
   cost per tenant stays low.

## 3. Target customers

[C] Bridal couture designers · wedding gown ateliers · bespoke tailoring businesses ·
suit makers · fashion designers · custom clothing businesses · alteration and
dressmaking shops.

[A → D-19] First market: the Philippines (Philippine peso, English, `Asia/Manila`).

## 4. Personas

The roles come from the brief [C]. The descriptions are [A → D-28] and should be checked
against real businesses.

| Persona | Who they are | What they need |
|---|---|---|
| **Business Owner / Designer** | Owns a small atelier or shop, often also the lead designer. Works from a phone much of the day. | See the whole business at a glance; never lose a client's measurements or a fitting date; know who still owes money; look professional online. |
| **Front desk / Receptionist** | Answers inquiries, books appointments, registers clients. | Fast client lookup and registration; a clear calendar; no double bookings. |
| **Tailor / Production staff** | Cuts, sews, and adjusts garments. | Know what to work on, the measurements and notes for it, and when the next fitting is. Usually should not see finances. |
| **Finance staff** (often the owner) | Records payments and follows up balances. | Accurate balances per order; payment history; receipts. |
| **Customer** | A bride, groom, or any client ordering a custom garment. | Find the designer, see their work, ask a question or request an appointment easily from a phone. |
| **Platform Super Admin** | Operates TahiPh. | See and manage all tenants; suspend abuse; track subscriptions; investigate problems without breaking tenant privacy rules. |

## 5. Problems being solved

All items in this section are [A → D-28], inferred from the brief's scope.

| # | Problem today | TahiPh answer |
|---|---|---|
| P1 | Client details and measurements live in notebooks, photos, and chat threads; they get lost and have no history. | Client records with dated, versioned measurements per garment type. |
| P2 | Appointments and fittings are tracked by memory or a paper calendar; clashes and no-shows happen. | Appointment calendar with staff assignment, status, and reminders. |
| P3 | Quotations are written by hand or in a chat message; no record of what was agreed. | Quotations with items, discounts, validity, and status, convertible to orders. |
| P4 | It is hard to know the stage of each garment and what is due this week. | Orders with status, due dates, and a production tracker. |
| P5 | Down payments and balances are tracked loosely; money is missed. | Payment records per order with running balance and receipts. |
| P6 | The business has only a social media page; no proper site, and inquiries arrive unstructured. | A branded storefront with portfolio, services, and structured inquiry forms. |
| P7 | General business software does not fit bespoke work (measurements, fittings, production stages). | A product built around the bespoke workflow, configurable per business. |

## 6. Core value proposition

[A → D-27] *One system that runs a bespoke fashion business from first inquiry to final
delivery, plus a storefront that brings the inquiries in.* The difference from general
tools is the bespoke-specific core: configurable measurements, fittings, and production
stages linked to each client and order.

## 7. Actors

| Actor | Level | Source |
|---|---|---|
| Super Admin | Platform | [C] |
| Platform Administrator | Platform | [C] "if required" — proposed for later [A → D-18] |
| Business Owner | Tenant | [C] — the single tenant role in the MVP (D-07) |
| Business Administrator | Tenant | [C] proposed role — not in the MVP (D-07) |
| Designer | Tenant | [C] proposed role — not in the MVP (D-07 approved: one tenant role) |
| Tailor / Production Staff | Tenant | [C] proposed role — not in the MVP (D-07 approved: one tenant role) |
| Receptionist | Tenant | [C] proposed role — not in the MVP (D-07 approved: one tenant role) |
| Finance Staff | Tenant | [C] proposed role — not in the MVP (D-07) |
| Visitor / Customer | Public | [C] uses the storefront; no login in MVP [A → D-10] |
| System | — | Sends notifications, runs scheduled work |

## 8. User journeys

The journeys follow the customer journey in the brief [C]. The individual steps are
proposals [A → D-28].

### J1 — A business joins TahiPh

1. The owner registers: account, business name, business type, storefront address.
2. The owner verifies their email.
3. The onboarding checklist guides them: business profile and contact details, logo and
   brand colors, first services, measurement templates (starter templates offered),
   invite staff, choose a plan.
4. The portal is usable at once, on a 1-month free trial (D-06). The storefront becomes
   public after platform approval [A → D-06].

### J2 — From inquiry to order

1. A visitor opens the tenant's storefront, views the portfolio and services, and sends
   an inquiry.
2. Staff are notified, review the inquiry, and convert it into a client record.
3. Staff book a consultation appointment.
4. At the consultation, staff record measurements using a template for the garment type.
5. Staff prepare a quotation and send it to the client.
6. The client accepts. Staff convert the quotation into an order.
7. Staff record the down payment.

### J3 — From order to delivery

1. The order enters production and moves through the tenant's stages.
2. Fittings are scheduled as appointments linked to the order.
3. Measurements are revised after fittings; earlier versions are kept.
4. Further payments are recorded; the balance updates.
5. The garment passes final checks and is marked ready for release.
6. The balance is settled, the garment is released, and the order is completed.

### J4 — A staff member's day

1. Sign in and see today's appointments and the orders that need attention.
2. Open a client, read measurements and notes.
3. Update the stage of an order and add a note or photo.

### J5 — The Super Admin oversees the platform

1. Review new tenant registrations and approve storefronts.
2. Monitor tenants, plans, and subscription status.
3. Suspend or reactivate a tenant.
4. Read audit logs when investigating an issue.

## 9. Business workflows and lifecycles

The brief requires these lifecycles to be defined [C]. The states below are proposals
[A → D-29], to be finalized in each feature specification.

| Object | Proposed states |
|---|---|
| Tenant | Pending verification → Trial → Active → Past due → Suspended → Closed [A → D-06] |
| Inquiry | New → Contacted → Converted to client / Closed |
| Appointment | Requested (from storefront) → Confirmed → Completed / Cancelled / No-show; reschedule keeps history |
| Quotation | Draft → Sent → Accepted / Declined / Expired; Accepted → Converted to order |
| Order | Draft → Confirmed → In production → Ready for release → Completed; Cancelled possible before Completed |
| Production | Tenant-defined ordered stages per order item [A → D-17] |
| Payment record | Recorded → Voided (never deleted); refunds are separate records |

Fixed rules from the brief [C]:

- Subscription payments (tenant → TahiPh) and customer payments (customer → tenant) are
  separate in records, ownership, reconciliation, reporting, and workflow.
- Internal payment records are separate from payment-gateway transactions.
- Measurement structures are not universal; they follow tenant-defined templates.
- Production stages are configurable; businesses do not all work the same way.
- Storefronts are customized without code changes and never expose private data.

## 10. Functional scope

Capabilities are from the brief [C]. The **Release** column is my proposal [A → D-14].
"MVP" means in the first release; "Later" means after it. Detailed requirements with IDs
are written in each feature specification.

| # | Module | Capabilities [C] | Release [A → D-14] |
|---|---|---|---|
| 01 | Platform Administration | Admin sign-in, dashboard, tenant management, registration approval, activation and suspension, plan management, subscription and revenue monitoring, analytics, user administration, audit logs, platform configuration, announcements | **MVP:** sign-in, tenant list and detail, approval, suspension, set plan by hand, audit log view. **Later:** the rest |
| 02 | Tenant Registration and Onboarding | Registration, business profile, business type, contact details, logo, brand colors, storefront setup, first services, staff invitation, plan selection, onboarding checklist | **MVP:** all; plan selection without online payment [A → D-09] |
| 03 | Authentication and Authorization | Password hashing, access and refresh tokens with rotation, logout and revocation, sessions, password reset, email verification, account activation, rate limiting, roles and permissions | **MVP:** all, with one tenant role and a permission model that can take more roles later (D-07) |
| — | Tenant Dashboard | Client count, upcoming appointments, active orders, pending quotations, orders in production, pending payments, revenue summary, recent activity, performance indicators | **MVP:** counts and lists. **Later:** performance indicators |
| 04 | Client Management | Registration, profiles, contact information, history (measurements, appointments, orders), notes and preferences, documents and attachments | **MVP:** all |
| 05 | Measurement Management | Templates, custom fields, records, history, revisions, dates, assigned staff, notes, reference images | **MVP:** all |
| 06 | Appointment Management | Scheduling, calendar views, appointment types, client link, staff assignment, status, rescheduling, cancellation, notes, notifications | **MVP:** all except reminder notifications. **Later:** reminders |
| 07 | Catalog and Services | Categories, descriptions, pricing, image galleries, availability, customization options | **MVP:** all |
| 08 | Quotations | Create, link to client, services and custom items, pricing, discounts, validity, status, convert to order, printable quotation | **MVP:** all |
| 09 | Order Management | Create, link client and quotation, garment specifications, details, status, expected completion date, history, order documents | **MVP:** all |
| 10 | Production Management | Configurable stages, assignments, notes, fitting schedules, progress updates, attachments, completion tracking | **Later** (first release after MVP). In the MVP, order status alone shows progress |
| 11 | Payment Management | Payment records, down payments, installments, balance tracking, history, refund records, receipts, outstanding balances; PayMongo after its specifications | **MVP:** hand-recorded payments, balances, receipts [A → D-08]. **Later:** online payment |
| 12 | Public Storefront | Business profile, brand identity, about, portfolio, gallery, collections, services, contact information, appointment booking, inquiries, quotation requests | **MVP:** profile, branding, about, portfolio / gallery, services, contact, inquiry form. **Later:** collections, appointment requests, quotation requests |
| 13 | Notifications | In-app and email; events for appointments, inquiries, quotations, order status, fittings, payments, balances; preferences per tenant and user | **MVP:** account emails and a new-inquiry email. **Later:** in-app notifications, reminders, preferences |
| 14 | Audit Logs | Authentication events, tenant administration, user and role changes, financial changes, order status changes, measurement revisions, sensitive access | **MVP:** events recorded from the first milestone; simple viewer. **Later:** filters and export |

## 11. Proposed MVP scope

All of this section is [A → D-14].

**MVP goal:** one real business can register, set up, publish a storefront, receive an
inquiry, and manage that customer through measurement, quotation, order, and payment.

**In the MVP**

- Foundation: authentication, roles, tenant isolation, design system, CI.
- Tenant registration and onboarding.
- Minimal platform administration.
- Clients, measurements, appointments, catalog and services.
- Basic storefront with an inquiry form.
- Quotations, orders, hand-recorded payments.
- Simple tenant dashboard, account emails, audit log recording.

**Not in the MVP**

- Production stage tracking and fitting workflow.
- Online payment and automated subscription billing.
- Storefront appointment and quotation requests, collections.
- In-app notifications, reminders, notification preferences.
- Platform analytics, revenue reports, announcements.
- Customer login, custom domains, custom roles, SMS.

**Why the storefront moves forward** from the brief's Milestone 6: it is the part a
tenant can show customers on the first day, and its inquiry form is the entry point of
the journey the rest of the product manages. Only a basic version is moved; the richer
storefront stays later.

## 12. Proposed roadmap

All of this section is [A → D-14]. Each milestone goes through the full SDD cycle
(specification, architecture, plan, tasks, implementation, verification) and ends with
owner approval.

| Milestone | Contents | Result |
|---|---|---|
| **M1 Foundation** | Repository and CI, development environment, frontend and backend base, design system base, database, authentication, roles, tenant context and isolation, audit log recording | A user can sign in; isolation is proven by tests |
| **M2 Onboarding and platform basics** | Tenant registration, business profile, onboarding checklist, staff invitation, minimal platform admin | A business can join and invite staff |
| **M3 Core business management** | Clients, measurements, catalog and services, appointments, simple dashboard | Daily client work is possible |
| **M4 Basic storefront** | Public pages per tenant, branding, portfolio, services, inquiry form, inquiry handling in the portal | A tenant has a public site that brings in inquiries |
| **M5 Commercial operations** | Quotations, orders, payment records, receipts | The journey from inquiry to paid order is complete |
| **MVP launch gate** | Security review, tenant-isolation verification, backup and restore test, deployment, monitoring | **MVP released to first tenants** |
| **M6 Production** | Configurable stages, assignments, fittings, progress tracking | Order-to-delivery tracking |
| **M7 Storefront and notifications, extended** | Appointment and quotation requests, collections, in-app notifications, reminders, preferences | Richer customer contact |
| **M8 SaaS administration** | Plans, automated billing, platform analytics, announcements | Self-service subscriptions |
| **M9 Growth** | Online customer payments, customer portal, custom domains, custom roles, performance work | Decided after MVP feedback |

Dependencies that fix the order: M1 before everything; clients before measurements,
appointments, quotations, and orders; catalog before quotations and the storefront's
services page; orders before payments and production.

## 13. Non-functional requirements

| Area | Requirement | Source |
|---|---|---|
| Tenant isolation | No cross-tenant read or write; enforced on the server; covered by automated tests | [C] |
| Security | The controls in Constitution §6 | [C] |
| Privacy | Measurements, client data, finances, and private documents never public; compliance with the Data Privacy Act of 2012 | [C] / [A → D-15] |
| Auditability | Important operations are logged; logs are tenant-aware and tamper-protected | [C] |
| Time | Stored in UTC; shown in `Asia/Manila` | [C] |
| Money | Decimal types; Philippine peso | [C] / [A → D-19] |
| Responsive | Desktop, laptop, tablet, mobile; storefront fully mobile-friendly; portal desktop-first but usable on small screens | [C] |
| Accessibility | Keyboard navigation, labels, focus states, sufficient contrast, status not by color alone; target WCAG 2.1 level AA | [C] / target is [A → D-26] |
| Scalability | Pagination on large lists; indexes by query pattern; no unnecessary queries | [C] |
| Performance | Portal pages usable within 2 seconds on a typical connection; storefront pages score well on mobile speed tests | [A → D-26] |
| Availability | Target 99.5% monthly; daily database backups; restore tested before launch | [A → D-26] |
| Browsers | Current versions of Chrome, Safari, Edge, and Firefox, including mobile Chrome and Safari | [A → D-26] |
| Maintainability | Constitution standards; documentation kept in step with code | [C] |
| Search visibility | Storefront pages are rendered on the server (Next.js), can be indexed, and show link previews | D-01 approved |

## 14. Assumptions

**Decided by the owner on 2026-12-05** (no longer assumptions; tags elsewhere in this
document that point to these entries are settled): D-01 storefront on Next.js · D-02 two
frontend apps · D-03 addresses, domain to be registered · D-06 1-month free trial ·
D-07 one tenant role, expandable · D-08 payments recorded by hand, PayMongo later ·
D-09 hardcoded plans, PayMongo billing later · D-10 no customer login · D-14 MVP scope
and milestone order.

Still assumptions, each confirmed or corrected through its decision-log entry:

| Assumption | Entry |
|---|---|
| A user–tenant membership model; one tenant per user in the MVP interface | D-05 |
| Storefront public only after platform approval (the 1-month trial is approved) | D-06 |
| Privacy handling follows the Data Privacy Act; details per feature | D-15 |
| Measurement templates with snapshot records | D-16 |
| Tenant-defined ordered production stages | D-17 |
| Super Admin is the only platform role in the MVP | D-18 |
| Philippine peso, English, `Asia/Manila` only | D-19 |
| Storefront customization by settings, not a page builder | D-20 |
| In-app and email notifications only; no SMS | D-21 |
| An order has one client and one or more garment items; quotation optional | D-22 |
| Receipts are acknowledgement receipts, not official tax receipts | D-23 |
| Storefront appointment booking is a request that staff confirm | D-25 |
| Non-functional targets (performance, availability, accessibility level, browsers) | D-26 |
| Business objectives, value proposition, and success metrics | D-27 |
| Personas, problems, and journey steps reflect real businesses | D-28 |
| Lifecycle states in §9 | D-29 |
| The out-of-scope list in §15 | D-30 |

## 15. Out of scope

Out of scope for the product until a later decision, all [A → D-30] unless marked:

- Inventory and fabric stock management, supplier purchasing.
- Payroll, staff attendance, commissions.
- Full accounting, tax filing, official BIR receipts [A → D-23].
- Online shopping cart for ready-to-wear products with shipping.
- Native mobile apps.
- SMS and chat-app messaging [A → D-21].
- A drag-and-drop website builder [A → D-20].
- Marketplace or directory listing all tenants.
- Languages other than English and currencies other than the peso [A → D-19].
- [C] Custom domains — "future release".
- [C] PayMongo integration before its ownership, webhook, reconciliation, and
  transaction-lifecycle specifications are approved.

## 16. Success metrics

All items are [A → D-27]; the owner sets the real targets.

| Metric | Why it matters |
|---|---|
| Time from registration to a published storefront | Onboarding is easy enough |
| Share of registered tenants that create a client and an order in their first 14 days | The core workflow is adopted |
| Weekly active tenants | The product is used, not just tried |
| Inquiries received through storefronts per tenant | The storefront brings business |
| Trial-to-paid conversion and monthly churn | Commercial viability |
| Cross-tenant data incidents: zero | Isolation holds |
