# CLAUDE.md

Repository of the Lesempolem running race website (`https://lesempolem.cz`). The whole app lives in `frontend/` —
read `frontend/CLAUDE.md` before working there. Code, comments, commit messages and docs are **English**.

## Git

- **Never commit Botka task specs.** `docs/specs/` (`task-<id>.md`) is local working material for agents and is
  git-ignored; don't add it back, don't `git add -f` it and don't link to it from committed docs. A decision that
  must outlive the task belongs in `frontend/CLAUDE.md`, `README.md` or `docs/`, written as current state.
- Never push to `main` directly; work goes through a PR.
