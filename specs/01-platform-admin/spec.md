# Feature Specification 01 — Platform Administration and Subscriptions (MVP)

**Status:** Approved by owner 2026-12-05
**Date:** 2026-12-05
**Milestone:** M2 Onboarding and platform basics
**Governed by:** [Constitution](../../docs/constitution.md) ·
[PRD](../00-product/PRD.md) · [Multi-tenancy](../../docs/architecture/multi-tenancy.md) ·
[Decision log](../../docs/decision-log.md) ·
[Specification 03 Authentication](../03-authentication/spec.md) ·
[Specification 02 Onboarding](../02-tenant-onboarding/spec.md)

Values marked **(proposed)** or **(suggested)** were approved by the owner on 2026-12-05
(see [§20](#20-open-questions)).

---

## 1. Feature overview

The minimal platform administration area for the MVP, and the subscription rules that
go with it:

- The Super Admin sees all tenants, opens one, suspends or reactivates it, extends its
  trial, changes its storefront address, approves its storefront, and reads audit logs.
- Three hardcoded subscription plans with limits.
- What happens when a trial or a paid period ends.
- Subscription payments are made outside the system for now and recorded by the Super
  Admin (D-09). PayMongo billing replaces this later.

Platform sign-in is already specified in specification 03.

## 2. Business problem

TahiPh must be able to see who is using the platform, stop abuse, and get paid. Until
online billing exists, there must still be a clear, recorded way for a tenant to
subscribe and for TahiPh to activate them — without anyone editing the database by hand.

## 3. Goals

1. The Super Admin can find any tenant and see its state at a glance.
2. Abuse can be stopped in one action, and undone.
3. A tenant knows its plan, its limits, when it must pay, and how.
4. Every subscription payment is recorded and is the only way a paid period is extended.
5. A tenant that stops paying loses the ability to change data, but never loses data.
6. Platform staff see tenant *metadata*, not tenant business data.
7. Everything a Super Admin does to a tenant is logged.

## 4. Actors and permissions

| Actor | Can |
|---|---|
| Super Admin (the only platform role, D-18) | Everything in §6 under "Platform" |
| Tenant member (role *Owner*) | View their subscription, plans, and usage (`tenant.subscription.read`); request a plan (`tenant.subscription.request`) |
| System | Changes tenant status when periods end, sends subscription emails, enforces plan limits |

## 5. Preconditions

- Specification 03 (platform sign-in, permission guard) and specification 02 (tenants,
  trial start) are in place.
- A Super Admin account exists (FR-AUTH-021).
- The email service is configured (D-12).
- The Super Admin has entered the payment instructions shown to tenants (FR-PLAT-024).

## 6. Functional requirements

### Platform — tenants

| ID | Requirement |
|---|---|
| FR-PLAT-001 | The Super Admin can list all tenants with: business name, storefront address, status, plan, trial end or paid-until date, number of members, and registration date. |
| FR-PLAT-002 | The list can be searched by business name, storefront address, or primary owner's email; filtered by status and plan; sorted by registration date, name, or period end; and is paginated. |
| FR-PLAT-003 | The list shows a count of tenants per status. |
| FR-PLAT-004 | The Super Admin can open a tenant and see: business profile, logo, status and its history, plan, trial end, paid-until date, usage against plan limits, members (name, email, joined date, primary-owner flag), subscription requests, subscription payments, and that tenant's administrative audit entries. |
| FR-PLAT-005 | The tenant view shows no tenant business data: no clients, measurements, appointments, quotations, orders, or customer payments. Only counts of these are shown. |
| FR-PLAT-006 | The Super Admin can suspend a tenant, giving a reason. Members are signed out at once, sign-in is refused, the storefront shows "not available", and the primary owner is emailed the reason. |
| FR-PLAT-007 | The Super Admin can reactivate a suspended tenant. The tenant returns to the status its dates call for (BR-PLAT-010), and the primary owner is emailed. |
| FR-PLAT-008 | The Super Admin can extend a tenant's trial to a later date, giving a reason. |
| FR-PLAT-009 | The Super Admin can change a tenant's storefront address, following the slug rules of specification 02, giving a reason. |
| FR-PLAT-010 | The Super Admin can approve or reject a tenant's request to publish its storefront; a rejection needs a reason, which the tenant sees. (The request itself is created in specification 12; this requirement is implemented with it.) |

### Platform — subscriptions

| ID | Requirement |
|---|---|
| FR-PLAT-011 | Three plans exist, defined in code (BR-PLAT-001). They cannot be edited in the admin area. |
| FR-PLAT-012 | The Super Admin can record a subscription payment for a tenant: plan, number of months, amount, date paid, method, and reference. Recording it sets the tenant's plan, extends the paid-until date (BR-PLAT-006), makes the tenant *Active*, closes any open request, and emails the primary owner a confirmation. |
| FR-PLAT-013 | A recorded payment cannot be edited or deleted. The Super Admin can void it with a reason; voiding reverses its effect on the paid-until date. |
| FR-PLAT-014 | The Super Admin can see open subscription requests across all tenants, oldest first. |
| FR-PLAT-015 | The Super Admin can list all subscription payments, filtered by date range and tenant, with a total. |
| FR-PLAT-016 | The Super Admin can edit the payment instructions shown to tenants. |

### Platform — audit log

| ID | Requirement |
|---|---|
| FR-PLAT-017 | The Super Admin can read the audit log, filtered by tenant, event type, account, and date range, paginated, newest first. |
| FR-PLAT-018 | Audit entries cannot be changed or deleted through any endpoint. |
| FR-PLAT-019 | Every Super Admin action in this specification records an audit entry with the admin, the tenant, the action, the reason where one is required, and the time. |

### System — status and limits

| ID | Requirement |
|---|---|
| FR-PLAT-020 | When a trial ends without a recorded payment, or a paid period ends, the tenant becomes *Past due* (BR-PLAT-007). |
| FR-PLAT-021 | A tenant that stays *Past due* for the grace period becomes *Suspended* for non-payment (BR-PLAT-008). |
| FR-PLAT-022 | The system emails the primary owner before a period ends, when it ends, and before suspension (BR-PLAT-011). |
| FR-PLAT-023 | Plan limits are enforced on the server when a member is invited and when a file is uploaded (BR-PLAT-003). |

### Tenant — subscription page

| ID | Requirement |
|---|---|
| FR-PLAT-024 | A member can view: current status, plan, trial end or paid-until date, usage against each limit, the three plans side by side, and the payment instructions. |
| FR-PLAT-025 | A member can request a plan and a number of months. The request is shown as pending, and the Super Admin is notified by email. A tenant has at most one open request; a new one replaces it. |
| FR-PLAT-026 | A member can see the tenant's subscription payment history. |
| FR-PLAT-027 | While *Past due*, every portal page shows a notice with a link to the subscription page. |

## 7. Business rules

### BR-PLAT-001 — Plans

| | **Starter** | **Studio** | **Atelier** |
|---|---|---|---|
| For | A solo designer or tailor | A small shop with staff | A larger atelier |
| Price per month **(suggested — owner sets)** | ₱499 | ₱999 | ₱1,999 |
| Team members | 1 | 5 | 15 |
| Storefront gallery and portfolio images | 30 | 150 | 500 |
| File storage (client documents, reference photos) | 2 GB | 10 GB | 50 GB |
| Clients, measurements, appointments, services, quotations, orders, payment records | Unlimited | Unlimited | Unlimited |
| Public storefront | Yes | Yes | Yes |
| "Powered by TahiPh" line on the storefront | Shown | Shown | Can be hidden |
| Support | Email | Email | Priority email |

Core records are unlimited on every plan on purpose: a limit on clients or orders
punishes a business for using the product. The plans differ by team size and storage,
which also follow real cost.

Features built after the MVP (production tracking, online customer payments, custom
domains, customer portal) are assigned to plans in their own specifications.

### Other rules

| ID | Rule |
|---|---|
| BR-PLAT-002 | During the trial a tenant has the **Studio** limits **(proposed)**. |
| BR-PLAT-003 | When a limit is reached, the action that would exceed it is refused with a message naming the limit and the plan that raises it. Nothing existing is removed or hidden. |
| BR-PLAT-004 | Moving to a plan with lower limits than current usage is allowed. The tenant keeps what it has and cannot add more until it is under the limit. |
| BR-PLAT-005 | Billing is monthly. A payment covers 1 to 12 whole months **(proposed)**. Prices are in Philippine pesos. |
| BR-PLAT-006 | A payment extends the paid-until date by its months, counted from the current paid-until date if that is in the future, otherwise from the payment's recording date. Periods end at the end of the day in `Asia/Manila`. A payment recorded during the trial starts counting when the trial ends, so no trial days are lost. |
| BR-PLAT-007 | *Past due* means read-only: members can sign in, view and export everything, use the subscription page, and request a plan. Every create, edit, and delete elsewhere is refused. The storefront stays public and its inquiry form keeps working, so the business loses no customers while it settles payment. |
| BR-PLAT-008 | Grace period: after 30 days *Past due* **(proposed)**, the tenant becomes *Suspended* for non-payment: sign-in is refused except to the subscription page, and the storefront shows "not available". |
| BR-PLAT-009 | A tenant suspended for non-payment becomes *Active* as soon as a payment is recorded. A tenant suspended by the Super Admin for another reason stays suspended until reactivated, even if a payment is recorded. |
| BR-PLAT-010 | On reactivation the status is: *Trial* if the trial end is in the future and no payment exists; *Active* if the paid-until date is in the future; otherwise *Past due*. |
| BR-PLAT-011 | Emails to the primary owner **(proposed)**: 7 days and 1 day before a trial or paid period ends; on the day it ends; 7 days before suspension for non-payment; on suspension; on reactivation; on each recorded payment. |
| BR-PLAT-012 | Data is never deleted because of non-payment. Deletion of a closed tenant's data is a separate specification (D-15). |
| BR-PLAT-013 | Subscription payments are platform-owned records, kept apart from tenants' customer payments (Constitution §4.2). |
| BR-PLAT-014 | A suspension reason, trial-extension reason, slug-change reason, and void reason are each 10 to 500 characters. |
| BR-PLAT-015 | Payment methods: bank transfer, GCash, Maya, cash, other **(proposed)**. |
| BR-PLAT-016 | A plan change takes effect when a payment for the new plan is recorded. There is no automatic refund or partial-month calculation; the Super Admin handles special cases by choosing the months and amount. |
| BR-PLAT-017 | The Super Admin cannot sign in as a tenant and cannot edit a tenant's profile, team, or business data. |
| BR-PLAT-018 | Status changes caused by dates take effect by the start of the next day in `Asia/Manila`, and are also checked when a member signs in or refreshes, so an ended period never stays writable. |

## 8. User stories

| ID | Story |
|---|---|
| US-PLAT-001 | As a Super Admin, I want to see all tenants and their status so that I know the state of the platform. |
| US-PLAT-002 | As a Super Admin, I want to suspend a tenant that abuses the platform so that harm stops at once. |
| US-PLAT-003 | As a Super Admin, I want to record a payment and have the tenant activated automatically so that I never edit dates by hand. |
| US-PLAT-004 | As a Super Admin, I want to see pending subscription requests so that no paying customer waits. |
| US-PLAT-005 | As a Super Admin, I want to extend a trial for a promising tenant so that I can be flexible. |
| US-PLAT-006 | As a Super Admin, I want an audit log so that I can investigate a complaint. |
| US-PLAT-007 | As a business owner, I want to compare plans and see how to pay so that I can subscribe before my trial ends. |
| US-PLAT-008 | As a business owner, I want to be warned before my access changes so that I am not locked out by surprise. |
| US-PLAT-009 | As a business owner, I want to keep seeing my data if I am late paying so that my business does not stop. |

## 9. Main workflows

### W1 — A tenant subscribes

1. A member opens Settings → Subscription, compares the plans, and chooses one and a
   number of months.
2. The page shows the amount and the payment instructions. The member pays outside
   TahiPh and submits the request, with an optional payment reference.
3. The Super Admin receives an email and sees the request in the admin area.
4. The Super Admin confirms the money arrived and records the payment from the request,
   with the fields pre-filled.
5. The tenant becomes *Active* on the chosen plan, and the primary owner receives a
   confirmation with the new paid-until date.

### W2 — A period ends without payment

1. Reminder emails go out 7 days and 1 day before.
2. On the day after the period ends, the tenant is *Past due* and the portal is
   read-only with a notice.
3. After 23 more days a suspension warning is emailed.
4. After 30 days the tenant is suspended for non-payment.
5. At any point, a recorded payment makes the tenant *Active* again.

### W3 — Suspend for abuse

1. The Super Admin opens the tenant and chooses "Suspend".
2. A dialog asks for the reason and explains the effect.
3. On confirm, members are signed out, the storefront is hidden, and the primary owner
   is emailed.

### W4 — Investigate

1. The Super Admin opens the audit log and filters by tenant and date.
2. They read the entries. Nothing can be edited.

## 10. Alternative workflows

| ID | Situation | Behavior |
|---|---|---|
| AW-1 | Payment recorded without a request (for example, paid after a phone call) | Allowed; the form starts empty |
| AW-2 | Payment recorded for the wrong tenant or amount | Void it with a reason; record the correct one. Both stay in the history. |
| AW-3 | Voiding a payment moves the paid-until date into the past | The tenant becomes *Past due* at once, and the primary owner is emailed |
| AW-4 | Tenant requests a plan whose limits are below current usage | Allowed, with a warning listing what is over the limit (BR-PLAT-004) |
| AW-5 | Member sends a second request while one is open | The new one replaces the old one |
| AW-6 | Tenant pays during the trial | Paid months start when the trial ends (BR-PLAT-006) |
| AW-7 | Trial extended for a tenant already *Past due* with no payment | It returns to *Trial* |
| AW-8 | A member tries to save something while *Past due* | Refused with a message and a link to the subscription page; what they typed stays on screen |
| AW-9 | Two Super Admin sessions act on the same tenant at once | The second action is refused if the tenant's state has changed; the page reloads |
| AW-10 | Suspended member opens the portal | A page explains the suspension. For non-payment it links to the subscription page; for other reasons it shows the support contact. |

## 11. Error scenarios

| ID | Scenario | Result |
|---|---|---|
| ER-PLAT-001 | Tenant token used on a platform endpoint | 401 or 403 (AC-AUTH-019) |
| ER-PLAT-002 | Tenant ID that does not exist | 404 |
| ER-PLAT-003 | Suspend an already suspended tenant, or reactivate one that is not suspended | 409 |
| ER-PLAT-004 | Missing or too-short reason | 400 on the reason field |
| ER-PLAT-005 | Invalid payment fields | 400 with a message per field |
| ER-PLAT-006 | Void a payment that is already void | 409 |
| ER-PLAT-007 | Trial extension to a date that is not later than the current trial end | 400 |
| ER-PLAT-008 | Slug taken, reserved, or invalid | 409 or 400, as in specification 02 |
| ER-PLAT-009 | Write attempted while *Past due* | 403 with the code "subscription inactive" |
| ER-PLAT-010 | Action over a plan limit | 403 with the code "plan limit reached", the limit, and the current usage |
| ER-PLAT-011 | Email fails to send | The action still succeeds; the failure is logged |
| ER-PLAT-012 | A member requests another tenant's subscription data | Not possible: the tenant comes from the membership (SR-ONB-001) |

## 12. Validation rules

| Field | Rule |
|---|---|
| Reason (suspend, extend, slug change, void, reject) | Required; 10–500 characters |
| Plan | One of Starter, Studio, Atelier |
| Months | Whole number, 1–12 |
| Amount | Required; greater than 0; at most 2 decimal places; at most ₱1,000,000 |
| Date paid | Required; not in the future; not more than 90 days in the past |
| Method | One of BR-PLAT-015 |
| Reference | Optional; at most 100 characters |
| Trial end (extension) | Later than the current trial end; at most 90 days from today |
| Payment instructions | Required; plain text; at most 2,000 characters |
| Search text | At most 100 characters |
| Date range filters | Start not after end |

## 13. Data requirements

Described as information to keep, not as a schema.

| Record | Owner | Holds |
|---|---|---|
| Tenant (additions to specification 02) | Platform | Plan, paid-until date, suspension cause (non-payment or administrative), suspension reason, time the current status began |
| Tenant status history | Platform | Tenant, old status, new status, cause, who or what changed it, time |
| Subscription request | Platform | Tenant, requested plan, months, optional payment reference, requested by, time, state (open, fulfilled, replaced) |
| Subscription payment | Platform | Tenant, plan, months, amount, date paid, method, reference, period start and end it produced, recorded by, recorded time, void time, void reason, voided by |
| Platform setting | Platform | Payment instructions |
| Storage usage | Tenant | Total bytes and gallery image count per tenant, kept current as files are added and removed |
| Audit entry | Platform / tenant-aware | As in specification 03, plus the reason and the target tenant |

Plans are not stored as editable data; a payment and a tenant store the plan's name.

## 14. API requirements

All under `/api/v1`. Platform paths need a platform token; tenant paths take the tenant
from the membership. Names may be adjusted in Phase 4.

| Operation | Method and path | Access |
|---|---|---|
| List tenants (search, filter, sort, page) | `GET /platform/tenants` | Super Admin |
| Tenant counts by status | `GET /platform/tenants/summary` | Super Admin |
| Tenant detail | `GET /platform/tenants/{id}` | Super Admin |
| Suspend | `POST /platform/tenants/{id}/suspend` | Super Admin |
| Reactivate | `POST /platform/tenants/{id}/reactivate` | Super Admin |
| Extend trial | `POST /platform/tenants/{id}/extend-trial` | Super Admin |
| Change slug | `PATCH /platform/tenants/{id}/slug` | Super Admin |
| Approve / reject storefront publication | `POST /platform/tenants/{id}/storefront/approve`, `/reject` | Super Admin |
| List open subscription requests | `GET /platform/subscription-requests` | Super Admin |
| Record a payment | `POST /platform/tenants/{id}/subscription-payments` | Super Admin |
| Void a payment | `POST /platform/subscription-payments/{id}/void` | Super Admin |
| List payments (filters, total) | `GET /platform/subscription-payments` | Super Admin |
| Get / update payment instructions | `GET`, `PUT /platform/settings/payment-instructions` | Super Admin |
| Read audit log | `GET /platform/audit-logs` | Super Admin |
| Plans (names, prices, limits) | `GET /plans` | Public |
| Own subscription (status, plan, dates, usage, open request, instructions) | `GET /tenant/subscription` | `tenant.subscription.read` |
| Request a plan | `POST /tenant/subscription/requests` | `tenant.subscription.request` |
| Own payment history | `GET /tenant/subscription/payments` | `tenant.subscription.read` |

## 15. Security requirements

| ID | Requirement |
|---|---|
| SR-PLAT-001 | Platform endpoints are a separate route group with their own guard and accept only platform tokens (FR-AUTH-022). |
| SR-PLAT-002 | Platform responses for a tenant contain only the fields in FR-PLAT-004. No endpoint in this specification returns tenant business records. |
| SR-PLAT-003 | Every state-changing platform action writes its audit entry in the same transaction as the change. |
| SR-PLAT-004 | Audit entries and subscription payments have no update or delete operation. |
| SR-PLAT-005 | Plan, paid-until date, and status can be changed only through the operations in §14, never through a general tenant update. |
| SR-PLAT-006 | The read-only rule for *Past due* tenants and the plan limits are enforced on the server in one central place, not page by page. |
| SR-PLAT-007 | Suspension revokes all sessions of the tenant's members in the same operation. |
| SR-PLAT-008 | The tenant subscription endpoints return only that tenant's requests and payments, and never the name of the Super Admin who recorded them. |
| SR-PLAT-009 | Payment instructions are plain text, escaped when shown. |
| SR-PLAT-010 | Platform list endpoints are paginated with a maximum page size. |

## 16. UI/UX

### Platform admin area

A separate layout from the tenant portal, clearly marked "TahiPh Admin", with a sidebar:
**Tenants · Subscription requests** (with a count badge) **· Payments · Audit log ·
Settings**. Data-focused and plain, per Constitution §10.1.

| Page | Purpose | Primary action |
|---|---|---|
| Tenants | Find a tenant; see platform state | Open a tenant |
| Tenant detail | See one tenant; act on it | "Record payment" |
| Subscription requests | Clear the queue | "Record payment" on a row |
| Payments | Review recorded payments | — (read) |
| Audit log | Investigate | — (read) |
| Settings | Edit payment instructions | "Save" |

**Tenants**

```
┌───────────────────────────────────────────────────────────────────────────┐
│ Tenants                                                                   │
│ [All 42] [Trial 12] [Active 21] [Past due 5] [Suspended 3] [Pending 1]    │
│ [ Search name, address, email…      ]  Plan [ All ▾ ]                     │
├───────────────────────────────────────────────────────────────────────────┤
│ Business          Address         Status     Plan     Period ends  Team   │
│ Maria Atelier     maria-atelier   ● Active   Studio   Jan 4, 2027    3    │
│ Tailor & Co.      tailor-co       ◐ Trial    —        Dec 20, 2026   1    │
│ Bella Gowns       bella-gowns     ▲ Past due Starter  Nov 30, 2026   1    │
├───────────────────────────────────────────────────────────────────────────┤
│                                          ‹ 1 2 3 ›   25 per page          │
└───────────────────────────────────────────────────────────────────────────┘
```

Status chips above the table act as filters. Each status badge has an icon and a word,
not only a color. A whole row opens the tenant.

**Tenant detail**

A header with logo, business name, storefront address, status badge, and an actions
menu (Suspend / Reactivate, Extend trial, Change address). Below it, tabs:

- **Overview** — profile, primary owner, registration date, status history, counts of
  records.
- **Subscription** — plan, trial end or paid-until date, usage bars against limits,
  open request, payment history, and "Record payment".
- **Team** — members.
- **Activity** — this tenant's administrative audit entries.

"Record payment" opens a dialog: plan, months, amount (pre-filled from plan × months,
editable), date paid, method, reference, and a preview line: "Paid until Feb 4, 2027".

"Suspend" opens a confirmation dialog with a required reason field and the list of
effects; the confirm button uses the destructive style. "Void" works the same way.

**Audit log** — a table of time, tenant, account, event, and result, with filters above;
a row expands to show details.

### Tenant portal — Settings → Subscription

```
┌───────────────────────────────────────────────────────────────┐
│ Subscription                                                  │
│ ◐ Free trial — 12 days left (ends Dec 20, 2026)               │
│                                                               │
│ Usage      Team 2 of 5 ▓▓░░░   Images 14 of 150 ▓░░░░         │
│            Storage 0.3 of 10 GB ▓░░░░                         │
│                                                               │
│ ┌─ Starter ──────┐ ┌─ Studio ───────┐ ┌─ Atelier ──────┐      │
│ │ ₱499 / month   │ │ ₱999 / month   │ │ ₱1,999 / month │      │
│ │ 1 team member  │ │ 5 team members │ │ 15 team members│      │
│ │ 30 images      │ │ 150 images     │ │ 500 images     │      │
│ │ 2 GB storage   │ │ 10 GB storage  │ │ 50 GB storage  │      │
│ │ [ Choose ]     │ │ [ Choose ]     │ │ [ Choose ]     │      │
│ └────────────────┘ └────────────────┘ └────────────────┘      │
│                                                               │
│ Payment history                          (none yet)           │
└───────────────────────────────────────────────────────────────┘
```

"Choose" opens a dialog: months (1–12), the total, the payment instructions, an optional
reference field, and "Send request". After sending, the page shows "Request sent — we
will activate your plan once payment is confirmed" with the request details.

Plan cards stack in one column on phones.

### Notices in the portal

| Status | Notice |
|---|---|
| Trial | The slim trial bar from specification 02 |
| Active, 7 days or fewer left | Slim warning bar: "Your plan ends on {date}. Renew to keep editing." |
| Past due | Persistent bar on every page: "Your subscription has ended. You can view your data but not change it. Subscribe to continue." with a button. Save buttons are disabled with a tooltip giving the same reason. |
| Suspended | A full page instead of the portal (AW-10) |

A limit refusal appears where the action was tried: "Your Starter plan allows 1 team
member. Upgrade to Studio for up to 5." with a link.

### States

| State | Behavior |
|---|---|
| Loading | Table and card skeletons; button spinners |
| Empty | Tenants: "No tenants match these filters" with "Clear filters". Requests: "No pending requests." Payments: "No payments recorded yet." Audit log: "No entries for these filters." |
| Error | Alert above the table or form with "Try again"; dialog errors stay inside the dialog with the values kept |
| Success | Toast: "Payment recorded — Maria Atelier is active until Feb 4, 2027", "Tenant suspended", "Trial extended to Jan 15, 2027" |

### Responsive behavior

The admin area is desktop-first. On tablets the sidebar collapses to icons; on phones it
becomes a menu, tables become cards showing name, status, and period end, and filters
move into a sheet. The tenant subscription page is fully usable on phones.

### Accessibility

- Everything in specification 03 §16 applies.
- Tables use proper headers; sortable columns announce their sort state.
- Status is given by icon and text. Usage bars have a text value ("2 of 5").
- Dialogs trap focus and return it on close; destructive confirmations are not the
  default focused button.
- Filter chips are buttons with a pressed state.

### Components needed

Admin layout with sidebar, data table with sorting and pagination, filter chips, search
input, select, tabs, badge, dialog, confirmation dialog with reason field, date input,
money input, usage bar, plan card, toast, alert, skeleton, empty state, notice bar.

## 17. Acceptance criteria

| ID | Criterion |
|---|---|
| AC-PLAT-001 | Given tenants in several statuses, when the Super Admin opens the list, then each appears with the fields in FR-PLAT-001 and the status counts are correct. |
| AC-PLAT-002 | Given a search text, a status filter, and a plan filter, when applied together, then only tenants matching all three are returned, paginated. |
| AC-PLAT-003 | Given a tenant with clients and orders, when the Super Admin opens its detail, then counts are shown and no client, order, measurement, or customer payment content appears in any response. |
| AC-PLAT-004 | Given a tenant token, when any `/platform` endpoint is called, then access is refused. |
| AC-PLAT-005 | Given an active tenant with signed-in members, when it is suspended with a reason, then members' next requests fail, sign-in is refused, the storefront shows "not available", an email goes to the primary owner, and an audit entry holds the reason. |
| AC-PLAT-006 | Given a suspension without a reason or with one under 10 characters, when submitted, then it is refused. |
| AC-PLAT-007 | Given an administratively suspended tenant with a future paid-until date, when reactivated, then it is *Active*; with a future trial end and no payment, *Trial*; otherwise *Past due*. |
| AC-PLAT-008 | Given a tenant in trial, when its trial is extended to a later date with a reason, then the new date is stored and shown to members, and an audit entry is recorded. |
| AC-PLAT-009 | Given a tenant in trial ending on day D, when a 3-month Studio payment is recorded, then the tenant is *Active* on Studio and paid until 3 months after D. |
| AC-PLAT-010 | Given an active tenant paid until date P in the future, when a 1-month payment is recorded, then the paid-until date is P plus 1 month. |
| AC-PLAT-011 | Given a *Past due* tenant, when a 1-month payment is recorded today, then it is *Active* and paid until 1 month from today. |
| AC-PLAT-012 | Given a recorded payment, when any attempt is made to edit or delete it, then no such operation exists; when it is voided with a reason, then it stays in the history marked void and the paid-until date is as if it had not been recorded. |
| AC-PLAT-013 | Given a void that leaves the paid-until date in the past, when it is saved, then the tenant is *Past due* immediately. |
| AC-PLAT-014 | Given a trial that ended yesterday with no payment, when the daily check runs or a member signs in, then the tenant is *Past due*. |
| AC-PLAT-015 | Given a *Past due* tenant, when a member tries to create, edit, or delete any business record, then the response is 403 with "subscription inactive" and nothing changes; when they read or export, then it works. |
| AC-PLAT-016 | Given a *Past due* tenant, when a visitor opens its storefront and sends an inquiry, then the page loads and the inquiry is stored. |
| AC-PLAT-017 | Given a tenant *Past due* for 30 days, when the daily check runs, then it is *Suspended* for non-payment; and when a payment is then recorded, then it is *Active* without a separate reactivation. |
| AC-PLAT-018 | Given a tenant suspended by the Super Admin for abuse, when a payment is recorded, then the paid-until date extends and the tenant stays *Suspended*. |
| AC-PLAT-019 | Given a period ending in 7 days, in 1 day, and today, when the daily check runs on each of those days, then exactly one matching email is sent each time and none is sent twice. |
| AC-PLAT-020 | Given a Starter tenant with 1 member, when a member is invited, then the response is 403 with "plan limit reached"; given a Studio tenant with 5 members and pending invitations counted together, then the sixth is refused. |
| AC-PLAT-021 | Given a tenant at its image or storage limit, when a file is uploaded, then it is refused and existing files are untouched. |
| AC-PLAT-022 | Given a Studio tenant with 4 members, when a Starter payment is recorded, then all 4 members keep access and no new member can be invited. |
| AC-PLAT-023 | Given a tenant in trial, when limits are checked, then the Studio limits apply. |
| AC-PLAT-024 | Given a member, when they request a plan and months, then an open request exists, the Super Admin is emailed, and the request appears in the admin queue; when they request again, then only the newer request is open. |
| AC-PLAT-025 | Given an open request, when the Super Admin records a payment for that tenant, then the request is closed. |
| AC-PLAT-026 | Given a member of tenant A, when they fetch subscription data, then only tenant A's requests and payments are returned. |
| AC-PLAT-027 | Given any Super Admin action in §6, when it completes, then an audit entry with admin, tenant, action, and time exists; and when the action fails, then neither the change nor the entry exists. |
| AC-PLAT-028 | Given the audit log, when filtered by tenant and date range, then only matching entries are returned, newest first, paginated; and no endpoint can change or delete an entry. |
| AC-PLAT-029 | Given the `GET /plans` response and the plan cards, when compared with BR-PLAT-001, then names, prices, and limits match. |
| AC-PLAT-030 | Given the tenant subscription page on a phone-width screen and with keyboard only, when used, then plans can be compared and a request sent. |
| AC-PLAT-031 | Given a request to a general tenant update endpoint that includes plan, paid-until, or status, when sent by a member, then those values do not change. |

## 18. Dependencies

- Specification 03 — platform sign-in, sessions, permission guard.
- Specification 02 — tenants, trial start, invitations (member limit), logo upload.
- Specification 14 Audit logs — the recording mechanism; this specification adds the
  reader.
- Specification 12 Storefront — publication request (FR-PLAT-010), gallery images
  (image limit), the "not available" page, and the "Powered by TahiPh" line.
- File storage (D-11) — usage figures for the storage limit.
- Email service (D-12).
- A daily scheduled job, shared with the cleanup job of specification 02 (D-24).

## 19. Out of scope

- Online subscription payment and automatic renewal through PayMongo (later; D-09).
- Editing plans, prices, or limits in the admin area; discounts and coupons; yearly
  billing; refunds; invoices and official receipts (D-23).
- Platform revenue reports and analytics beyond the payments list and its total.
- System announcements and platform configuration beyond payment instructions.
- Managing platform administrator accounts; the Platform Administrator role.
- Signing in as a tenant; viewing or editing tenant business data.
- Closing a tenant and deleting its data (D-15).
- Two-step verification for the Super Admin (recommended before launch; Q-AUTH-06).
- Exporting the audit log.

## 20. Open questions

All proposals below, including the plan prices and limits, were approved by the owner on
2026-12-05. None remain open.

| ID | Question | Proposal |
|---|---|---|
| Q-PLAT-01 | Plan prices | ₱499 / ₱999 / ₱1,999 per month are my suggestions only. The owner sets the real prices; they are one constant each and easy to change. |
| Q-PLAT-02 | Plan limits | As in BR-PLAT-001: team members, images, storage. Core records unlimited on all plans. |
| Q-PLAT-03 | Limits during the trial | Studio |
| Q-PLAT-04 | Grace period before suspension for non-payment | 30 days read-only, storefront still public |
| Q-PLAT-05 | Should the storefront stay public while *Past due*? | Yes, until suspension |
| Q-PLAT-06 | Months per payment | 1 to 12; no yearly discount for now |
| Q-PLAT-07 | Payment methods accepted | Bank transfer, GCash, Maya, cash, other |
| Q-PLAT-08 | Reminder email schedule | BR-PLAT-011 |
| Q-PLAT-09 | May the Super Admin see member names and emails of a tenant? | Yes — needed for support. No business data. |
