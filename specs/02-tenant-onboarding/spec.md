# Feature Specification 02 — Tenant Registration and Onboarding

**Status:** Approved by owner 2026-12-05
**Date:** 2026-12-05
**Milestone:** M2 Onboarding and platform basics
**Governed by:** [Constitution](../../docs/constitution.md) ·
[PRD](../00-product/PRD.md) · [Multi-tenancy](../../docs/architecture/multi-tenancy.md) ·
[Decision log](../../docs/decision-log.md) ·
[Specification 03 Authentication](../03-authentication/spec.md)

Values marked **(proposed)** were suggestions; the owner approved them all on 2026-12-05
(see [§20](#20-open-questions)).

---

## 1. Feature overview

A fashion business creates its own TahiPh account, verifies its email, starts a
1-month free trial, and sets up the basics: business profile, logo, brand colors, and
team. A checklist on the dashboard guides the owner until setup is complete.

## 2. Business problem

A new business must be able to start without help from TahiPh staff, and should reach a
usable, branded workspace in minutes. If setup is long or unclear, the business leaves
before seeing any value.

## 3. Goals

1. A business can register and reach its dashboard without contacting TahiPh.
2. Registration asks only for what is needed to create the account; the rest comes later.
3. Each tenant gets a unique storefront address at registration.
4. The owner always knows what setup steps remain and how long the trial lasts.
5. The owner can bring team members into the tenant.
6. Fake and abandoned registrations do not hold storefront addresses forever.

## 4. Actors and permissions

The MVP has one tenant role, *Owner*, holding every permission (D-07). Permissions are
still named, so later roles can be given a subset.

| Actor | Can |
|---|---|
| Visitor | Register a business; check whether a storefront address is free; accept an invitation |
| Tenant member (role *Owner*) | View and edit the business profile and branding (`tenant.profile.read`, `tenant.profile.update`, `tenant.branding.update`); view the team (`tenant.members.read`); invite, resend, and revoke invitations (`tenant.members.invite`); remove a member (`tenant.members.remove`); view the onboarding checklist |
| Primary owner | Everything a member can. Cannot be removed by another member. This is a flag on the tenant (the person who registered), not a second role. |
| Super Admin | Nothing in this specification. Tenant management is specification 01. |
| System | Sends emails, starts the trial, deletes unverified registrations, expires invitations |

## 5. Preconditions

- Authentication (specification 03) is in place.
- The email service is configured (D-12).
- File storage is chosen and configured (D-11) — needed for the logo only.
- The base domain is available as configuration (D-03).

## 6. Functional requirements

### Registration

| ID | Requirement |
|---|---|
| FR-ONB-001 | A visitor can register by giving: their full name, email, password, business name, business type, and storefront address (slug). |
| FR-ONB-002 | The form suggests a slug from the business name. The visitor can change it. |
| FR-ONB-003 | The form shows whether the slug is available while the visitor types. |
| FR-ONB-004 | The visitor must accept the Terms of Service and Privacy Policy. The acceptance time and document version are recorded. |
| FR-ONB-005 | A successful registration creates, in one transaction: the user account, the tenant in status *Pending verification*, and a membership linking them with role *Owner* and the primary-owner flag. It then sends the verification email (FR-AUTH-011). |
| FR-ONB-006 | If the email already has an account, the visitor sees the same "check your email" page, no tenant is created, and that email address receives a message saying an account already exists, with links to sign in and to reset the password. |
| FR-ONB-007 | Registration is rate limited and has a hidden-field spam trap. |

### Trial

| ID | Requirement |
|---|---|
| FR-ONB-008 | When the primary owner verifies their email, the tenant moves to status *Trial* and the trial end is set. |
| FR-ONB-009 | The portal shows the days left in the trial to every member. |
| FR-ONB-010 | A registration whose email is not verified in time is deleted with its tenant, which frees the slug. |

### Setup and checklist

| ID | Requirement |
|---|---|
| FR-ONB-011 | On first sign-in, the primary owner is taken through a short setup: business profile, then branding. Each step can be skipped. |
| FR-ONB-012 | The dashboard shows an onboarding checklist with the state of each item and a link to complete it. |
| FR-ONB-013 | A checklist item is marked done from the real data (for example, a logo exists), not from a separate tick box. |
| FR-ONB-014 | A member can hide the checklist. It can be shown again from Settings. It hides itself when every item is done. |
| FR-ONB-015 | Later features add their own checklist items without changing this feature's code (see §7, BR-ONB-012). |

### Business profile and branding

| ID | Requirement |
|---|---|
| FR-ONB-016 | A member can view and edit the business profile: business name, business type, short description, contact email, phone, address, and social links. |
| FR-ONB-017 | A member can upload, replace, and remove the business logo. |
| FR-ONB-018 | A member can set a primary and an accent brand color, and sees a preview. |
| FR-ONB-019 | The system warns when a chosen color would make text hard to read, and still lets the member save. |
| FR-ONB-020 | A member can see the storefront address. It can be changed until the storefront is first published **(proposed)**. |

### Team

| ID | Requirement |
|---|---|
| FR-ONB-021 | A member can invite a person by email. The system emails a single-use invitation link. |
| FR-ONB-022 | The invited person opens the link, sees the business name and who invited them, sets their name and password, and becomes a member with role *Owner*. Their email counts as verified. |
| FR-ONB-023 | A member can see the team: members, and pending invitations with their expiry. |
| FR-ONB-024 | A member can resend or revoke a pending invitation. Resending replaces the link. |
| FR-ONB-025 | A member can remove another member, but not the primary owner and not themselves. Removal ends that person's sessions at once. |
| FR-ONB-026 | The invite dialog states plainly that the invited person will have full access, including financial records. |

### Records

| ID | Requirement |
|---|---|
| FR-ONB-027 | The system records audit entries for: tenant registered, trial started, profile changed, logo changed, colors changed, slug changed, invitation sent / resent / revoked / accepted, member removed. |

## 7. Business rules

| ID | Rule |
|---|---|
| BR-ONB-001 | Slug format: 3 to 40 characters; lowercase letters, digits, and hyphens; starts and ends with a letter or digit; no two hyphens in a row. |
| BR-ONB-002 | A slug is unique across the platform and cannot be a reserved word (`app`, `api`, `www`, `admin`, `mail`, `support`, `help`, `status`, `blog`, `tahiph`, and others kept in one list). |
| BR-ONB-003 | Business names do not have to be unique. |
| BR-ONB-004 | Business type is one of: Bridal couture, Wedding gown atelier, Bespoke tailoring, Suit maker, Fashion designer, Custom clothing, Alterations and dressmaking, Other **(proposed list, from the brief's target customers)**. It does not change what the tenant can do. |
| BR-ONB-005 | The trial lasts 30 days **(proposed reading of "1 month")**, counted from the moment the primary owner's email is verified, and ends at the end of that day in `Asia/Manila`. |
| BR-ONB-006 | An unverified registration is deleted after 7 days **(proposed)**. |
| BR-ONB-007 | A tenant always has exactly one primary owner. |
| BR-ONB-008 | A user belongs to one tenant (D-05). An invitation to an email that already has an account is refused with a clear message. |
| BR-ONB-009 | Invitation links are random, single-use, stored only as hashes, and valid for 7 days **(proposed)**. |
| BR-ONB-010 | A tenant can have at most 20 pending invitations and can send at most 20 invitations per day **(proposed)**. |
| BR-ONB-011 | Logo: PNG, JPEG, or WebP; at most 2 MB; at least 200 × 200 pixels **(proposed)**. SVG is not accepted, because an SVG file can carry scripts. The file's real content is checked, not just its name. |
| BR-ONB-012 | Checklist items in this milestone: verify email, complete business profile, add logo, set brand colors, invite a team member (optional). Items added by later features: add first service (07), create a measurement template (05), publish storefront (12). |
| BR-ONB-013 | "Complete business profile" means business name, business type, contact email, phone, and city are filled. |
| BR-ONB-014 | Brand colors are stored as six-digit hex values. Defaults are the TahiPh neutral palette. They style the storefront and tenant documents; the portal itself keeps the TahiPh design. |
| BR-ONB-015 | Removing a member never deletes records that person created. Those records keep the person's name as their author. |
| BR-ONB-016 | The tenant's time zone is `Asia/Manila` and its currency is the Philippine peso (D-19 proposed). Neither is asked for. |
| BR-ONB-017 | Every profile, branding, team, and invitation operation is scoped to the signed-in member's tenant. |

## 8. User stories

| ID | Story |
|---|---|
| US-ONB-001 | As a designer, I want to register my business in one short form so that I can try TahiPh right away. |
| US-ONB-002 | As a designer, I want to choose my storefront address so that it matches my brand. |
| US-ONB-003 | As a designer, I want a checklist of setup steps so that I know what is left to do. |
| US-ONB-004 | As a designer, I want to add my logo and colors so that my storefront and documents look like my brand. |
| US-ONB-005 | As a designer, I want to invite my assistant so that we do not share one password. |
| US-ONB-006 | As a designer, I want to remove someone who left my shop so that they can no longer see my clients. |
| US-ONB-007 | As a designer, I want to see how many trial days I have left so that I am not surprised. |
| US-ONB-008 | As an invited team member, I want to join with one link so that I can start working. |

## 9. Main workflows

### W1 — Register

1. The visitor opens "Create account" from the TahiPh site or the sign-in page.
2. They fill in the form. The slug field fills itself from the business name and shows
   "available" or "taken".
3. They accept the terms and submit.
4. The "check your email" page appears, showing the address the email was sent to.
5. They open the link. The email is verified and the trial starts.
6. They sign in and the setup begins (W2).

### W2 — First-time setup

1. **Step 1, Business profile:** contact email (pre-filled with the account email),
   phone, address, short description.
2. **Step 2, Branding:** logo upload and two colors, with a live preview.
3. A closing screen shows the storefront address, the trial end date, and a button to
   the dashboard.
4. Each step has "Skip for now". Whatever was saved stays saved.

### W3 — Working through the checklist

1. The dashboard shows the checklist card with progress ("3 of 5 done").
2. The member chooses an unfinished item and lands on the page that completes it.
3. On returning, the item shows as done.

### W4 — Invite a team member

1. A member opens Settings → Team and chooses "Invite member".
2. They enter the email, read the full-access notice, and send.
3. The invitation appears in the pending list with its expiry date.
4. The invited person opens the link, sets a name and password, and lands on the
   dashboard as a member.

### W5 — Remove a member

1. A member opens the menu on a team row and chooses "Remove".
2. A confirmation dialog names the person and explains the effect.
3. On confirm, the person disappears from the list and is signed out everywhere.

## 10. Alternative workflows

| ID | Situation | Behavior |
|---|---|---|
| AW-1 | Slug taken or reserved | Inline message with up to three free suggestions; the form cannot be submitted until the slug is free |
| AW-2 | Slug becomes taken between the check and the submit | The form returns with the slug error and all other values kept |
| AW-3 | Email already registered | FR-ONB-006 |
| AW-4 | Verification email not received | "Resend email" on the check-your-email page (FR-AUTH-013) |
| AW-5 | Owner closes the browser during setup | On next sign-in they go to the dashboard; the checklist shows what remains. The setup is not forced again. |
| AW-6 | Invitation link expired or revoked | A page explains it and tells the person to ask the business for a new invitation |
| AW-7 | Invited email already has an account | The inviter sees "This person already belongs to a business on TahiPh." No email is sent. |
| AW-8 | Invited person is already signed in as someone else | The page asks them to sign out first |
| AW-9 | A second member edits the profile at the same time | The later save is refused with "This was changed by someone else. Reload to see the latest." |
| AW-10 | Logo upload fails or is refused | The previous logo stays; the message names the reason (type, size, or dimensions) |

## 11. Error scenarios

| ID | Scenario | Result |
|---|---|---|
| ER-ONB-001 | Invalid or missing registration field | 400 with a message per field |
| ER-ONB-002 | Slug taken or reserved at submit | 409 on the slug field |
| ER-ONB-003 | Too many registrations or slug checks from one address | 429 with the time to wait |
| ER-ONB-004 | Invitation token invalid, expired, used, or revoked | 400 with one message |
| ER-ONB-005 | Invitation limit reached | 429 with a plain explanation |
| ER-ONB-006 | Attempt to remove the primary owner or oneself | 403 |
| ER-ONB-007 | Logo of a wrong type, too large, or too small | 400 naming the rule |
| ER-ONB-008 | Storage service fails during upload | 502; nothing is changed; the member can retry |
| ER-ONB-009 | Email service fails when sending a verification or invitation | The record is still created; the failure is logged; "Resend" is available |
| ER-ONB-010 | Slug change after the storefront was published | 409 with an explanation |
| ER-ONB-011 | Profile saved from an outdated copy | 409 (AW-9) |
| ER-ONB-012 | Member, invitation, or tenant ID that belongs to another tenant | 404, the same as an ID that does not exist |

## 12. Validation rules

| Field | Rule |
|---|---|
| Full name | Required; 2–100 characters; trimmed |
| Email | As in specification 03 §12 |
| Password | As in BR-AUTH-003 |
| Business name | Required; 2–100 characters; trimmed |
| Business type | Required; one of BR-ONB-004 |
| Slug | BR-ONB-001, BR-ONB-002 |
| Terms accepted | Must be true |
| Short description | Optional; at most 300 characters |
| Contact email | Optional; valid email format |
| Phone | Optional; Philippine mobile or landline; stored in international format (`+63…`) |
| Address | Optional; street (at most 200), city (at most 100), province (at most 100) |
| Social links | Optional; Facebook, Instagram, TikTok, website; each a valid `https://` address, at most 200 characters |
| Brand colors | Six-digit hex (`#RRGGBB`) |
| Logo | BR-ONB-011 |
| Invitation email | Required; valid email format |

Unknown fields are rejected. A tenant identifier is never accepted from the client.

## 13. Data requirements

Described as information to keep, not as a schema. The schema is designed in Phase 4.

| Record | Holds |
|---|---|
| Tenant | Business name, business type, slug, status, primary owner, trial end, short description, contact email, phone, address, social links, logo file reference, primary and accent colors, checklist-hidden flag, slug-locked flag, created and updated times |
| Membership | As in specification 03 — user, tenant, role; plus joined time and who invited them |
| Invitation | Tenant, invited email, token hash, invited by, created time, expiry, accepted time, revoked time |
| Terms acceptance | User, document version, accepted time |
| File | Tenant, purpose (logo), public flag, storage reference, type, size, uploaded by |
| Audit entry | As in specification 03 |

Uniqueness: slug across the platform; one pending invitation per email per tenant.

Retention **(proposed)**: accepted, expired, and revoked invitations are deleted after
30 days. A replaced logo file is deleted from storage.

## 14. API requirements

All under `/api/v1`. Names may be adjusted in `docs/architecture/api-conventions.md`
(Phase 4); the set of operations is the requirement.

| Operation | Method and path | Access |
|---|---|---|
| Register a business | `POST /registration` | Public |
| Check slug availability | `GET /registration/slug-availability?slug=` | Public, rate limited |
| View an invitation (business name, inviter, email) | `GET /invitations/{token}` | Public, with token |
| Accept an invitation | `POST /invitations/{token}/accept` | Public, with token |
| Get own tenant (profile, branding, status, trial end) | `GET /tenant` | `tenant.profile.read` |
| Update business profile | `PATCH /tenant/profile` | `tenant.profile.update` |
| Update brand colors | `PATCH /tenant/branding` | `tenant.branding.update` |
| Upload or replace logo | `PUT /tenant/logo` | `tenant.branding.update` |
| Remove logo | `DELETE /tenant/logo` | `tenant.branding.update` |
| Change slug | `PATCH /tenant/slug` | `tenant.profile.update` |
| Get onboarding checklist | `GET /tenant/onboarding` | Signed in |
| Hide or show checklist | `PATCH /tenant/onboarding` | Signed in |
| List members and pending invitations | `GET /tenant/members` | `tenant.members.read` |
| Invite | `POST /tenant/invitations` | `tenant.members.invite` |
| Resend invitation | `POST /tenant/invitations/{id}/resend` | `tenant.members.invite` |
| Revoke invitation | `DELETE /tenant/invitations/{id}` | `tenant.members.invite` |
| Remove member | `DELETE /tenant/members/{id}` | `tenant.members.remove` |

Tenant paths carry no tenant ID. The tenant always comes from the signed-in member.

## 15. Security requirements

| ID | Requirement |
|---|---|
| SR-ONB-001 | The tenant is taken from the member's membership on every request (BR-ONB-017). No endpoint accepts a tenant ID. |
| SR-ONB-002 | Registration does not reveal whether an email is already registered (FR-ONB-006). |
| SR-ONB-003 | The slug-availability check is rate limited per IP address. It may reveal that a slug is taken, because storefront addresses are public. |
| SR-ONB-004 | Invitation tokens are stored hashed, are single-use, and never appear in logs. |
| SR-ONB-005 | Viewing an invitation shows only the business name, the inviter's name, and the invited email. |
| SR-ONB-006 | Uploaded files are checked by real content type, size, and image dimensions; they are stored under a generated name, never the uploaded name; image metadata is stripped. |
| SR-ONB-007 | Text fields are stored as plain text and escaped when shown. Social links accept only `https://` addresses. |
| SR-ONB-008 | Requests accept only the listed fields. Status, trial end, primary owner, and role cannot be set by any endpoint in this specification. |
| SR-ONB-009 | Removing a member revokes that person's sessions in the same operation. |
| SR-ONB-010 | Registration and invitation creation each run in one transaction, so a failure leaves no half-created tenant. |

## 16. UI/UX

### Pages

| Page | Primary user | Purpose | Primary action |
|---|---|---|---|
| Create account | Visitor | Register a business | "Create account" |
| Check your email | Visitor | Confirm the email was sent | "Resend email" |
| Setup — Business profile | Primary owner | First profile details | "Continue" |
| Setup — Branding | Primary owner | Logo and colors | "Continue" |
| Setup — Done | Primary owner | Confirm address and trial | "Go to dashboard" |
| Dashboard checklist (a card, not a page) | Member | Show remaining setup | The next unfinished item |
| Settings → Business profile | Member | Edit profile | "Save changes" |
| Settings → Branding | Member | Edit logo and colors | "Save changes" |
| Settings → Team | Member | See and manage the team | "Invite member" |
| Accept invitation | Invited person | Join a business | "Join {business name}" |

### Create account

Uses the authentication layout from specification 03 (centered card), slightly wider
(about 480 px), in two groups: "About you" and "About your business".

```
┌────────────────────────────────────────┐
│                 TahiPh                 │
│        Create your business account    │
│        Free for 30 days. No card.      │
│                                        │
│  ABOUT YOU                             │
│  Full name      [____________________] │
│  Email          [____________________] │
│  Password       [______________] (eye) │
│                 At least 10 characters │
│                                        │
│  ABOUT YOUR BUSINESS                   │
│  Business name  [____________________] │
│  Business type  [ Select…           ▾] │
│  Storefront address                    │
│  [ maria-atelier      ].tahiph.ph      │
│   ✓ Available                          │
│                                        │
│  [ ] I agree to the Terms of Service   │
│      and Privacy Policy                │
│                                        │
│  [          Create account           ] │
│                                        │
│  Already have an account? Sign in      │
└────────────────────────────────────────┘
```

- The slug follows the business name until the visitor edits the slug field; after that
  it is left alone.
- Availability is checked shortly after typing stops, and shows one of: checking,
  available (icon and text), taken (with suggestions), or invalid (with the rule).
- On a failed submit every value is kept except the password.

### Setup

A full-page flow without the portal sidebar: a step indicator ("Step 1 of 2"), the
form, "Skip for now" as a text link, and "Continue" as the primary button. The branding
step shows the logo drop area and color pickers on the left and a small storefront
header preview on the right; on phones the preview moves below.

### Dashboard checklist

```
┌──────────────────────────────────────────────────┐
│ Finish setting up            3 of 5 done   [Hide]│
│ ▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░                             │
│                                                  │
│ ✓ Verify your email                              │
│ ✓ Complete your business profile                 │
│ ✓ Add your logo                                  │
│ ○ Set your brand colors                        › │
│ ○ Invite a team member (optional)              › │
└──────────────────────────────────────────────────┘
```

Done items show a check icon and "done" text for screen readers, not color alone.

### Trial notice

A slim bar at the top of the portal: "Free trial — 23 days left". In the last 7 days it
uses the warning style and adds what will happen when the trial ends. It never covers
content and is not dismissible in the last 7 days.

### Settings → Team

A table with name, email, joined date, and a row menu; the primary owner carries a
"Primary owner" badge and has no remove action. Pending invitations are listed below
with email, sent date, expiry, and "Resend" / "Revoke". On phones each row becomes a
card. Empty state for a team of one: "It's just you so far. Invite a team member so you
don't have to share a password." with the invite button.

"Invite member" opens a dialog: email field, the full-access notice (FR-ONB-026) in an
info box, "Cancel" and "Send invitation".

"Remove" opens a confirmation dialog: "Remove {name}? They will be signed out and will
no longer be able to access {business name}. Records they created are kept." The
confirm button uses the destructive style.

### Settings → Business profile and Branding

Standard settings forms in the portal layout. "Save changes" is disabled until
something changes. Leaving with unsaved changes asks for confirmation. Removing the logo
asks for confirmation.

### States

| State | Behavior |
|---|---|
| Loading | Skeletons for settings forms, the team table, and the checklist card; button spinners during saves |
| Empty | Team of one (above); no logo — a drop area with the accepted types and size |
| Error | Field messages under fields; one alert above the form for server errors; upload errors beside the drop area; values kept |
| Success | Toast: "Profile saved", "Invitation sent to {email}", "{name} removed" |
| Upload in progress | Progress indicator in the drop area; "Save" disabled until it finishes |

### Responsive behavior

- Registration, setup, and invitation pages: single column, full width with side padding
  on phones.
- Settings forms: two columns on desktop, one on tablet and phone.
- Team table becomes cards on phones.
- The checklist card spans the full dashboard width on phones.

### Accessibility

- Everything in specification 03 §16 applies.
- Slug availability is announced to screen readers when it changes.
- Color pickers also accept a typed hex value; the contrast warning is text with an icon.
- The logo drop area works with the keyboard and has a normal "Choose file" button.
- Dialogs trap focus, close with Escape, and return focus to the control that opened them.
- The step indicator is exposed as "Step 1 of 2".

### Components needed

From the design system: button, text input, select, checkbox, form field wrapper, alert,
toast, dialog, confirmation dialog, card, badge, table, dropdown menu, skeleton, progress
bar, file upload / drop area, color input, step indicator, authentication layout,
settings layout.

## 17. Acceptance criteria

| ID | Criterion |
|---|---|
| AC-ONB-001 | Given valid registration details and a free slug, when the form is submitted, then a user, a tenant in *Pending verification*, and an *Owner* membership flagged as primary owner exist, and a verification email is sent. |
| AC-ONB-002 | Given a failure at any point of registration, when it happens, then no user, tenant, or membership remains. |
| AC-ONB-003 | Given an email that already has an account, when registration is submitted, then the response is the same as for a new email, no tenant is created, and the "account already exists" email is sent. |
| AC-ONB-004 | Given a slug that is taken, reserved, or breaks the format, when it is checked or submitted, then it is refused with the reason. |
| AC-ONB-005 | Given two registrations submitted at the same moment with the same slug, when both are processed, then exactly one succeeds. |
| AC-ONB-006 | Given terms not accepted, when the form is submitted, then registration is refused. Given acceptance, then the time and document version are stored. |
| AC-ONB-007 | Given a pending registration, when the primary owner verifies their email, then the tenant status is *Trial* and the trial end is the end of the 30th day after that, in `Asia/Manila`. |
| AC-ONB-008 | Given a registration unverified for more than 7 days, when cleanup runs, then the user and tenant are gone and the slug can be registered again. |
| AC-ONB-009 | Given a tenant in trial, when any member opens the portal, then the days left are shown and match the trial end. |
| AC-ONB-010 | Given a first sign-in by the primary owner, when they sign in, then the setup opens; given they skip or finish it, then it does not open again. |
| AC-ONB-011 | Given a tenant with a complete profile and a logo but default colors, when the checklist is fetched, then profile and logo are done and colors is not. |
| AC-ONB-012 | Given the checklist was hidden, when the dashboard loads, then the card is absent; and when it is turned on again in Settings, then it returns. |
| AC-ONB-013 | Given a member, when they save valid profile changes, then the changes are stored and an audit entry is recorded. |
| AC-ONB-014 | Given a file that is not PNG, JPEG, or WebP by content, or is over 2 MB, or is under 200 × 200 pixels, when it is uploaded as a logo, then it is refused and the previous logo remains. |
| AC-ONB-015 | Given a file with an image extension but other content, when it is uploaded, then it is refused. |
| AC-ONB-016 | Given a valid logo, when it replaces an earlier one, then the new one is shown and the old file no longer exists in storage. |
| AC-ONB-017 | Given a color with poor contrast against white or black text, when it is chosen, then a warning appears and saving is still possible. |
| AC-ONB-018 | Given an unpublished storefront, when the slug is changed to a free valid one, then the new slug is stored and the old one becomes available. Given a published storefront, then the change is refused. |
| AC-ONB-019 | Given a member, when they invite a new email, then a pending invitation exists, an email with a link is sent, and no token is stored in readable form. |
| AC-ONB-020 | Given an invited email that already has an account, when the invitation is submitted, then it is refused and no email is sent. |
| AC-ONB-021 | Given a valid invitation link, when the person sets a name and a valid password, then they are a member with role *Owner*, their email is verified, the link no longer works, and they are signed in. |
| AC-ONB-022 | Given an invitation that is expired, revoked, already used, or replaced by a resend, when its link is opened, then it is refused. |
| AC-ONB-023 | Given 20 pending invitations, when another is sent, then it is refused. |
| AC-ONB-024 | Given a signed-in member on two devices, when another member removes them, then both devices lose access on their next request and sign-in fails. |
| AC-ONB-025 | Given any member, when they try to remove the primary owner or themselves, then the response is 403. |
| AC-ONB-026 | Given a member of tenant A, when they call any tenant endpoint with identifiers of tenant B's member or invitation, then the response is 404 and nothing in tenant B changes. |
| AC-ONB-027 | Given a member of tenant A, when they fetch `/tenant` or `/tenant/members`, then only tenant A's data is returned, whatever tenant value is sent in a header, parameter, or body. |
| AC-ONB-028 | Given a request that tries to set status, trial end, primary owner, or role, when it is sent to any endpoint here, then it is refused or the field is ignored and the value is unchanged. |
| AC-ONB-029 | Given each event in FR-ONB-027, when it happens, then an audit entry exists for the right tenant. |
| AC-ONB-030 | Given a phone-width screen and keyboard-only use, when registration, setup, team, and invitation pages are used, then every action is reachable and no page scrolls sideways. |
| AC-ONB-031 | Given the profile was changed by another member after it was loaded, when an older copy is saved, then the response is 409 and the newer data is not overwritten. |

## 18. Dependencies

- Specification 03 Authentication — accounts, sessions, email verification, permission
  guard.
- Specification 14 Audit logs — this feature writes entries.
- Email service (D-12).
- File storage (D-11) — must be decided before the logo task.
- Base domain configuration (D-03).
- Terms of Service and Privacy Policy text (owner to supply; see Q-ONB-09).
- A scheduled job for cleanup (FR-ONB-010). This is the first scheduled work in the
  product; whether it uses BullMQ or a simple scheduler is decided in the implementation
  plan (D-24).
- Design system base (M1).
- A library for reading image type and dimensions and stripping metadata needs approval
  when implementation is planned.

## 19. Out of scope

- Platform approval, suspension, and other tenant management (specification 01).
- What happens when the trial ends, plan selection, and payment (see Q-ONB-03; a
  subscription specification follows).
- The storefront itself and its publication (specification 12). This feature only
  reserves the address and stores the branding.
- First services (specification 07) and measurement templates (specification 05); their
  checklist items arrive with them.
- Roles other than *Owner*; choosing a role when inviting.
- Transferring primary ownership; closing or deleting a tenant by its owner.
- A member leaving a tenant by themselves.
- Belonging to more than one tenant.
- Changing a member's email or name by another member.
- Custom domains.
- Importing clients or other data.

## 20. Open questions

All proposals below were approved by the owner on 2026-12-05. For Q-ONB-03 the owner
asked for three plans, defined by TahiPh; plans and the end of the trial are specified in
[specification 01](../01-platform-admin/spec.md).

| ID | Question | Proposal |
|---|---|---|
| Q-ONB-01 | With one role, an invited team member sees everything, including finances. Keep team invitations in the MVP? | Yes, with the clear notice (FR-ONB-026). Without invitations, shops share one password, which is worse and leaves no record of who did what. |
| Q-ONB-02 | Length and start of the trial | 30 days from email verification (BR-ONB-005) |
| Q-ONB-03 | What happens when the trial ends? The brief lists "subscription selection" in onboarding, but plans are hardcoded and billing is by hand for now (D-09). | Out of this specification. Proposal for the subscription specification: the portal becomes read-only with a notice on how to subscribe; the Super Admin activates the tenant after payment; nothing is deleted. Plan names, prices, and limits are still needed from the owner. |
| Q-ONB-04 | May a storefront go public without platform approval? (D-06, not yet confirmed) | Approval required; handled in specifications 01 and 12 |
| Q-ONB-05 | May the slug be changed? | Yes, until the storefront is first published; after that only through TahiPh support |
| Q-ONB-06 | Business type list | BR-ONB-004 |
| Q-ONB-07 | Delete unverified registrations after how long? | 7 days |
| Q-ONB-08 | Invitation lifetime and limits | 7 days; 20 pending; 20 per day |
| Q-ONB-09 | Terms of Service and Privacy Policy text | The owner supplies it before launch. Development uses placeholder pages with a version number. |
| Q-ONB-10 | Is a phone number required at registration? | No — optional, in the profile |
| Q-ONB-11 | Spam protection | Rate limit and hidden-field trap now; add a CAPTCHA only if abuse appears |
