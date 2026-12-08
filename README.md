# Lesempolem.cz site

Website of [lesempolem.cz](https://lesempolem.cz) — a running race in Veselice (Czech Republic): race info,
registration and results of past editions.

- [`frontend/`](frontend) — the whole site (React + TypeScript + Vite); development, checks and deploy are in
  [frontend/README.md](frontend/README.md).
- Registration data is served by `lesempolem-backend` (`https://api.lesempolem.cz`), which lives in its own
  repository. DNS is managed in `kozaktomas/infra`.
- Production is deployed by Cloudflare Pages from `main`.

## Maintainers

- [Tomas Kozak](https://kozak.in)
- you ?

## License

[WTFPL](LICENSE) — do what the fuck you want to.
