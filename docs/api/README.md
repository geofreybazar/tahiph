# API Reference

One file per module, updated in the same pull request as the endpoint
([API conventions §10](../architecture/api-conventions.md)). Request and response shapes
live in `packages/contracts` and are the source of truth.

Base path: `/api/v1`. Every response carries an `x-request-id` header; errors repeat it
in the body.

## Health

| Method and path | Access | Success | Errors |
|---|---|---|---|
| `GET /health` | Public | 200 `{ "data": { "status": "ok" } }` | — |

For the hosting provider's health check. The database state is added in T005.
