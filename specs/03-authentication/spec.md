# Feature Specification 03 — Authentication and Authorization

**Status:** Approved by owner 2026-12-05
**Date:** 2026-12-05
**Milestone:** M1 Foundation
**Governed by:** [Constitution](../../docs/constitution.md) ·
[PRD](../00-product/PRD.md) · [Multi-tenancy](../../docs/architecture/multi-tenancy.md) ·
[Decision log](../../docs/decision-log.md)

Values marked **(proposed)** were suggestions; the owner approved them all on 2026-12-05
(see [§20](#20-open-questions)).

---

## 1. Feature overview

Accounts, sign-in, sessions, password recovery, email verification, and the permission
check that every protected endpoint uses. It covers two separate kinds of account:
tenant users (the portal) and platform administrators (the platform admin area).

## 2. Business problem

Tenants store client contact details, body measurements, and financial records. Only
the right people in the right tenant may reach them, and the platform's own
administration must be separated from tenant accounts.

## 3. Goals

1. A tenant user can sign in, stay signed in safely, and sign out.
2. A user can recover a forgotten password without help from TahiPh staff.
3. An email address is proven to belong to the user before the account is used.
4. Every protected endpoint checks who the user is, which tenant they act in, and
   whether they hold the permission the endpoint needs.
5. Roles can be added later without changing endpoints (D-07).
6. Stolen or replayed tokens are detected and cut off.

## 4. Actors and permissions

| Actor | Can |
|---|---|
| Visitor (not signed in) | Sign in, request a password reset, reset a password with a valid link, verify an email with a valid link, request a new verification email |
| Tenant user — role *Owner* (the only tenant role in the MVP, D-07) | Everything a visitor can, plus: use the portal for their own tenant, view their own account, change their password, sign out, sign out of all devices |
| Super Admin (the only platform role in the MVP, D-18 proposed) | Sign in to the platform admin area, change their password, sign out |
| System | Sends emails, expires tokens, records audit entries |

Creating a tenant user happens in tenant registration and staff invitation
(specification 02). Managing tenants happens in platform administration
(specification 01).

## 5. Preconditions

- The email service is configured (D-12).
- At least one Super Admin account exists, created by a deployment command (FR-AUTH-021).
- For tenant sign-in: the user exists, has a membership in a tenant, and the tenant
  exists.

## 6. Functional requirements

### Sign-in and sessions

| ID | Requirement |
|---|---|
| FR-AUTH-001 | A tenant user can sign in with email and password. |
| FR-AUTH-002 | On successful sign-in the system issues a short-lived access token and a long-lived refresh token. |
| FR-AUTH-003 | The refresh token is delivered only as a `Secure`, `HttpOnly`, `SameSite` cookie limited to the authentication endpoints. It is never readable by page scripts and never returned in a response body. |
| FR-AUTH-004 | The client can exchange a valid refresh token for a new access token. Each exchange replaces the refresh token with a new one (rotation); the old one stops working. |
| FR-AUTH-005 | If a refresh token that was already replaced is presented again, the system revokes every token of that session and records a security audit entry. |
| FR-AUTH-006 | A user can sign out. Sign-out revokes the current session's refresh token and clears the cookie. |
| FR-AUTH-007 | A user can sign out of all devices. This revokes all of that user's sessions. |
| FR-AUTH-008 | A signed-in user can fetch their own account: name, email, tenant, role, and permissions. |
| FR-AUTH-009 | A user whose email is not verified cannot sign in. The response says so and offers to resend the verification email. |
| FR-AUTH-010 | A user of a suspended or closed tenant cannot sign in or refresh; the response explains that the business account is not active. |

### Email verification

| ID | Requirement |
|---|---|
| FR-AUTH-011 | When an account is created, the system emails a single-use verification link. |
| FR-AUTH-012 | Opening a valid link marks the email as verified. |
| FR-AUTH-013 | A visitor can request a new verification email. Earlier links stop working. |

### Passwords

| ID | Requirement |
|---|---|
| FR-AUTH-014 | A visitor can request a password reset by email. The response is the same whether or not the email is registered. |
| FR-AUTH-015 | If the email is registered, the system emails a single-use reset link. |
| FR-AUTH-016 | A visitor with a valid reset link can set a new password. This revokes all of that user's sessions. |
| FR-AUTH-017 | A signed-in user can change their password by giving the current one. This revokes all their other sessions. |
| FR-AUTH-018 | The system emails the user when their password was changed or reset. |

### Authorization

| ID | Requirement |
|---|---|
| FR-AUTH-019 | Every protected endpoint declares the permission it needs. A request is allowed only if the user's role in the resolved tenant includes that permission. |
| FR-AUTH-020 | Roles map to permissions in one place. The MVP has one tenant role, *Owner*, holding every tenant permission. |
| FR-AUTH-021 | Platform administrators are a separate kind of account with a separate sign-in endpoint and a separate token audience. There is no public registration for them; the first Super Admin is created by a deployment command. |
| FR-AUTH-022 | A tenant token is rejected on platform endpoints, and a platform token is rejected on tenant endpoints. |

### Protection and records

| ID | Requirement |
|---|---|
| FR-AUTH-023 | Sign-in, refresh, password-reset, and verification endpoints are rate limited. |
| FR-AUTH-024 | Repeated failed sign-ins for one account are slowed down temporarily. |
| FR-AUTH-025 | The system records audit entries for: successful sign-in, failed sign-in, sign-out, refresh-token reuse, password reset requested, password changed or reset, email verified. |

## 7. Business rules

| ID | Rule |
|---|---|
| BR-AUTH-001 | Email addresses are unique across all accounts of the same kind and are compared without regard to letter case. |
| BR-AUTH-002 | Passwords are stored only as salted hashes using Argon2id **(proposed)**. |
| BR-AUTH-003 | Password policy **(proposed)**: 10 to 128 characters; no forced mix of character types; rejected if it equals the user's email or is on a list of very common passwords. |
| BR-AUTH-004 | Access token lifetime **(proposed)**: 15 minutes. |
| BR-AUTH-005 | Session lifetime **(proposed)**: a session ends after 7 days without use, and after 30 days in all cases. |
| BR-AUTH-006 | Refresh tokens, verification tokens, and reset tokens are random, single-use, and stored only as hashes. |
| BR-AUTH-007 | Verification links are valid for 24 hours **(proposed)**. Reset links are valid for 1 hour **(proposed)**. |
| BR-AUTH-008 | Sign-in failure messages never reveal whether the email exists or which part was wrong. |
| BR-AUTH-009 | Failed sign-ins **(proposed)**: after 5 failures within 15 minutes for one account, further attempts are refused for 15 minutes. The account itself is not locked permanently. |
| BR-AUTH-010 | The access token carries the user ID, the tenant ID, and the account kind. The tenant ID in the token is still checked against the user's membership and the tenant's status on each request (see [Multi-tenancy §2](../../docs/architecture/multi-tenancy.md)). |
| BR-AUTH-011 | The role and permissions are read on the server for every request. They are never accepted from the client. |
| BR-AUTH-012 | A user belongs to a tenant through a membership that stores the role. The MVP interface supports one tenant per user (D-05 proposed). |
| BR-AUTH-013 | Audit entries never contain passwords or tokens. |

## 8. User stories

| ID | Story |
|---|---|
| US-AUTH-001 | As a business owner, I want to sign in with my email and password so that I can manage my business. |
| US-AUTH-002 | As a business owner, I want to stay signed in on my own device so that I do not type my password many times a day. |
| US-AUTH-003 | As a business owner, I want to reset a forgotten password by email so that I am not locked out. |
| US-AUTH-004 | As a business owner, I want to sign out of all devices so that a lost phone cannot be used to reach my clients' data. |
| US-AUTH-005 | As a business owner, I want to be told when my password changes so that I notice misuse. |
| US-AUTH-006 | As a Super Admin, I want a separate sign-in so that platform access is never granted through a tenant account. |
| US-AUTH-007 | As TahiPh, I want every endpoint to check a permission so that roles can be added later without rework. |

## 9. Main workflows

### W1 — Sign in

1. The user opens the sign-in page and enters email and password.
2. The system checks the rate limit, the credentials, that the email is verified, and
   that the tenant is in a status that allows access.
3. The system creates a session, sets the refresh cookie, and returns an access token
   and the user's account.
4. The portal opens on the dashboard, or on the page the user first asked for.

### W2 — Staying signed in

1. When the access token expires, or the page is reloaded, the portal asks for a refresh.
2. The system checks the refresh token, replaces it, and returns a new access token.
3. The user notices nothing.

### W3 — Forgotten password

1. The user chooses "Forgot password" and enters their email.
2. The page shows the same confirmation whatever the email.
3. The user opens the link in the email and sets a new password.
4. All sessions are revoked. The user is taken to sign-in with a success message.

### W4 — Email verification

1. After account creation, the user sees a "check your email" page.
2. The user opens the link. The page confirms verification and leads to sign-in.

### W5 — Sign out

1. The user chooses "Sign out" in the account menu.
2. The session is revoked and the cookie cleared. The sign-in page opens.

## 10. Alternative workflows

| ID | Situation | Behavior |
|---|---|---|
| AW-1 | Refresh fails (expired, revoked, missing) | The portal clears its state and shows sign-in with "Your session has ended. Please sign in again." The page the user was on is remembered for after sign-in. |
| AW-2 | Several requests fail at once because the access token expired | The portal performs one refresh and then retries those requests. |
| AW-3 | The portal is open in two browser tabs | Both tabs keep working after a refresh in one of them; signing out in one signs out the other on its next request. |
| AW-4 | Unverified user tries to sign in | Message with a "Resend verification email" action. |
| AW-5 | Signed-in user opens the sign-in page | Redirected to the dashboard. |
| AW-6 | User changes password while signed in on two devices | The current device stays signed in; the other is signed out. |

## 11. Error scenarios

| ID | Scenario | Result |
|---|---|---|
| ER-AUTH-001 | Wrong email or password | 401 with one generic message |
| ER-AUTH-002 | Email not verified | 403 with a specific code so the page can offer resend |
| ER-AUTH-003 | Tenant suspended or closed | 403 with a specific code and a plain explanation |
| ER-AUTH-004 | Too many attempts | 429 with the time to wait |
| ER-AUTH-005 | Reset or verification link expired, used, or invalid | 400 with one message and an action to request a new link |
| ER-AUTH-006 | Missing or invalid access token | 401 |
| ER-AUTH-007 | Valid token but missing permission | 403 |
| ER-AUTH-008 | Refresh-token reuse detected | 401; whole session revoked; audit entry |
| ER-AUTH-009 | Email service fails while sending | The request still succeeds for the user where safe (reset request); the failure is logged; the user can request the email again |

## 12. Validation rules

| Field | Rule |
|---|---|
| Email | Required; valid email format; at most 254 characters; trimmed; stored in lower case |
| Password (sign-in) | Required; at most 128 characters; no other check, so old passwords keep working if the policy changes |
| New password | BR-AUTH-003 |
| Confirm password | Must equal the new password (checked in the form) |
| Current password (change) | Required; must be correct |
| Token (reset, verify) | Required; opaque string; at most 512 characters |

Unknown fields in a request are rejected.

## 13. Data requirements

Described as information to keep, not as a schema. The schema is designed in Phase 4.

| Record | Holds |
|---|---|
| User account | Name, email, password hash, email-verified time, created and updated times |
| Membership | Which user, which tenant, which role |
| Session | Which account, hash of the current refresh token, created time, last-used time, expiry, revoked time, device description and IP address at creation |
| One-time token | Purpose (verify email or reset password), which account, token hash, expiry, used time |
| Platform administrator account | Name, email, password hash; kept separate from tenant user accounts |
| Audit entry | Event, account, tenant if any, time, IP address, result |

Retention **(proposed)**: expired or revoked sessions and used or expired one-time
tokens are deleted after 30 days.

## 14. API requirements

All under `/api/v1`. Response and error formats follow `docs/architecture/api-conventions.md`
(Phase 4). Names may be adjusted there; the set of operations is the requirement.

| Operation | Method and path | Access |
|---|---|---|
| Sign in (tenant) | `POST /auth/login` | Public |
| Refresh | `POST /auth/refresh` | Refresh cookie |
| Sign out | `POST /auth/logout` | Signed in |
| Sign out of all devices | `POST /auth/logout-all` | Signed in |
| Current account | `GET /auth/me` | Signed in |
| Verify email | `POST /auth/verify-email` | Public, with token |
| Resend verification | `POST /auth/resend-verification` | Public |
| Request password reset | `POST /auth/forgot-password` | Public |
| Reset password | `POST /auth/reset-password` | Public, with token |
| Change password | `POST /auth/change-password` | Signed in |
| Sign in (platform) | `POST /platform/auth/login` | Public |
| Refresh, sign out, current account, change password (platform) | `POST /platform/auth/refresh`, `/logout`, `/change-password`; `GET /platform/auth/me` | Platform |

## 15. Security requirements

| ID | Requirement |
|---|---|
| SR-AUTH-001 | The access token is kept in browser memory only — not in local storage, session storage, or a readable cookie. |
| SR-AUTH-002 | Because the refresh cookie is sent automatically, the refresh and sign-out endpoints are protected against cross-site request forgery (cookie `SameSite` setting plus an origin check). |
| SR-AUTH-003 | CORS allows only the known frontend origins and allows credentials only for them. |
| SR-AUTH-004 | Password comparison and token lookup do not leak timing differences between "no such account" and "wrong password". |
| SR-AUTH-005 | Signing keys and secrets come from environment configuration; tenant and platform tokens use different keys or audiences. |
| SR-AUTH-006 | Tokens and passwords never appear in logs, audit entries, error messages, or URLs, except the one-time token inside the emailed link. |
| SR-AUTH-007 | Reset and verification pages do not load third-party scripts and do not send the token to other sites through the referrer. |
| SR-AUTH-008 | All authentication endpoints are served over HTTPS only in staging and production. |
| SR-AUTH-009 | Rate limits apply per IP address and per account. |

## 16. UI/UX

### Pages

| Page | Purpose | Primary action |
|---|---|---|
| Sign in | Enter the portal | "Sign in" |
| Forgot password | Ask for a reset link | "Send reset link" |
| Check your email | Confirm that an email was sent (reset or verification) | "Resend email" (available after 60 seconds) |
| Reset password | Set a new password | "Save new password" |
| Email verified / link problem | Show the result of a link | "Go to sign in" or "Send a new link" |
| Change password (inside account settings) | Change the password while signed in | "Change password" |
| Platform sign in | Enter the platform admin area | "Sign in" |

### Layout

A centered single-column card on a quiet background, with the TahiPh mark above it.
The same layout serves every page in this list except Change password, which sits in
the portal's settings layout. Maximum card width about 400 px; full width with side
padding on phones. No sidebar or navigation before sign-in.

```
┌──────────────────────────────────┐
│             TahiPh               │
│                                  │
│   Sign in to your account        │
│                                  │
│   Email                          │
│   [____________________________] │
│   Password            Forgot?    │
│   [______________________] (eye) │
│                                  │
│   [          Sign in           ] │
│                                  │
│   New to TahiPh? Create account  │
└──────────────────────────────────┘
```

### Interaction

- Enter submits the form. The first field is focused when the page opens.
- While a request runs, the button shows a spinner, is disabled, and the fields stay
  filled.
- On an error, the email stays filled, the password is cleared, and focus moves to the
  error message.
- Field errors appear under the field after it loses focus or on submit. Server errors
  appear in one alert above the form.
- A show/hide control on every password field.
- The new-password field shows the rule (at least 10 characters) before the user types,
  and whether it is met while they type.
- Success feedback: after a reset, the sign-in page shows "Password changed. Please sign
  in." After change password, a toast confirms it.
- When the session ends (AW-1), the user returns to the page they were on after signing
  in again.
- Protected routes show a full-page loading state while the session is being restored
  on reload, never a flash of the sign-in page.

### States

| State | Behavior |
|---|---|
| Loading | Button spinner; full-page loader during session restore |
| Empty | Not applicable (forms) |
| Error | Alert above the form with a plain message and, where useful, an action (resend, request new link, wait time) |
| Success | Redirect with a confirmation message, or a toast |
| Offline / server unreachable | "We could not reach TahiPh. Check your connection and try again." Values are kept. |

### Accessibility

- Every field has a visible label tied to it; errors are tied to their field and
  announced to screen readers.
- The alert region is announced when it appears.
- Full keyboard operation with a visible focus ring; logical tab order.
- Correct `autocomplete` values (`email`, `current-password`, `new-password`) so
  password managers work.
- Text and controls meet the contrast target; errors use an icon and text, not color
  alone.
- Touch targets are at least 44 px high on phones.

### Components needed

Button, text input, password input with show/hide, form field wrapper (label, hint,
error), alert, toast, full-page loader, authentication layout. All are shared design
system components (Constitution §10.3).

## 17. Acceptance criteria

| ID | Criterion |
|---|---|
| AC-AUTH-001 | Given a verified user of an active tenant, when they submit the correct email and password, then they receive an access token, a refresh cookie is set with `HttpOnly` and `Secure`, and the response contains no refresh token. |
| AC-AUTH-002 | Given any email, when the password is wrong or the email does not exist, then the response is 401 with the same message in both cases. |
| AC-AUTH-003 | Given an unverified user, when they sign in with correct credentials, then the response is 403 with the "email not verified" code and no tokens are issued. |
| AC-AUTH-004 | Given a user of a suspended tenant, when they sign in or refresh, then the response is 403 with the "tenant not active" code and no tokens are issued. |
| AC-AUTH-005 | Given a valid refresh cookie, when refresh is called, then a new access token and a new refresh cookie are issued and the previous refresh token no longer works. |
| AC-AUTH-006 | Given a refresh token that was already replaced, when it is presented, then the response is 401, every token of that session stops working, and an audit entry is recorded. |
| AC-AUTH-007 | Given a signed-in user, when they sign out, then the refresh cookie is cleared and the old refresh token is rejected. |
| AC-AUTH-008 | Given a user signed in on two devices, when they sign out of all devices, then refresh fails on both. |
| AC-AUTH-009 | Given a registered and an unregistered email, when a reset is requested for each, then both responses are identical and only the registered one receives an email. |
| AC-AUTH-010 | Given a valid reset link, when a valid new password is submitted, then the password changes, the link cannot be used again, all sessions of the user are revoked, and a notification email is sent. |
| AC-AUTH-011 | Given a reset or verification link that is expired, used, or altered, when it is submitted, then the response is 400 and nothing changes. |
| AC-AUTH-012 | Given a new account, when its verification link is opened within 24 hours, then the email is marked verified and sign-in succeeds. |
| AC-AUTH-013 | Given a new verification email was requested, when the earlier link is opened, then it is rejected. |
| AC-AUTH-014 | Given a new password shorter than 10 characters, equal to the email, or on the common-password list, when it is submitted, then it is rejected with a message that names the rule. |
| AC-AUTH-015 | Given 5 failed sign-ins for one account within 15 minutes, when a sixth is attempted, then the response is 429 with a wait time, even with the correct password. |
| AC-AUTH-016 | Given a signed-in user, when they change their password with the correct current password, then their other sessions are revoked and the current one keeps working. |
| AC-AUTH-017 | Given a request without a valid access token, when it calls a protected endpoint, then the response is 401. |
| AC-AUTH-018 | Given a signed-in user whose role lacks an endpoint's permission (tested with a test-only role), when they call it, then the response is 403. |
| AC-AUTH-019 | Given a tenant access token, when it calls a platform endpoint, then the response is 401 or 403; and the reverse for a platform token on a tenant endpoint. |
| AC-AUTH-020 | Given a user of tenant A, when they send a request that names tenant B in any header, parameter, or body field, then the request still runs as tenant A or is rejected; it never returns tenant B's data. |
| AC-AUTH-021 | Given any authentication event in FR-AUTH-025, when it happens, then an audit entry exists with no password or token in it. |
| AC-AUTH-022 | Given the stored data, when the database is inspected, then no plaintext password, refresh token, reset token, or verification token is found. |
| AC-AUTH-023 | Given the sign-in page, when it is used with the keyboard only and with a screen reader, then every field, error, and action is reachable and announced. |
| AC-AUTH-024 | Given a signed-in user, when they reload the portal, then they stay signed in without seeing the sign-in page. |
| AC-AUTH-025 | Given a phone-width screen, when any page in §16 is opened, then the form fits without horizontal scrolling and all controls are usable. |

## 18. Dependencies

- Email service (D-12) — needed for verification and reset.
- Tenant and membership records — shared with specification 02 (tenant registration and
  onboarding), which creates accounts and uses FR-AUTH-011.
- Audit log recording (specification 14) — this feature only writes entries.
- Tenant-context resolution ([Multi-tenancy §2](../../docs/architecture/multi-tenancy.md)).
- Design system base (M1).
- Libraries that need approval when implementation is planned: a password-hashing
  library for Argon2id, and a rate-limiting module.

## 19. Out of scope

- Tenant registration and staff invitation (specification 02).
- Roles other than *Owner*; custom roles; a role management screen.
- Two-step verification (see Q-AUTH-06).
- Sign-in with Google, Facebook, or other providers.
- A screen that lists and revokes individual devices.
- Switching between tenants.
- Customer accounts (D-10).
- "Sign in as tenant" for Super Admins.
- Changing the account email.

## 20. Open questions

All proposals below were approved by the owner on 2026-12-05. None remain open.

| ID | Question | Proposal |
|---|---|---|
| Q-AUTH-01 | Password policy | 10–128 characters, no forced character mix, block common passwords (BR-AUTH-003) |
| Q-AUTH-02 | How long a user stays signed in | Ends after 7 days unused, 30 days at most (BR-AUTH-005) |
| Q-AUTH-03 | Link lifetimes | Verification 24 hours; reset 1 hour (BR-AUTH-007) |
| Q-AUTH-04 | Failed sign-in handling | 5 failures in 15 minutes → 15-minute wait (BR-AUTH-009) |
| Q-AUTH-05 | Password hashing algorithm | Argon2id (BR-AUTH-002) |
| Q-AUTH-06 | Two-step verification | Not in the MVP for tenant users. Recommended for the Super Admin before production launch, as a separate small specification |
| Q-AUTH-07 | One tenant per user in the interface, with a membership record underneath (D-05) | Yes |
| Q-AUTH-08 | Super Admin as the only platform role (D-18) | Yes |
| Q-AUTH-09 | Should a user be told by email about a sign-in from a new device? | Not in the MVP |
