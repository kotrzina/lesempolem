# CLAUDE.md

Guidance for Claude Code when working in `frontend/` — the whole site of the Lesempolem running race
(ultramarathon, marathon, 14 km bike race) in Veselice, Czech Republic: basic info, registration, results of past
editions. The UI is **Czech** (with correct diacritics); code, comments, commit messages and docs are **English**.

## Commands

Node from `.nvmrc` (26.x LTS; `engines.node` is `>=24`). Package manager **Yarn Classic 1.22.22** — keep the
`packageManager` field in `package.json` (the Cloudflare Pages build relies on it) and always commit `yarn.lock`
together with `package.json`.

```bash
yarn dev                      # Vite dev server on http://localhost:3000 (alias: yarn start)
yarn build                    # tsc -b + production build into build/
yarn preview                  # serve build/ on http://localhost:3000 (strictPort)

yarn test                     # Vitest once (jsdom, Testing Library)
yarn test src/pages/Info      # a single file / folder
yarn test:watch               # Vitest in watch mode
yarn coverage                 # v8 coverage (≥ 95 % lines enforced for the registration client + validation)

yarn lint                     # oxlint (config .oxlintrc.json)
yarn typecheck                # tsc -b (app, node and cypress projects)

yarn run check                # THE local gate: lint + typecheck + test + build
yarn e2e                      # Cypress against the production build: run `yarn build` first
yarn cypress                  # Cypress only (a server must already listen on baseUrl)
yarn cypress-open             # Cypress interactive mode
```

`yarn run check`, **not** `yarn check` — Yarn Classic's built-in `check` (lockfile integrity) shadows the script and
prints a false "success" without running anything. Port 3000 busy locally? Run e2e as
`npx start-server-and-test 'vite preview --port 3101 --strictPort' http://localhost:3101 'cypress run --config baseUrl=http://localhost:3101'`.

## Environment variables

Build-time Vite env vars, typed in `src/vite-env.d.ts`, documented in `.env.example` (copy to `.env.local`) and read
**only** in `src/config/env.ts`:

| Variable | Default | Meaning |
|---|---|---|
| `VITE_BACKEND_URL` | `https://api.lesempolem.cz` | lesempolem-backend base URL (trailing slash stripped) |
| `VITE_TURNSTILE_SITEKEY` | `''` | Cloudflare Turnstile site key; empty = no widget, the form sends token `''` (dev, e2e, backend with Turnstile off) |

## Structure

```
index.html                Vite entry (lang="cs", one viewport meta)
public/                   _headers (security headers), favicon, manifest, robots.txt, maps/*.gpx|kml
scripts/                  Node ESM results tooling, not bundled (update-results.mjs, normalize-sn.mjs; usage in headers)
cypress/                  e2e specs (e2e/*.cy.ts), fixtures, support/e2e.ts; own tsconfig, part of tsc -b and oxlint
src/
  main.tsx                createRoot + <StrictMode> + BrowserRouter; www → apex redirect keeps path/search/hash
  App.tsx                 layout + routes only
  routes.ts               `routes` object (all paths) + resultsPath(slug) → /vysledky-<slug>.html
  config/edition.ts       the current edition (year, race date, homepage phase, previous results, photo albums)
  config/env.ts           build-time config from the env vars above
  api/registration.ts     lesempolem-backend client
  data/results/           <slug>.json per edition + index.ts manifest (resultsEditions)
  types/                  results.ts (results JSON shape), turnstile.d.ts (window.turnstile)
  utils/date.ts           formatRaceDate (short "15. 5. 2027" / long "15. května 2027")
  components/             Nav, Footer, RaceDate, GenderIcon, Turnstile, NotFound (catch-all 404)
  pages/                  Homepage, Registration, Info, Result (results tables), ResultList, Video, Track, Contact, Rules
```

React 19 + TypeScript (strict, `noUncheckedIndexedAccess`), React Router v7, React Bootstrap + Bootstrap 5.3.x,
Leaflet + react-leaflet (map on the contacts page), FontAwesome.

## How things work

### Edition config — the only place with the race date

`src/config/edition.ts` holds the year, `raceDate` (ISO `YYYY-MM-DD`), `phase`, `previousResultsSlug` and
`photoAlbums`. Every date on the site (homepage, Info "Datum", registration intro) derives from it via
`formatRaceDate` / `<RaceDate format="short" | "long"/>`. No other source file may contain the year or the date as a
literal (tests and results data excepted). `formatRaceDate` splits the string — never `new Date(isoString)`, which
parses as UTC.

**Switching phases:**

- `phase: 'pre-race'` — homepage promotes registration (`Registrace 15. 5. 2027` / `REGISTRACE`), plus `Výsledky
  <previousResultsSlug>` and the photo album links of the last finished edition.
- `phase: 'post-race'` — homepage promotes `Výsledky <date>` → `/vysledky-<year>.html` plus photo links. Switch to it
  only after the results of `year` are in the manifest (below) and `photoAlbums` points at the new albums.
- New season: bump `year` + `raceDate`, set `previousResultsSlug` to the finished edition, back to `pre-race`.

Registration open/closed is **not** in the config — it comes from the API (`open`).

### Registration

- `src/api/registration.ts` talks to lesempolem-backend: `fetchRegistrations` (`GET /v1/registrations` → `year`,
  `open`, `races`, public list without e-mails or birth dates), `registerRacer` (`POST /v1/registrations`, 201 = ok),
  `RegistrationError` (`status` 0 = network, `code`, per-field `fields`, `retryAfterSeconds`), `raceLabel` /
  `raceShortLabel`. Contract: `lesempolem-backend` repo, `docs/design.md` §5 (public API), §7.2 (validation), §9.4
  (Turnstile) — read it, never change it from here.
- `src/pages/Registration/validation.ts` mirrors the backend field rules on the client (`normalize`, `validate`,
  `todayIso`).
- `Registration.tsx` loads the list on mount (aborted on unmount) into `loading | error | ready`; `RegistrationForm`
  keeps values, errors, Turnstile token and submit status in one `useReducer`, validates on submit and maps every
  backend error to a Czech alert; `RegisteredList` shows the list newest first. The archived plan
  (`../docs/archive/plan-2027.md` §5.3) is the source of the texts and the state/error table.
- `src/components/Turnstile/` — widget without an npm package: loads the explicit-render script once per page,
  renders in Czech, reports `token | null` (`''` once and nothing rendered when the site key is empty); call the ref's
  `reset()` after every submit. Manual check: test site key `1x00000000000000000000AA` (passes, token
  `XXXX.DUMMY.TOKEN.XXXX`).
- Local run against a real backend: `VITE_BACKEND_URL=http://localhost:8080 yarn dev` (the backend's
  `ALLOWED_ORIGINS` must contain the dev origin).

### Results

Static JSON per edition in `src/data/results/<slug>.json`, loaded lazily through the manifest (`index.ts`,
`resultsEditions`, newest first; one chunk per edition). Routes are generated from the manifest — one explicit path
per edition, because React Router v7 cannot match a param inside a segment like `vysledky-:year.html`; an unknown
year falls through to `NotFound`.

**Adding a results year:** drop `<slug>.json` into `src/data/results/` (run `node scripts/normalize-sn.mjs` if the
export has numeric `sn`), add `{slug, label, load: () => import('./<slug>.json').then(asResultsFile)}` at the top of
`resultsEditions` and run `yarn test src/data/results` — the types (`src/types/results.ts`) are checked at compile
time and `results.test.ts` checks unknown keys, lap counts, unique starting numbers and the year. Keep the import a
literal path: Vite does not split a dynamic import built by string concatenation.

The results table (`src/pages/Result/RaceTable/`): `buildColumns(race)` in `columns.ts` is the column model (header +
cell renderer; optional columns appear when any result has the value).

### Routing

Routes in `App.tsx` (React Router v7; `BrowserRouter` lives in `main.tsx`, so tests render `<App/>` inside a
`MemoryRouter`). URLs are Czech `.html` paths (`/registrace.html`, `/vysledky.html`, …) kept from the old site; paths
come from `routes.ts`. Unknown URLs → `*` route (`NotFound`).

### Rules

Function components + hooks; the app runs in `<StrictMode>`, so render must stay pure (see `markFees` in
`StartingFee`). No `dangerouslySetInnerHTML`, `renderToString`, `alert()`, `@ts-ignore`; no array index keys where a
stable key exists; internal links via `<Link>`; every `target="_blank"` has `rel="noopener noreferrer"`; no spacer
components (Bootstrap spacing utilities). Info page data is typed JSX in `src/pages/Info/infoData.tsx`.
`react/iframe-missing-sandbox` is disabled inline on the YouTube and mapy.cz iframes on purpose (any sandbox that
satisfies the rule breaks the embed).

## Tests

- Unit/component tests next to the code (`*.test.ts(x)`), Vitest + Testing Library; page tests mock `fetch` and
  replace `Turnstile` with a `vi.mock` stub.
- Cypress (`cypress/e2e/*.cy.ts`) runs against the production build; the backend is **always** mocked with
  `cy.intercept` (fixtures `cypress/fixtures/registrations-*.json`), and `support/e2e.ts` answers any unmocked
  `/v1/registrations` request with 503 and stubs third-party embeds. Build without `VITE_TURNSTILE_SITEKEY`.
- CI (`.github/workflows/ci.yml`, GitHub-hosted runners — the repo is public): job `frontend` (install, lint,
  typecheck, test, build, `yarn audit --level high --groups dependencies`) and job `e2e` (`yarn e2e`).

## Deploy

**Cloudflare Pages** builds `main` automatically into production `https://lesempolem.cz` (root `frontend`, command
`yarn build`, output `build`, env vars set in the Pages project for Production and Preview). Every other branch gets
a preview deployment (`https://<branch>.lesempolem.pages.dev`, URL in the PR checks). Never push to `main` directly.

`public/_headers` (Cloudflare Pages syntax, copied to `build/_headers`) sets the CSP and the other security headers
for every path plus long immutable caching for `/assets/*`. A new third-party origin (script, frame, image, API) must
be added to the CSP there, otherwise the browser blocks it on production; verify on the preview deployment with a
`securitypolicyviolation` listener (CSP violations do not show up in agent-browser's console output).
