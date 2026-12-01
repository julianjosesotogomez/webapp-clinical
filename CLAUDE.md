# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`webapp-clinical` is the **doctor-facing, desktop-first webapp** of the MediCoreAI platform. Authenticated
doctors use it to **review leads** captured by the public intake app, **validate the plan** the
recommendation agent suggested for each lead (approve / reject / edit), and **activate a lead as a
patient** — capturing the clinical history that opens their medical record.

It is the sibling of `frontend-clinical/webappmobile-clinical` (the public, mobile-first intake form) —
**same stack, same feature-sliced architecture** — but with two deliberate differences:

- **Desktop-first.** This is a clinician's console, not a phone form. Design and verify at desktop widths
  first. (The mobile app is the opposite.)
- **One backend only: the .NET API.** This app talks exclusively to `backend-clinical/MediCoreAI.Clinical`
  (`api/v1/auth`, `api/v1/leads`). It **never** calls the Python intake service (`leads-clinical-ai`) and
  **never** touches the database directly. (The mobile app is the mirror image: it talks only to Python.)

### Place in the `health-app` monorepo

| Path | Service | Role |
|---|---|---|
| `frontend-clinical/webapp-clinical` | **This app** — Next.js 16 | Doctor console: review leads + validate plans |
| `frontend-clinical/webappmobile-clinical` | Next.js 16 | Public, mobile-first intake form → creates leads |
| `backend-clinical/MediCoreAI.Clinical` | .NET 10 API (Clean Architecture) | **The only backend this app calls** — auth + leads |
| `backend-clinical/leads-clinical-ai` | FastAPI + agent | Owns the `intake` schema, runs the agent — this app never calls it |
| `database/` | PostgreSQL 16 schema + docs | Source of truth for the data model |

## Commands

```bash
npm run dev      # Dev server — http://localhost:3000
npm run build    # Production build
npm run start    # Serve the production build
npm run lint     # ESLint (flat config)
npm test         # Vitest (node environment, `src/**/*.test.ts`)
```

- Requires **Node.js 20.9+** (Next.js 16).
- **Vitest**, same setup as the mobile app: `environment: "node"`, `include: ["src/**/*.test.ts"]`,
  alias `@` → `src`. There is no jsdom and no component renderer — the pattern is to keep decision
  logic out of components, in a plain module, and test that (see `shared/lib/api-client.test.ts` and
  `modules/patients/schemas/`). If a test needs the DOM, add jsdom deliberately and document it here.

## Stack notes (non-obvious)

- **Next.js 16 App Router + React 19**, TypeScript `strict`. Code lives under `src/`; import alias `@/*` → `src/*`.
- **React Compiler is ON** (`reactCompiler: true` in `next.config.ts`). Do **not** hand-add
  `useMemo`/`useCallback` — the compiler memoizes automatically. Keep components pure.
- **Tailwind CSS v4** via PostCSS (`@tailwindcss/postcss`), `@import "tailwindcss"` in
  `src/app/globals.css`. There is **no `tailwind.config.js`** — theme tokens live in the `@theme inline`
  block. The brand palette (navy / steel / sky, light + dark, clinical semantic colors) comes from the
  MediCoreAI design system and is shared with the mobile app.
- **shadcn/ui on Base UI** (not Radix). Add primitives with `npx shadcn@latest add <name> --primitive=base-ui`;
  they land in `src/shared/components/ui/` — don't hand-edit them. See the `nextjs-shadcn-baseui` skill for
  the shadcn conventions (Base UI engine, forms with react-hook-form + zod), but note that its **mobile-first**
  and **intake/Python** rules are for the mobile app and do **not** apply here.

## Design system

Both frontends share one brand system so the product feels coherent across the public intake app and this
console. The rules:

- **Token-first.** Colors, radii and fonts live as CSS variables in `src/app/globals.css`
  (`@theme inline` / `:root` / `.dark`) — the navy/steel/sky brand palette, clinical semantics, and fluid
  type/space tokens (`--text-fluid-*`, `--spacing-section`). **Never hardcode hex colors or ad-hoc radii**
  in components; reference the tokens (`bg-primary`, `text-muted-foreground`, `rounded-xl`). This file is
  kept in sync with the mobile app's `globals.css`.
- **`/styleguide` is the living catalog** (`src/app/styleguide/`). It renders the real components (not
  screenshots) with a light/dark toggle, and is **dev-only** — `notFound()` in production, `noindex`.
  When you add or restyle a component, **mirror it in the styleguide**: if it isn't there, it isn't done.
  The doc-only scaffolding (`Section`, `Specimen`, `Swatch`) lives in `styleguide/_components/`, never in
  `src/shared`.
- **Global footer.** `SiteFooter` (`src/shared/components/site-footer.tsx`) is mounted once in the root
  `layout.tsx` with a sticky-footer layout: body is `min-h-svh flex flex-col`, and page roots use `flex-1`
  (never `min-h-screen`, which would push the footer past the fold). Credit text is in `src/shared/brand.ts`
  (`developerCredit` — a placeholder to fill in).
- **Login brand panel.** `/login` is the only public surface, so it carries the brand hero: a split-screen
  where a background video (`HeroMedia` + `public/media/hero.mp4`) sits behind the login card. The panel is
  `hidden md:flex` — phones see only the form; tablet and desktop see the split. `HeroMedia` respects
  `prefers-reduced-motion` (video hidden, optional poster shown) and keeps overlaid text AA-legible with a
  navy scrim.
- **Extract repeated/stateful JSX** into components rather than leaving markup inline, and reuse shadcn
  primitives before writing new ones.
- **Cross-feature vocabulary lives in `src/shared/`**, not in whichever module needed it first:
  `clinical.ts` (the `Gender` enum and its labels, shared because `intake.submissions` reuses
  `clinical.patient_gender`) and `format.ts` (the `es-CO` date formatters and `ageFromBirthDate`).
  A `yyyy-mm-dd` value is a calendar date — `format.ts` anchors it to local midnight so a birth
  date does not shift a day in UTC-5.
- **A module never imports another module's types.** `patients` takes a `LeadPrefill` it owns; the
  lead detail page maps its own data onto it.

## Data contract (read before wiring any request)

This app consumes **one** API surface: the .NET `MediCoreAI.Clinical` service. Reference the endpoint
contracts in `../../backend-clinical/MediCoreAI.Clinical/CLAUDE.md` and the controllers/DTOs there.

- `api/v1/auth` — `POST /login`, `POST /google`, `POST /refresh`, `POST /logout`, `GET /current-user`.
  Access token comes in the response body (short-lived, ~20 min); the refresh token is an
  httpOnly/Secure/SameSite=Strict cookie the browser manages — never read or set it from JS.
- **Google Sign-In**: the login page renders Google's official button (Google Identity Services, loaded
  via `next/script`) in `modules/auth/components/google-sign-in-button.tsx`; on credential it POSTs the
  ID token to `POST /api/v1/auth/google` (`auth-client.googleLogin` → `AuthProvider.loginWithGoogle`).
  Requires `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (same OAuth Web client id as the API's `Google:ClientId`); when
  unset, the button is hidden and password login still works. The authorized JavaScript origin must be
  registered in Google Cloud Console for the button to render.
- `api/v1/leads` — `GET /` (paginated + filters), `GET /stats` (global dashboard counters, which
  ignore the list filters), `GET /{id}` (detail), `PATCH /{id}/review` (doctor's decision; `409` if
  already reviewed, `400` if `edited` without a `finalPlanId`).
- **Patients** — `POST /api/v1/leads/{id}/activate` promotes the lead into `clinical.patients` and
  opens its medical record (`201` with the new patient; `409` if the lead was already converted).
  `GET /api/v1/patients` lists them, newest first, **not paginated**; `GET /api/v1/patients/{id}`
  returns the patient with its medical record and the id of the lead it came from (`404` if
  unknown). `PATCH /api/v1/patients/{id}/medical-record` replaces the five free-text history
  fields (`404` if the patient is unknown). `POST /api/v1/patients/{id}/medical-record/facts`
  (`{ner}`, up to 120 s) has clinical-ml analyse the record and returns the proposed facts (`503`
  with the reason in `detail` when clinical-ml is unavailable); `GET …/facts` returns the latest
  analysis; `PATCH …/facts/{factId}/review` stores the doctor's decision (`409` if already reviewed).
- `api/v1/medical-plans` — `GET /` (active plans catalog, used by the "edit plan" selector).
- All of the above require the `Doctor` role (`[Authorize(Roles = "Doctor")]`).
- Enums serialize as **snake_case strings** over the wire (`"new"`, `"weight_control"`, `"approved"`),
  property names as **camelCase**.

Rules that follow directly from the architecture:

- **Never call `leads-clinical-ai` (Python) or the database.** All reads and writes go through the .NET API.
- **Access token in memory, not `localStorage`.** The refresh token lives only in the httpOnly cookie; send
  `credentials: "include"` on every request and retry once via `/refresh` on a 401.
- **At most one refresh in flight** (`refreshOnce` in `api-client.ts`). The API rotates the refresh
  token and treats reuse as theft — a second concurrent `/auth/refresh` revokes the family and logs
  the doctor out.
- **Every request is bounded in time** (`DEFAULT_TIMEOUT_MS`) and every failure arrives as an
  `ApiError`: a timeout becomes `408`, an unreachable API becomes `0`, and the RFC-7807 `detail`
  from the backend is carried through. `shared/lib/api-error-text.ts` turns any of them into a
  Spanish message plus whether retrying is worth it — use it instead of writing new copy.
- **A missing `NEXT_PUBLIC_CLINICAL_API_URL` throws.** It used to fall back to `""`, which sent
  every request at the frontend's own origin and produced 404s that looked like backend bugs.
- The API base URL is `NEXT_PUBLIC_CLINICAL_API_URL`. It has **one value per way of running the API**,
  and `.env.example` is the list: `http://localhost:8080` (API in Docker — the default),
  `https://localhost:7004` or `http://localhost:5234` (API native, https/http profile). Running this
  app in Docker? `compose.web.yml` injects the variable and `.env.local` is ignored entirely. The
  refresh cookie is `Secure`, but browsers treat `localhost` as a secure context, so http works locally.

## Conventions

- **Feature-sliced architecture**: business features live in `src/modules/<feature>/` (components, services,
  schemas, types per module); framework-agnostic globals in `src/shared/` (shadcn `components/ui`,
  `lib/utils`, the single `lib/api-client.ts`); `src/app/` holds thin routes only. Current modules:
  `auth` (login schema/service/context + `AuthProvider`) and `leads` (list, filters, detail, review panel,
  the `questionnaire-labels`/`plan-labels` maps) and `patients` (activation form with the clinical
  history, patients table, editable medical record on the detail page, `schemas/activate-patient.schema.ts`;
  `components/medication-facts-panel.tsx` + `facts.ts` + `services/facts-client.ts`: «Medicamentos
  detectados», the facts clinical-ml proposes from the record via the .NET API, each with its evidence
  highlighted, code, context, confidence and reason, for the doctor to accept, correct or reject).
  Routes: `/login`, `/dashboard` (role-guarded layout), `/dashboard/leads`, `/dashboard/leads/[id]`,
  `/dashboard/patients`, `/dashboard/patients/[id]`. `app/error.tsx` and `app/not-found.tsx` cover
  the two failure surfaces the router owns.
  Create a module when the business demands it, not before.
- **Zod schemas live in `modules/<feature>/schemas/`**, never inline in the component that submits
  them — that is what makes them testable without a DOM.
- **Desktop-first**: design and verify at desktop widths first.
- **UI copy is in Spanish** (Colombia); code identifiers, comments, and docs stay in English.
