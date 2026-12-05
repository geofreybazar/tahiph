# Authentication and Authorization Architecture

**Status:** Draft — awaiting owner review
**Date:** 2026-12-05
**Implements:** [Specification 03](../../specs/03-authentication/spec.md)
**Related:** [Security](security.md) · [Multi-tenancy](multi-tenancy.md) ·
[Backend](backend-architecture.md)

## 1. Two realms

| | Tenant realm | Platform realm |
|---|---|---|
| Accounts | `users` | `platform_admins` |
| Sign-in | `POST /api/v1/auth/login` | `POST /api/v1/platform/auth/login` |
| Access token audience | `tenant` | `platform` |
| Signing secret | Its own | Its own |
| Refresh cookie | Its own name, limited to `/api/v1/auth` | Its own name, limited to `/api/v1/platform/auth` |

A token from one realm fails verification in the other because both the secret and the
audience differ (FR-AUTH-022).

## 2. Tokens

| | Access token | Refresh token |
|---|---|---|
| Form | Signed JWT | Random opaque value (256 bits) |
| Lifetime | 15 minutes | Session: 7 days unused, 30 days at most |
| Sent | `Authorization: Bearer` header | Cookie only |
| Kept by the browser | In memory | `HttpOnly`, `Secure`, `SameSite=Strict` cookie |
| Kept by the server | Not stored | SHA-256 hash in `sessions` |
| Contents | Account ID, tenant ID (tenant realm), audience, session ID, expiry | Nothing readable |

The access token deliberately carries **no role or permissions**. They are read on the
server on every request, so a removed member or a suspended tenant loses access on the
next request, not 15 minutes later (BR-AUTH-011, AC-ONB-024, AC-PLAT-005).

`SameSite=Strict` works here because the portal (`app.<domain>`) and the API
(`api.<domain>`) are the same site. The refresh endpoints also check the `Origin`
header against the allowed list (SR-AUTH-002).

## 3. Sign-in

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant D as Database
    B->>A: POST /auth/login (email, password)
    A->>A: Rate limit (IP and account)
    A->>D: Load user by email
    A->>A: Verify password hash (always performed, even if no user)
    A->>D: Load membership and tenant
    A->>A: Check email verified, tenant status
    A->>D: Create session (refresh hash, family, device, IP)
    A->>D: Audit entry
    A-->>B: 200 access token + account, Set-Cookie refresh
```

When the email does not exist, a dummy hash is verified so the response time does not
reveal it (SR-AUTH-004). The checks for "not verified" and "tenant not active" happen
only after the password is proven correct, so they reveal nothing to a guesser.

## 4. Refresh and rotation

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant D as Database
    B->>A: POST /auth/refresh (cookie)
    A->>D: Find session by refresh hash
    alt current token, session valid
        A->>D: Store new hash, keep old hash and rotation time
        A-->>B: 200 new access token, Set-Cookie new refresh
    else previous token, within 10 seconds of rotation
        A-->>B: 401 (no revocation) — the browser already holds the new cookie and retries
    else previous token, later than that
        A->>D: Revoke the whole session, audit "reuse detected"
        A-->>B: 401, clear cookie
    else unknown, expired, or revoked
        A-->>B: 401, clear cookie
    end
```

The 10-second window exists because two browser tabs can refresh at the same moment
(AW-3). Without it, the slower tab would look like a thief and sign the user out. On the
browser side, the portal also uses a cross-tab lock so only one tab refreshes at a time,
and retries a failed refresh once.

On each refresh the server re-checks that the account, membership, and tenant still
allow access.

## 5. Revocation

| Event | Effect |
|---|---|
| Sign out | Current session revoked |
| Sign out of all devices | All sessions of the account revoked |
| Password reset | All sessions revoked |
| Password change | All other sessions revoked |
| Member removed | All that user's sessions revoked, in the same transaction |
| Tenant suspended | All sessions of all its members revoked, in the same transaction |
| Refresh-token reuse | That session revoked |

Because access tokens are not stored, the tenant context guard also checks, on every
request, that the token's session is not revoked. This costs one indexed lookup and
makes revocation immediate instead of "within 15 minutes".

## 6. One-time links

Email verification, password reset, and invitations all work the same way:

1. Generate a random 256-bit token; store only its SHA-256 hash with a purpose and expiry.
2. Email a link to the frontend with the token in the URL fragment or query.
3. The page sends the token to the API in a request body.
4. The API marks it used in the same transaction as its effect.
5. Creating a new token of the same purpose for the same account invalidates earlier ones.

The pages that receive these links set a strict referrer policy and load no third-party
resources (SR-AUTH-007).

## 7. Passwords

- Argon2id with the parameters OWASP currently recommends, fixed in configuration so
  they can be raised later; a hash made with older parameters is upgraded at the next
  successful sign-in.
- The policy check (length, not the email, not a common password) is one function in
  `packages/contracts` plus a server-side common-password list.
- Failed sign-ins are counted per account in the rate limiter's store, not in the
  `users` table, so an attacker cannot lock a real user out permanently (BR-AUTH-009).

## 8. Authorization

```mermaid
flowchart LR
    T[Access token] --> AG[Authentication guard]
    AG --> TG[Tenant context guard<br/>membership + tenant status + session]
    TG --> PG[Permission guard<br/>role → permissions map]
    PG --> SG[Subscription guard<br/>writes blocked when Past due]
    SG --> H[Handler]
```

- A permission is a string such as `tenant.members.invite`. Every tenant route declares
  one with `@RequirePermission(...)`.
- One map in the `permissions` module lists each role's permissions. In the MVP it has
  one entry: *Owner* → all tenant permissions (D-07).
- Adding a role later means adding an entry to the map and a value to the role enum. No
  controller changes.
- `GET /auth/me` returns the account's permissions so the frontend can hide what the
  user cannot do. Hiding is for convenience; the server check is the control.
- The primary-owner rule (cannot be removed) is a business rule in the `team` service,
  not a permission.
- Platform routes require the platform audience; the MVP has one platform role, so no
  finer check yet (D-18).

## 9. Frontend session handling

- The access token and account live in a small in-memory store. Nothing is written to
  local or session storage.
- On page load the app calls refresh once to restore the session, showing a full-page
  loader meanwhile (AC-AUTH-024).
- An Axios interceptor adds the token, and on a 401 performs one shared refresh, then
  replays the waiting requests (AW-2).
- If refresh fails, the store is cleared, cached server data is dropped, and the user is
  sent to sign-in with the return address remembered (AW-1).
- The tenant portal and the platform admin area each have their own Axios instance,
  store, and refresh path.

## 10. Creating the first Super Admin

A command in the backend (`create-super-admin`) asks for name, email, and password, and
is run by the person deploying. There is no endpoint for it. Running it again with the
same email resets that admin's password and revokes their sessions, which is also the
recovery path for a forgotten Super Admin password in the MVP.
