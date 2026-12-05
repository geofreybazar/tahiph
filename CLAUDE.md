# TahiPh — instructions for Claude

Read [docs/constitution.md](docs/constitution.md) before any work. It governs this
project; this file only points to it and states the rules that are easiest to break.

## Where things are

- Rules: `docs/constitution.md`
- Product requirements: `specs/00-product/PRD.md`
- Open decisions, assumptions, risks: `docs/decision-log.md`
- Architecture: `docs/architecture/`, decisions in `docs/adr/`
- Feature specifications: `specs/NN-feature/`

## Current phase

Feature specifications (SDD Phase 3). The constitution, PRD, and architecture proposals
were approved on 2026-12-05; feature specifications are approved one at a time. **Do not write application code, Prisma models, endpoints, or migrations
until the related specification and architecture are approved.**

## Rules that must not be broken

1. Follow the SDD order (Constitution §9). Do not skip a phase or an approval.
2. One approved task at a time; implement only its scope.
3. Never work on `main`. Branch → implement → test → commit → PR → CI → review → merge →
   delete branch (Constitution §8). Commit and push only when the owner says so.
4. Every tenant-owned operation is tenant-scoped on the server and has an isolation test.
5. Do not assume a missing business requirement. Add it to the decision log with a
   recommendation and ask.
6. Do not change the stack or add a dependency without a documented, approved reason.
7. If implementation shows a specification problem, stop and propose a specification
   change.
8. Do not report work as complete, CI as passed, or a PR as merged without checking.
9. Keep documents in step with the code in the same pull request.
