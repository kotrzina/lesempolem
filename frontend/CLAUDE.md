# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Application

- It's a web page with a running competition. There are pages with basic info, registration form, and results from previous years.
- Whole page is localized in Czech.

## Commands

Node version: `.nvmrc` (26.x LTS; `engines.node` is `>=24`). Package manager: Yarn Classic 1.22.22.

```bash
# Development
yarn dev                      # Vite dev server on http://localhost:3000

# Build
yarn build                    # tsc -b + production build to /build folder
yarn preview                  # Serve /build on http://localhost:3000

# Testing
yarn test                     # Run Vitest tests once
yarn test:watch               # Vitest in watch mode
yarn coverage                 # Vitest with v8 coverage (summary + coverage/index.html; ≥ 95 % lines enforced for the registration client + validation)
yarn test src/pages/Info       # Run a single test file / folder
yarn e2e                      # Cypress e2e against the production build: `yarn build` first (preview on :3000)
yarn cypress                  # Cypress run only (a server must already listen on baseUrl)
yarn cypress-open             # Open Cypress interactive mode

# Linting and types
yarn lint                     # oxlint (config .oxlintrc.json)
yarn typecheck                # tsc -b

# Local gate (lint + typecheck + test + build)
yarn run check                # NOT `yarn check` - that is Yarn Classic's built-in lockfile check
```

## Architecture

This is a React 19 + TypeScript website for the Lesempolem running race event (ultramarathon, marathon, 14km) held in Veselice, Czech Republic.

### Project Structure

- **`src/pages/`** - Page components matching routes (Homepage, Registration, Results, Info, Contact, etc.)
- **`src/components/`** - Reusable UI components (Nav, Footer, GenderIcon, RaceDate, NotFound — the catch-all 404 route);
  no spacer components — vertical gaps are Bootstrap spacing utilities (`mb-3`, `pb-4`, …)
- **`src/components/Turnstile/`** - Cloudflare Turnstile widget without an npm package: `loadTurnstile()` appends the
  explicit-render script once per page (cached promise, dropped on a load error so a later mount retries),
  `<Turnstile siteKey onToken ref>` renders it in Czech and reports `token | null` (`''` once and nothing rendered
  when `siteKey` is empty); the ref handle has `reset()` — call it after every submit. `window.turnstile` is typed in
  `src/types/turnstile.d.ts`; tests use a fake `window.turnstile`. Manual check: Cloudflare test site key
  `1x00000000000000000000AA` (always passes, token `XXXX.DUMMY.TOKEN.XXXX`)
- **`scripts/`** - Node ESM helper scripts, not bundled (`update-results.mjs` post-processes an exported results file,
  `normalize-sn.mjs` turns numeric starting numbers into strings; usage in their headers)
- **`src/config/env.ts`** - Build-time config from Vite env vars (typed in `src/vite-env.d.ts`, documented in
  `.env.example`): `backendUrl` (`VITE_BACKEND_URL` without trailing slash, default `https://api.lesempolem.cz`),
  `turnstileSiteKey` (`VITE_TURNSTILE_SITEKEY`, `''` = widget off)
- **`src/api/registration.ts`** - Client for the lesempolem-backend public API (`fetchRegistrations`, `registerRacer`,
  `RegistrationError` with status/code/fields/retryAfterSeconds, `raceLabel`/`raceShortLabel`); contract in
  lesempolem-backend `docs/design.md` §5. `src/pages/Registration/validation.ts` mirrors the backend field rules
  (§7.2) on the client (`normalize`, `validate`, `todayIso`)
- **`src/pages/Registration/`** - Registration page: `Registration.tsx` loads `fetchRegistrations` on mount (aborted on
  unmount) into a `loading | error | ready` state — open/closed comes from the API (`open`), there is no flag in the
  code; `RegistrationForm` keeps values + errors + Turnstile token + submit status in one `useReducer`, validates on
  submit (`validation.ts`), posts with `registerRacer` and maps every backend error to a Czech alert (plan
  `docs/plan-2027.md` §5.3 is the source of the texts); `RegisteredList` shows the list newest first. Field components
  (`TextFormField`, `SelectFormField`, `CheckboxFormField`) are controlled (`value`/`checked` + `error` text from
  props). Page tests mock `fetch` and replace `Turnstile` with a `vi.mock` stub
- **`src/routes.ts`** - Route paths (`routes` object) + `resultsPath(slug)` → `/vysledky-<slug>.html`
- **`src/config/edition.ts`** - The current edition: year, race date, homepage phase (`pre-race` promotes registration,
  `post-race` results + photos), previous results slug, photo albums. The **only** place with the year/date — switch
  a year by editing this file (`src/utils/date.ts` `formatRaceDate` formats the date, `RaceDate` renders it)
- **`src/data/results/`** - Results JSON per edition (`<slug>.json`) + `index.ts` manifest (`resultsEditions`, newest
  first; types in `src/types/results.ts`, checked against every file at compile time and in detail — unknown keys,
  lap counts, unique starting numbers, year — by `results.test.ts`)
- **`src/pages/Result/RaceTable/`** - Results table: `buildColumns(race)` in `columns.ts` is the column model (header +
  cell renderer per column; optional columns are shown when any result has the value), `RaceTable` renders it
- **`cypress/`** - E2E specs (`e2e/*.cy.ts`, TypeScript, own `cypress/tsconfig.json`, part of `tsc -b` and oxlint).
  The backend API is **always** mocked with `cy.intercept` (fixtures `fixtures/registrations-*.json`);
  `support/e2e.ts` adds a fallback that answers any unmocked `/v1/registrations` request with 503 (and stubs the
  third-party embeds), so no test can reach a real backend. Build **without** `VITE_TURNSTILE_SITEKEY` (no widget,
  token `''`). CI job `e2e` runs `yarn e2e` via `cypress-io/github-action`. Port 3000 busy locally? Run
  `npx start-server-and-test 'vite preview --port 3101 --strictPort' http://localhost:3101
  'cypress run --config baseUrl=http://localhost:3101'`

### Routing

Routes defined in `App.tsx` using React Router v7 (`BrowserRouter` lives in `main.tsx`, so tests render `<App/>` inside a `MemoryRouter`); unknown URLs fall through to the `*` route (`NotFound`). URLs use Czech names (e.g., `/registrace.html`, `/vysledky.html`). Results routes are generated from the results manifest, one explicit path per edition (`/vysledky-{slug}.html` — React Router does not support a param inside a segment); an unknown year falls through to `NotFound`. Adding results = drop `<slug>.json` into `src/data/results/` (run `node scripts/normalize-sn.mjs` if the export has numeric `sn`) and add an entry at the top of `resultsEditions`; `yarn test src/data/results` tells what does not fit the types.

### Data Patterns

- **Registration**: Live API calls via `src/api/registration.ts` (`GET`/`POST /v1/registrations` of lesempolem-backend;
  local run: `VITE_BACKEND_URL=http://localhost:8080 yarn dev` against the backend's `make run`)
- **Race Results**: Static JSON files in `src/data/results/{slug}.json`, loaded lazily via the manifest's `load()` (one chunk per edition)
- **Event Info**: Typed static data in `src/pages/Info/infoData.tsx` (list items are `ReactNode`, links are JSX —
  no HTML strings / `dangerouslySetInnerHTML`)

### Key Technologies

- React Bootstrap + Bootstrap 5.3.x for UI
- Leaflet + react-leaflet for maps
- FontAwesome for icons
- All components are functional with hooks; the app runs in `<StrictMode>` (`main.tsx`), so render must stay pure
  (no counters mutated during render — see `markFees` in `StartingFee`)
