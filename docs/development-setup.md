# Development Setup

How to get TahiPh running on your own machine. Updated by every task that changes a step.

## 1. What you need

| Tool | Version | Check |
|---|---|---|
| Node.js | 24 (see `.nvmrc`) | `node -v` |
| npm | Comes with Node.js | `npm -v` |
| Docker with Compose | Any current version | `docker compose version` |
| Git | Any current version | `git --version` |

## 2. First-time setup

```bash
git clone https://github.com/geofreybazar/tahiph.git
cd tahiph
npm ci                                  # install exactly what the lockfile says
cp backend/.env.example backend/.env    # local settings; never committed
docker compose up -d                    # start PostgreSQL and the mail catcher
```

Check that the services are up:

```bash
docker compose ps          # postgres shows "healthy"
```

| Service | Address | Notes |
|---|---|---|
| PostgreSQL | `localhost:5440`, database `tahiph_dev`, user `postgres`, password `postgres` | Local-only credentials |
| Mail catcher (Mailpit) | http://localhost:8030 | Every email the API sends appears here; nothing leaves your machine |
| Mail catcher SMTP | `localhost:1030` | Used by the API |

The ports are deliberately not the usual ones (5432, 1025, 8025) so they do not clash
with other projects. To change one, create a `.env` file in the repository root:

```bash
POSTGRES_PORT=5441
SMTP_PORT=1031
MAILPIT_UI_PORT=8031
```

and use the same numbers in `backend/.env`.

## 3. Everyday commands

Run from the repository root.

| Command | What it does |
|---|---|
| `npm run format:check` | Checks formatting (`npm run format` fixes it) |
| `npm run lint` | Lints all code |
| `npm run build` | Builds every workspace. Run it before `lint`, `typecheck`, and `test`: the backend uses the built `packages/contracts`. |
| `npm run typecheck` | Type-checks every workspace |
| `npm test` | Runs every workspace's tests |
| `npm run start:dev -w @tahiph/backend` | Starts the API on http://localhost:3000 and restarts it on changes. Check: http://localhost:3000/api/v1/health |
| `docker compose up -d` | Starts the local services |
| `docker compose stop` | Stops them and keeps the data |

CI runs the same checks on every pull request (`.github/workflows/ci.yml`). Run them
before you push.

## 4. Resetting the local database

```bash
docker compose down -v     # deletes the local database and its data
docker compose up -d
```

This is for your own machine only. Staging and production databases are never reset
(Constitution §5.4).

## 5. Workspaces

| Folder | What | Since |
|---|---|---|
| `packages/contracts` | Zod schemas and types shared by all apps | T001 |
| `backend` | NestJS API (ES modules, tested with Vitest and Supertest) | T004 |
| `frontend` | Vite app: tenant portal and platform admin | T017 |

## 6. Working on a task

See [Constitution §8](constitution.md) and the
[implementation plan §3](../specs/implementation-plan.md): branch from `main`, implement
one task, run the checks, open a pull request, wait for CI, merge after review.
