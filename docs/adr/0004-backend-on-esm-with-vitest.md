# ADR-0004: The backend uses ES modules and is tested with Vitest

**Status:** Accepted
**Date:** 2026-12-05
**Decided by:** Owner
**Changes:** The owner brief (backend tests with Jest) and Constitution §3

## Context

The brief names Jest and Supertest for backend tests. While starting task T004 two facts
came up:

- NestJS 12's own project generator now produces an ES-module project tested with
  Vitest. Its documentation keeps Jest for projects in the older CommonJS format.
- The shared `packages/contracts` package (ADR-0003) is an ES-module package. Jest
  cannot load it directly; the tests would need a mapping to its source files, a setup
  that is known to break in confusing ways.

## Decision

The backend is an ES-module project (`"type": "module"`, `nodenext` resolution) and its
tests run on **Vitest**. **Supertest stays** for API tests.

## What stays the same

- `@nestjs/testing` and Supertest are used exactly as planned.
- The test strategy in the backend architecture and the implementation plan: real
  PostgreSQL, no mocked database, isolation helper, one test per acceptance criterion.

## Consequences

- One test tool for the backend and the frontend.
- `@tahiph/contracts` is imported like any other package, in code and in tests.
- Relative imports in backend source end in `.js`, as ES modules require.
- `ts-jest` is no longer needed, which removes one of the two reasons TypeScript is
  pinned to 6.0. The other (`typescript-eslint`) remains.
- NestJS decorators work under Vitest without an extra build plugin (confirmed by the
  tests of T004 with Vitest 5.1).
- The contracts package must be built before the backend is linted, type-checked, or
  tested. CI does this; locally `npm run build` comes first.

## Alternatives considered

| Option | Why not |
|---|---|
| CommonJS backend with Jest, as in the brief | Fragile loading of the ES-module contracts package; goes against the framework's current default |
| Make the contracts package CommonJS | The frontend and the storefront are ES-module projects; it would move the problem there |
