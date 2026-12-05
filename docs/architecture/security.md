# Security Architecture

**Status:** Draft — awaiting owner review
**Date:** 2026-12-05
**Related:** [Constitution §6](../constitution.md) · [Authentication](authentication.md) ·
[Multi-tenancy](multi-tenancy.md) · [Backend](backend-architecture.md)

## 1. What is protected

| Asset | Why it matters |
|---|---|
| Client contact details, body measurements, reference photos | Personal data of the tenants' customers |
| Orders, quotations, customer payments | Each tenant's business and financial records |
| Accounts and sessions | The keys to all of the above |
| Subscription records and audit logs | TahiPh's own records; evidence in a dispute |
| Storefront addresses and content | A tenant's public face; a target for impersonation |

## 2. Threats and controls

| Threat | Control | Where |
|---|---|---|
| A tenant user reads or changes another tenant's data | Tenant from membership only; scoped data access; Row-Level Security; ID + tenant lookups; isolation test per endpoint | [Multi-tenancy §3](multi-tenancy.md), ADR-0002 |
| Guessing record IDs (IDOR) | UUID keys; not-yours returns 404 | Database §1, API conventions |
| Sending extra fields to change protected values (mass assignment) | Strict request schemas; server sets tenant, owner, status, role, plan, dates | Backend §6 |
| Password guessing and credential stuffing | Rate limits per IP and per account; Argon2id; common-password block; generic errors | Authentication §7 |
| Finding out which emails are registered | Identical responses and timing for sign-in, registration, reset | Specifications 02, 03 |
| Stolen refresh token | Rotation; reuse detection; `HttpOnly` cookie; revocation on password change | Authentication §4–5 |
| Script injection stealing a session (XSS) | React escaping; no raw HTML from users; access token in memory only; Content Security Policy; refresh token unreachable by scripts | §4 |
| Cross-site request forgery | `SameSite=Strict` cookie limited to auth paths; `Origin` check; all other calls need the bearer header | Authentication §2 |
| Privilege escalation to platform admin | Separate accounts, secrets, audience, routes, and guards | Authentication §1 |
| Malicious file upload | Content-based type check; size and dimension limits; no SVG; generated names; metadata stripped; stored outside the app servers | §6 |
| Private file exposed by a guessed address | Private files served only through short-lived signed links after an authorization check | §6 |
| Spam and fake registrations | Rate limits; hidden-field trap; unverified cleanup; storefront approval | Specification 02 |
| Abuse through a storefront under the TahiPh name | Approval before publication; suspension | Specification 01 |
| Tampering with audit records | Append-only by database grants; no update or delete endpoint | Database §6 |
| Leaked secrets | Environment variables only; `.env` ignored by git; secret scanning in CI; separate secrets per environment | §7 |
| Vulnerable dependencies | Lockfile; dependency audit in CI; few dependencies, each justified | Constitution §5.1 |
| Forged payment webhook (later) | Signature verification; stored events; matching, not direct balance edits | System overview §7 |
| Data loss | Daily backups; tested restore | Database §9 |
| Insider access by platform staff | Metadata only; no sign-in-as-tenant; every admin action logged with reason | Specification 01 |

## 3. Transport and origins

- HTTPS only in staging and production, with HSTS.
- CORS allow-list from configuration: the portal origin and, for public endpoints, the
  storefront origins (`*.<base domain>`, matched by a strict pattern, not a substring).
  Credentials are allowed only for the portal origin.
- The API is never served from the same origin as tenant-controlled content.

## 4. Browser protections

API responses and both frontends set:

| Header | Value |
|---|---|
| `Strict-Transport-Security` | Long max-age, include subdomains |
| `Content-Security-Policy` | Scripts and styles from self only; images from self and the file storage host; connections to the API only; no inline scripts; `frame-ancestors 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin`; `no-referrer` on pages that receive one-time links |
| `Permissions-Policy` | Camera, microphone, geolocation off |

Rules for frontend code: no `dangerouslySetInnerHTML` with user content; user-supplied
links are rendered only when they start with `https://`; tenant brand colors are
validated as hex before being used in styles.

## 5. Rate limits

Starting values, set in configuration and tuned from real use:

| Route | Limit |
|---|---|
| Sign-in | 10 per minute per IP; 5 failures per 15 minutes per account |
| Refresh | 30 per minute per IP |
| Registration | 5 per hour per IP |
| Slug availability | 30 per minute per IP |
| Forgot password, resend verification | 3 per hour per email; 10 per hour per IP |
| Invitation accept, link verification | 10 per minute per IP |
| Public storefront forms (later) | Set in specification 12 |
| All other authenticated routes | 300 per minute per account |

A refused request gets status 429 with a `Retry-After` header. Limits are kept in
memory per API instance at first; they move to Redis when Redis is introduced or when
the API runs on more than one instance, whichever comes first. The API reads the client
IP from the proxy header only when configured with the number of trusted proxies.

## 6. Files

1. The API checks permission, plan limits, declared size, and type before accepting.
2. The file's real type is read from its content. Images are decoded, checked for
   dimensions, and re-encoded without metadata (which removes location data from photos).
3. The file is stored under a generated key inside a per-tenant prefix.
4. A `files` row records tenant, purpose, public flag, size, and uploader.
5. Public files (logo, gallery) are served from the storage provider's delivery address.
6. Private files (client documents, measurement photos — later features) are never
   public; the API issues a signed link valid for a few minutes after checking tenant
   and permission.
7. Deleting a record that owns a file deletes the file and updates the usage counters.

## 7. Secrets and environments

- Secrets exist only in the hosting provider's environment settings and in each
  developer's untracked `.env`.
- Local, staging, and production each have their own database, secrets, storage space,
  and mail settings. Production data is never copied to another environment.
- Token secrets are at least 256 bits and can be rotated: verification accepts the
  current and the previous secret during a rotation.
- CI has no production secrets.

## 8. Logging and audit

| | Application logs | Audit log |
|---|---|---|
| Purpose | Operate and debug | Answer "who did what, when" |
| Stored | Hosting provider's log system | `audit_logs` table |
| Contains | Request ID, route, status, duration, account and tenant IDs, error details | Event, actor, tenant, target, reason, result, IP, time |
| Never contains | Passwords, tokens, cookies, authentication request bodies, file contents | Passwords, tokens |
| Who reads | Developers | Super Admin (all); tenants see their own later (specification 14) |

## 9. Privacy

TahiPh processes personal data of tenants' customers on the tenants' behalf. Under the
Data Privacy Act of 2012 the working assumptions are that the tenant decides why the
data is collected and TahiPh processes it for them. These need confirmation from a
qualified source before launch (D-15):

- A privacy notice and consent on every public form that collects personal data.
- Collect only what a feature needs.
- A way to export and to erase one client's data, built with client management.
- A procedure for telling affected tenants about a data breach.
- Terms of Service and a Privacy Policy supplied by the owner (Q-ONB-09).

## 10. Before the MVP launch

The launch gate in the roadmap includes: a review of every endpoint against this
document; a run of the full isolation test set; a dependency audit; a restore test;
two-step verification for the Super Admin (Q-AUTH-06); and a check of headers, CORS, and
cookies on the deployed staging site.
