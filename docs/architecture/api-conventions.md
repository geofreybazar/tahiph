# API Conventions

**Status:** Draft — awaiting owner review
**Date:** 2026-12-05
**Related:** [Backend](backend-architecture.md) · [Security](security.md)

Every endpoint follows these rules. A specification lists *which* operations exist; this
document fixes *how* they look.

## 1. Basics

| Topic | Rule |
|---|---|
| Style | REST over HTTPS, JSON bodies, UTF-8 |
| Base path | `/api/v1` |
| Versioning | The path version changes only for a breaking change. Adding fields or endpoints is not breaking; clients ignore unknown response fields. |
| Paths | Lowercase, hyphenated, plural nouns: `/tenant/invitations`, `/platform/subscription-payments` |
| Field names | `camelCase` |
| Own tenant | Tenant routes never carry a tenant ID. The singular `/tenant/...` means "the signed-in member's tenant". |
| Actions | A state change that is not a plain edit is a `POST` to a verb sub-path: `/platform/tenants/{id}/suspend` |

## 2. Methods and status codes

| Method | Use | Success |
|---|---|---|
| `GET` | Read | 200 |
| `POST` | Create, or perform an action | 201 with the new resource for a create; 200 for an action; 204 when there is nothing to return |
| `PATCH` | Change some fields | 200 with the updated resource |
| `PUT` | Replace a single-valued resource (logo, a setting) | 200 |
| `DELETE` | Remove | 204 |

| Status | Meaning |
|---|---|
| 400 | Validation failed, or a one-time link is invalid |
| 401 | Not signed in, or the session has ended |
| 403 | Signed in but not allowed: missing permission, email not verified, tenant not active, subscription inactive, plan limit reached |
| 404 | Does not exist — or belongs to another tenant |
| 409 | Conflicts with current state: taken slug, outdated version, already suspended |
| 413 | Upload too large |
| 429 | Rate limited; includes `Retry-After` |
| 500 | Unexpected error; body has only a generic message and the request ID |
| 502 | An outside service (storage, mail when it must succeed) failed |

## 3. Success bodies

A single resource:

```json
{ "data": { "id": "…", "businessName": "Maria Atelier" } }
```

A list:

```json
{
  "data": [ { "id": "…" } ],
  "meta": { "page": 1, "pageSize": 25, "total": 42, "totalPages": 2 }
}
```

Always wrapped in `data`, so `meta` and future additions have a place.

## 4. Lists

| Parameter | Rule |
|---|---|
| `page` | From 1; default 1 |
| `pageSize` | Default 25; maximum 100 |
| `sort` | A field name from that endpoint's allowed list; prefix `-` for descending: `sort=-createdAt` |
| `search` | Free text, at most 100 characters; each endpoint documents what it searches |
| Filters | Named query parameters with allowed values: `status=trial&plan=studio`; date ranges as `from` and `to` |

Unknown parameters and unknown sort fields are refused with 400, not ignored.
Every list endpoint is paginated; none returns an unbounded list.

## 5. Values

| Type | Format |
|---|---|
| ID | UUID string |
| Date and time | ISO 8601 in UTC: `2026-12-05T08:30:00.000Z`. The frontend shows it in `Asia/Manila`. |
| Date without time | `YYYY-MM-DD`, meaning that day in `Asia/Manila` |
| Money | A decimal string with two places: `"999.00"`. Never a floating-point number. |
| Enumerations | Lowercase snake case strings: `past_due`, `bank_transfer` |
| Absent value | `null`; fields are not omitted |
| Phone | International format: `+639171234567` |

## 6. Errors

One shape for every error:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Some fields need your attention.",
    "details": [
      { "field": "slug", "code": "SLUG_TAKEN", "message": "This address is already taken." }
    ],
    "requestId": "…"
  }
}
```

- `code` is stable and is what the frontend branches on. `message` is plain English and
  safe to show.
- `details` is present for field errors and for errors that carry data (limit and usage,
  wait time).
- Messages never reveal internals, queries, or whether another tenant's record exists.

Codes for Milestones 1 and 2:

| Code | Status |
|---|---|
| `VALIDATION_FAILED` | 400 |
| `LINK_INVALID` | 400 |
| `UNAUTHENTICATED` | 401 |
| `INVALID_CREDENTIALS` | 401 |
| `SESSION_ENDED` | 401 |
| `FORBIDDEN` | 403 |
| `EMAIL_NOT_VERIFIED` | 403 |
| `TENANT_NOT_ACTIVE` | 403 |
| `SUBSCRIPTION_INACTIVE` | 403 |
| `PLAN_LIMIT_REACHED` | 403 |
| `NOT_FOUND` | 404 |
| `CONFLICT` | 409 |
| `SLUG_TAKEN` | 409 |
| `STALE_VERSION` | 409 |
| `FILE_TOO_LARGE` | 413 |
| `RATE_LIMITED` | 429 |
| `INTERNAL_ERROR` | 500 |
| `UPSTREAM_FAILED` | 502 |

A new code is added to this table in the pull request that introduces it.

## 7. Concurrent edits

Resources that people edit return a `version` number. An update sends the version it was
based on; if the stored version is newer, the response is 409 `STALE_VERSION` and
nothing is changed.

## 8. Authentication

- Tenant and platform routes: `Authorization: Bearer <access token>`.
- Refresh and sign-out read the refresh cookie; the frontend sends credentials only to
  those routes.
- Public routes are listed explicitly in each specification.

## 9. Uploads

`multipart/form-data` with one file field. Limits and types are stated per endpoint. The
response is the resource that owns the file, including its public address if it has one.

## 10. Documentation

`docs/api/` holds one file per module, listing each endpoint with its access rule,
request schema name, response schema name, and error codes. The schemas themselves live
in `packages/contracts` and are the source of truth; the document links to them instead
of repeating them. The file is updated in the same pull request as the endpoint.
