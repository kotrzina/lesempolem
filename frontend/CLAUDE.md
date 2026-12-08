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
yarn test src/components/Break  # Run a single test file / folder
yarn cypress                  # Run Cypress e2e tests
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
- **`src/components/`** - Reusable UI components (Nav, Footer, Break, GenderIcon, LpDate, NotFound — the catch-all 404 route)
- **`scripts/`** - Node ESM helper scripts, not bundled (`update-results.mjs` post-processes an exported results file; usage in its header)
- **`src/api/backend.ts`** - API client for racer registration (backend URL still hardcoded; Vite env vars are typed in `src/vite-env.d.ts`)
- **`src/Address.ts`** - Route path definitions (enum)

### Routing

Routes defined in `App.tsx` using React Router v7 (`BrowserRouter` lives in `main.tsx`, so tests render `<App/>` inside a `MemoryRouter`); unknown URLs fall through to the `*` route (`NotFound`). URLs use Czech names (e.g., `/registrace.html`, `/vysledky.html`). Results pages are dynamically generated for each year (`/vysledky-{year}.html`).

### Data Patterns

- **Registration**: Live API calls via `src/api/backend.ts` (PUT to register, GET to fetch registered racers)
- **Race Results**: Static JSON files in `src/pages/Result/results/{year}.json` loaded via dynamic imports
- **Event Info**: Static JSON in `src/pages/Info/texts.json`

### Key Technologies

- React Bootstrap + Bootstrap 5.3.x for UI
- Leaflet + react-leaflet for maps
- FontAwesome for icons
- All components are functional with hooks
