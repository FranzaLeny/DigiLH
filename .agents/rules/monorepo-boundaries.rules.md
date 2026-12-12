---
trigger: always_on
---

MONOREPO BOUNDARIES & ISOLATION RULES

1. APP SCOPE ISOLATION

- Do NOT modify files in sibling applications (`digilh-api`, `digilh-web`, `digilh-mobile`, `digilh-sync`, `digilh-infra`) unless explicitly part of the requested task or required by a confirmed cross-app API contract update.
- Preserve per-app package managers and lockfiles:
  - `digilh-api` & `digilh-web`: Bun (`bun.lock`, Bun `1.4.5`)
  - `digilh-sync`: npm (`package-lock.json`, Electron `45.1.0`) — NEVER hoist into a Bun workspace.
  - `digilh-mobile`: Flutter (`pubspec.yaml` / `pubspec.lock`).

2. PER-APP TOOLING ISOLATION (NO CROSS-POLLUTION)

- Do NOT apply one app's Biome rules to another:
  - `digilh-api/biome.json` (`2.6.10`): enforces `interface`.
  - `digilh-web/biome.json` (`2.6.10`): enforces `type` + Tailwind class sorting.
  - `digilh-sync/biome.json` (`2.6.4`): `useConsistentTypeDefinitions: off`, `vcs.enabled: false`.
- Keep `.vscode/settings.json` inside each subproject folder intact so `digilh.code-workspace` Multi-Root Workspace resolves relative `./node_modules/@biomejs/biome/bin` and Tailwind CSS entry files per folder cleanly.

3. VERCEL & CI TRIGGER DISCIPLINE

- Deploy configs in `digilh-api/vercel.json` and `digilh-web/vercel.json` MUST remain isolated (`ignoreCommand` + `.vercelignore`) so doc/sibling edits do not trigger unnecessary Vercel builds.
- CI workflows live ONLY in root `.github/workflows/`. NEVER recreate `.github/workflows/` inside subproject folders.
