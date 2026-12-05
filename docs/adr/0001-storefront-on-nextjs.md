# ADR-0001: The public storefront is built with Next.js

**Status:** Accepted
**Date:** 2026-12-05
**Decided by:** Owner
**Decision-log entries:** D-01, D-02

## Context

The owner brief sets the frontend stack to React + Vite. A Vite app is rendered in the
browser: the server sends an almost empty page. For the public storefront this means
search engines index pages less reliably, and links shared on Facebook or Messenger show
no title, description, or photo. A storefront exists to be found and shared, so this
weakens its main purpose.

## Decision

The public tenant storefront is a separate application built with **Next.js**, rendered
on the server.

The tenant portal and the platform administration area stay on **React + Vite**, as in
the brief. They sit behind a login, so server rendering gives them nothing.

## What stays the same

- TypeScript strict mode, Tailwind CSS, shadcn/ui, Lucide Icons, and Zod in both apps.
- One design system: the same design tokens (CSS variables) in both apps.
- All business rules, validation, and tenant isolation stay in the NestJS API.

## Rules for the storefront app

- It has **no database access** and no secrets that reach tenant data. It reads only
  the API's public endpoints and submits public forms to them.
- The tenant is resolved on the server from the request's hostname
  (`{slug}.<base domain>`); the base domain is configuration, not code.
- It contains no business logic beyond presentation.
- React Router, Axios, and TanStack Query from the brief's frontend list apply to the
  Vite app. The storefront uses Next.js routing and server-side data fetching, with API
  calls kept in service modules as the constitution requires.

## Alternatives considered

| Option | Why not |
|---|---|
| Client-rendered Vite storefront | Weak search results; no link previews |
| Server rendering inside Vite with React Router's framework mode | Keeps one toolchain, but is a less common setup with fewer hosting options and examples |
| Vite storefront plus a server route that only injects preview tags | Fixes link previews but not search indexing |
| Next.js for all three experiences | Changes the whole frontend stack for no gain behind a login |

## Consequences

- Two frontend toolchains to maintain. Components can drift apart; the shared design
  tokens and a review check in UI tasks limit this (risk R-11).
- shadcn/ui is installed in each app. A shared component package is not created until
  real duplication justifies it.
- The storefront needs a host that runs Next.js and supports a wildcard subdomain with
  TLS (D-13).
- The exact Next.js version, rendering and caching settings, and hostname-based routing
  are specified in the storefront architecture, checked against current Next.js
  documentation at that time.
