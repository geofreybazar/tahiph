# Frontend Architecture

**Status:** Draft — awaiting owner review
**Date:** 2026-12-05
**Scope:** The Vite app (`frontend/`: tenant portal and platform admin) for Milestones 1
and 2, and the design system shared with the storefront. The storefront app
(`storefront/`, Next.js, [ADR-0001](../adr/0001-storefront-on-nextjs.md)) gets its own
section when Milestone 4 is specified.
**Related:** [Constitution §10](../constitution.md) · [Authentication §9](authentication.md) ·
[API conventions](api-conventions.md)

## 1. One app, three areas

| Area | Paths | Layout | Who |
|---|---|---|---|
| Public account pages | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/invitations/:token` | Centered card | Visitors |
| Tenant portal | `/app/...` | Sidebar + top bar + notice bar | Tenant members |
| Platform admin | `/platform/...` (own sign-in at `/platform/login`) | Admin sidebar, marked "TahiPh Admin" | Super Admin |

The platform area is a separately loaded bundle with its own session store and Axios
instance. A tenant user never downloads admin code, and the server refuses admin calls
regardless.

## 2. Folder structure

```
frontend/src/
  app/
    router/          route table, route guards, lazy loading
    providers/       query client, theme, toasts
    layouts/         AuthLayout, PortalLayout, SetupLayout, PlatformLayout
  components/
    ui/              shadcn/ui components, restyled with TahiPh tokens
    shared/          TahiPh components built from ui/: DataTable, FormField, EmptyState,
                     ConfirmDialog, PageHeader, NoticeBar, FileDropzone, UsageBar…
  features/
    authentication/
    registration/
    onboarding/
    settings/        business profile, branding, team, subscription
    dashboard/
    platform/        tenants, subscription requests, payments, audit log, settings
  lib/               axios instances, query client, date and money formatting, cn()
  stores/            session stores (tenant, platform)
  styles/            tokens.css, global styles
```

Each feature folder holds its own `pages/`, `components/`, `hooks/`, and `api/`.
A feature imports from `components/`, `lib/`, `stores/`, and `packages/contracts` —
never from another feature. Something two features need moves to `components/shared`
or `lib`.

Folders are created when their first file is.

## 3. Data flow

```mermaid
flowchart LR
    P[Page] --> H[Feature hook<br/>useQuery / useMutation]
    H --> A[Feature api module]
    A --> X[Axios instance<br/>token + refresh]
    X --> API[(API)]
    P --> F[Form<br/>React Hook Form + Zod schema]
    F --> H
    C[packages/contracts] -. schemas and types .-> A
    C -. schemas .-> F
```

| Kind of state | Where it lives |
|---|---|
| Server data | TanStack Query only. Never copied into a store. |
| Session (access token, account, permissions) | A small Zustand store, in memory |
| Form state | React Hook Form |
| URL state (filters, page, sort, tabs) | The URL query string, so a view can be linked and survives reload |
| Local UI state (dialog open) | Component state |

Rules:

- Components never call Axios. Pages use feature hooks; hooks call the feature's `api`
  module; the `api` module is the only place that knows paths.
- Query keys are built by one small factory per feature, so invalidation after a
  mutation is exact.
- Mutations invalidate the queries they affect. Optimistic updates are used only where
  the delay would be felt and failure is easy to undo.
- All cached server data is cleared on sign-out and when the session ends.
- The response wrapper (`data`, `meta`) and the error shape are unwrapped once, in `lib`.

## 4. Forms

- Every form uses React Hook Form with the Zod schema from `packages/contracts` — the
  same schema the API validates with.
- `FormField` (label, hint, error, required mark) wraps every input; no form builds its
  own label and error markup.
- Field errors from the server (`details[].field`) are placed on the matching fields;
  other errors show in one alert above the form.
- Submit buttons show progress and are disabled while sending. Values are kept on error.
- A form with unsaved changes asks before leaving.

## 5. Routing and guards

- React Router with lazily loaded route groups per area and per feature.
- `RequireSession` restores the session on load (full-page loader), then renders or
  redirects to sign-in with the return address.
- `RequirePermission` hides routes the account lacks permission for. With one role this
  always passes for members; it is in place for later roles.
- First sign-in of a primary owner redirects to the setup flow once (AC-ONB-010).
- A suspended tenant sees the suspension page instead of the portal.
- Each route group has an error boundary with a "Try again" action, and a not-found page.

## 6. Portal-wide behavior

| Concern | Handling |
|---|---|
| Trial, ending-soon, and past-due notices | One `NoticeBar` in `PortalLayout`, driven by the subscription query |
| Read-only mode (*Past due*) | A `useCanWrite()` hook disables save and create controls with an explanatory tooltip; the Axios layer also turns a `SUBSCRIPTION_INACTIVE` response into one consistent message |
| Plan limits | A `PLAN_LIMIT_REACHED` response is shown where the action was tried, with the upgrade link |
| Permissions | `can('tenant.members.invite')` from the session store |
| Dates and money | One formatter each: dates in `Asia/Manila`, money as `₱1,999.00` |
| Toasts | One toast system for success and non-field errors |
| Offline or unreachable API | One message; forms keep their values |

## 7. Design system

Defined once and shared by both frontend apps through a `tokens.css` file kept in
`packages/` when the storefront is created; until then it lives in `frontend/src/styles`.

### Tokens

CSS variables, wired into the Tailwind theme so classes such as `bg-surface` and
`text-muted` exist. Components use tokens only; raw color values are not allowed in
feature code (checked by lint).

| Group | Tokens |
|---|---|
| Color — surfaces | `background`, `surface`, `surface-raised`, `border`, `overlay` |
| Color — text | `foreground`, `muted`, `subtle`, `inverse` |
| Color — brand | `primary`, `primary-foreground`, `accent`, `accent-foreground` |
| Color — status | `success`, `warning`, `danger`, `info`, each with a foreground and a soft background |
| Typography | A serif display face for headings and a sans-serif face for interface text; sizes from `xs` to `4xl` on one scale; weights regular, medium, semibold |
| Spacing | The Tailwind 4-pixel scale; page gutters and section gaps as named tokens |
| Radius | `sm`, `md`, `lg`, `full` |
| Shadow | `sm` (cards), `md` (menus), `lg` (dialogs) |
| Breakpoints | `sm` 640, `md` 768, `lg` 1024, `xl` 1280 |
| Control sizes | `sm` 32 px, `md` 40 px, `lg` 44 px high; 44 px minimum on touch screens |
| Motion | Two durations and one easing; respects reduced-motion settings |
| Focus | One visible focus ring used everywhere |

Light theme first. Token names are theme-neutral so a dark theme can be added without
touching components; it is not built in the MVP.

The actual values — palette, typefaces, and the look of the core components — are
proposed in the first design task of Milestone 1 as a visual sheet for owner approval,
before any page is built (Constitution §10.7).

### Tenant branding

A tenant's two brand colors style the **storefront** and tenant documents only. They are
applied as scoped CSS variables on the storefront. The portal always uses the TahiPh
theme, so its contrast and consistency never depend on a tenant's color choice.

### Components

`components/ui` holds shadcn/ui components adjusted to the tokens. `components/shared`
holds TahiPh compositions. A new shared component is added when a second use appears;
the lists in the specifications' "Components needed" sections are the starting set.

Icons come from Lucide only, at two sizes (16 and 20 px), always with a text label or an
accessible name.

## 8. Accessibility

Target: WCAG 2.1 level AA (D-26).

- shadcn/ui (built on accessible primitives) for dialogs, menus, selects, and tabs.
- Every input has a label; errors are linked to inputs and announced.
- Keyboard access to everything; focus is managed on route change and in dialogs.
- Status is never color alone.
- An automated accessibility check runs in component tests for shared components and
  pages; a manual keyboard and screen-reader pass is part of each UI task's checklist.

## 9. Responsive approach

Mobile-first styles with the breakpoints above.

| Element | Small screens | Large screens |
|---|---|---|
| Portal navigation | Top bar with a menu drawer | Fixed sidebar |
| Data tables | Cards with the key fields | Full table |
| Filters | In a sheet | Inline above the table |
| Settings forms | One column | Two columns |
| Dialogs | Full-screen sheets | Centered dialogs |

## 10. Testing

| Kind | Tool | What |
|---|---|---|
| Component and page | Vitest + React Testing Library | Shared components; each page's loading, empty, error, and success states; form validation and server-error placement |
| Hooks and utilities | Vitest | Formatters, session refresh logic, query key factories |
| Types and lint | `tsc --noEmit`, ESLint | Every pull request |
| Manual | Checklist in the task | Responsive widths, keyboard, screen reader, console free of errors |

Tests replace the feature `api` module, not Axios internals, so they describe behavior.
End-to-end browser tests are proposed in the implementation plan for the two main
journeys (register → verify → set up; sign in → invite → remove) once those pages exist.

## 11. Dependencies to approve

From the brief: React, Vite, TypeScript, Tailwind CSS, shadcn/ui, React Router, Axios,
TanStack Query, Zustand, React Hook Form, Zod, Lucide, Vitest, React Testing Library.
The plan will also ask approval for: the React Hook Form–Zod resolver, an accessibility
test helper, and a date library for time-zone formatting if the built-in `Intl` API
proves insufficient. Exact versions are confirmed against current documentation in the
implementation plan.
