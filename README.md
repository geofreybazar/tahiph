# TahiPh

A multi-tenant SaaS platform for bespoke fashion businesses — bridal ateliers, tailors,
suit makers, designers, and dressmakers. Each business gets a management portal and a
personalized public storefront.

## Current phase

**Specification.** There is no application code yet. The project follows Spec-Driven
Development: nothing is built before its specification and architecture are approved.

The foundation documents below were approved by the owner on 2026-12-05. Open items are
tracked in the decision log. Feature specifications are written and approved one at a time.

## Documents

| Document | What it is |
|---|---|
| [docs/constitution.md](docs/constitution.md) | The governing engineering rules: principles, stack, standards, workflow, Definition of Done |
| [specs/00-product/PRD.md](specs/00-product/PRD.md) | Product requirements: vision, personas, journeys, scope, MVP, roadmap |
| [docs/decision-log.md](docs/decision-log.md) | Open decisions, assumptions, and risks, each with a recommendation |
| [docs/architecture/system-overview.md](docs/architecture/system-overview.md) | Proposed system architecture |
| [docs/architecture/multi-tenancy.md](docs/architecture/multi-tenancy.md) | Proposed tenant isolation strategy |
| [docs/adr/](docs/adr/) | Architecture Decision Records |
| [specs/01-platform-admin/spec.md](specs/01-platform-admin/spec.md) | Feature specification: platform administration and subscriptions, MVP (draft, awaiting review) |
| [specs/03-authentication/spec.md](specs/03-authentication/spec.md) | Feature specification: authentication and authorization (approved 2026-12-05) |
| [specs/02-tenant-onboarding/spec.md](specs/02-tenant-onboarding/spec.md) | Feature specification: tenant registration and onboarding (approved 2026-12-05) |

## Planned stack

Portal and platform admin: React, Vite, TypeScript, Tailwind CSS, shadcn/ui ·
Storefront: Next.js · Backend: NestJS, Prisma, PostgreSQL.
Details in the [constitution](docs/constitution.md#3-technology-stack).
