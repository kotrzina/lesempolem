# Lesempolem frontend

React + TypeScript site of the Lesempolem race, built with Vite. Package manager is Yarn Classic 1.22.22.

## Development

```bash
yarn install
yarn dev        # dev server on http://localhost:3000
```

Copy `.env.example` to `.env.local` to override the environment variables.

## Checks

```bash
yarn run check  # lint (oxlint) + typecheck (tsc -b) + tests (Vitest) + production build
yarn coverage   # tests with v8 coverage (report in coverage/)
```

Use `yarn run check`, not `yarn check`: Yarn Classic has a built-in `check` command that shadows the script.

## Production build

```bash
yarn build      # output in build/ (published by Cloudflare Pages)
yarn preview    # serve build/ on http://localhost:3000
```
