# AGENTS.md

Short context pack for `webapp-clinical`. Read this first; `CLAUDE.md` has the full contract.

## What this app is

The **doctor's console** of MediCoreAI, desktop-first. A clinician logs in, reviews the leads the
public intake captured, validates the plan the agent suggested, and activates the lead as a
patient — capturing the clinical history that opens their medical record.

Its sibling `webappmobile-clinical` is the mirror image: public, mobile-first, talks only to
Python. This app talks only to .NET.

## Read in this order

1. `src/shared/lib/api-client.ts` — the only place that touches the network.
2. `src/modules/` — `auth`, `leads`, `patients`. One folder per business feature.
3. `../../backend-clinical/MediCoreAI.Clinical/CLAUDE.md` — the endpoint contract.
4. `src/app/globals.css` — the design tokens, shared with the mobile app.

## Non-negotiables

- **One backend, one client.** Every request goes through `apiFetch`. Never `fetch` in a
  component, never call `leads-clinical-ai`, never touch the database.
- **The access token lives in memory**, the refresh token only in an httpOnly cookie. Send
  `credentials: "include"` — that is already what `apiFetch` does.
- **At most one refresh in flight.** The API revokes the whole token family on reuse, so a second
  concurrent `/auth/refresh` logs the doctor out. `refreshOnce()` exists for this reason.
- **Enums are snake_case strings** over the wire (`"weight_control"`, `"approved"`), properties
  camelCase. The `types.ts` of each module mirrors the .NET DTO field for field.
- **React Compiler is on.** Never hand-add `useMemo`/`useCallback`. Keep components pure.
- **Token-first styling.** No hex colours, no ad-hoc radii — use the tokens in `globals.css`.
- **`/styleguide` is the definition of done.** A new or restyled component that is not mirrored
  there is not finished.
- **Spanish in the UI, English in the code.** Comments and identifiers included.
- **Zod schemas live in `modules/<feature>/schemas/`**, not inline — that is what makes them
  testable in a node environment with no DOM.
- **Decision logic belongs outside components.** Put it in a plain module and test it, the way
  `shared/lib/api-client.ts` and `shared/format.ts` are tested.

## Commands

```bash
npm run dev      # http://localhost:3000
npm run lint
npm test         # vitest, node environment
npm run build
```

`NEXT_PUBLIC_CLINICAL_API_URL` must point at the running API — `.env.example` lists one value per
setup. In Docker, `compose.web.yml` injects it and `.env.local` is ignored.

## Statuses worth handling

| Status | Where it shows up | What the UI does |
|---|---|---|
| 401 | any request | silent refresh, then retry once |
| 403 | any request | the account is not a `Doctor` |
| 404 | lead / patient detail | "no lo encontramos", not an error banner |
| 409 | review, activate | someone got there first — say so, do not retry |
| 408 / 0 | any request | synthesized by the client for timeouts and dead network |

`shared/lib/api-error-text.ts` maps all of these to a Spanish message and whether retrying helps.
