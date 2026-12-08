# Lesempolem frontend

The [lesempolem.cz](https://lesempolem.cz) site: React 19 + TypeScript, built with Vite. Node from `.nvmrc`
(26.x LTS), package manager Yarn Classic 1.22.22.

## Development

```bash
yarn install
yarn dev        # dev server on http://localhost:3000
```

## Environment variables

Build-time, see `.env.example` (copy it to `.env.local` to override locally):

| Variable | Default | Meaning |
|---|---|---|
| `VITE_BACKEND_URL` | `https://api.lesempolem.cz` | registration backend (lesempolem-backend) |
| `VITE_TURNSTILE_SITEKEY` | empty | Cloudflare Turnstile site key; empty = no widget |

## Checks

```bash
yarn run check  # lint (oxlint) + typecheck (tsc -b) + unit tests (Vitest) + production build
yarn e2e        # Cypress against the production build (run `yarn build` first; API is mocked)
yarn coverage   # unit tests with v8 coverage (report in coverage/)
```

Use `yarn run check`, not `yarn check`: Yarn Classic has a built-in `check` command that shadows the script.
CI (GitHub Actions) runs the same checks plus `yarn audit` and the Cypress suite on every push.

## Deploy

Cloudflare Pages builds `main` into production (root `frontend`, `yarn build`, output `build/`); every other branch
gets a preview deployment. Security headers and caching are in `public/_headers`.

```bash
yarn build      # output in build/
yarn preview    # serve build/ on http://localhost:3000
```

## License

[WTFPL](../LICENSE).
