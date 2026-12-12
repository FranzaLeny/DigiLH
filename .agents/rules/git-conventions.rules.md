---
trigger: always_on
---

GIT & VERSION CONTROL CONVENTIONS (MONOREPO DIGILH)

1. BRANCH HIERARCHY & PROTECTION (STRICT — NO EXCEPTIONS)

- Production Branch: `main` (repository `FranzaLeny/DigiLH`).
- Integration Branch: `dev` (cabang pengembangan utama sebelum rilis ke `main`).
- FORBIDDEN: Direct commit or push to `main` by ANYONE (including repository admins / AI agents). NEVER commit or push directly to `main` or `dev`.
- FORBIDDEN: Creating a Pull Request directly to `main` from any branch other than `dev` or `hotfix/*`. ONLY `dev` (normal release) or `hotfix/<scope>-<short-kebab-desc>` (urgent production hotfix) may open a PR into `main` (enforced by `.github/workflows/pr-router.yml` & `CI Gate`).
- FORBIDDEN: Pushing to or modifying the old standalone GitHub repositories (`dlh-api-bunjs`, `dlh-lestari-shacdn`, `dlh-presensi-flutter`, `sipd-sync`), which remain active for other SKPDs.
- Mandatory Workflow for Every Feature / Fix / Change:
  1. Ensure `dev` is synced with the latest `dev` and `main`.
  2. Create a NEW branch from `dev` before editing/committing:
     - Format: `<type>/<scope>-<short-kebab-desc>`
     - Example: `feat/api-kwitansi-pd`, `fix/web-disposisi-print`, `refactor/mobile-api-response`, `chore/sync-fix-tsc`
  3. Commit changes to that new branch.
  4. Push the feature branch and create a Pull Request (PR) targeting **`dev`** (ALL feature/fix branches may create PRs to `dev`).
  5. Wait for `CI Gate` (`pr-router.yml`) to pass before merging into `dev`.
  6. To release to production (`main`), create a PR specifically from **`dev` -> `main`** and merge via PR after `CI Gate` passes.

2. PRE-COMMIT AUDIT (MANDATORY)

- Inspect `git status`, `git diff`, and `git diff --staged` before every commit.
- ZERO TOLERANCE for secrets, credentials, `.env` files, DB connection strings, Android keystores (`*.jks`, `*.keystore`, `key.properties`), SQLite runtime DBs (`*.db`, `digilh_sync.db`), local settings (`digilh-sync/settings.json`), DB dumps (`scripts/db/backup*`, `scripts/db/sync*`), `.vercel/`, `issues/` (`**/issues/`), or `digilh-infra/caddy.exe` (46.96 MB).
- Run quality checks for every subfolder touched before committing:
  - `digilh-api`: `bun run check` (+ `bun test` where DB available)
  - `digilh-web`: `bun run check` + `bun run build`
  - `digilh-mobile`: `flutter analyze` + `flutter test`
  - `digilh-sync`: `npm run lint` (or `npx biome check .`) + `npm run build`
  - `digilh-infra`: `caddy validate --config Caddyfile` (if binary present locally)

3. COMMIT MESSAGES

- Format: `<type>(<scope>): <deskripsi singkat Bahasa Indonesia>`
- Allowed types: `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `test`, `perf`, `ci`, `ops`.
- Allowed monorepo scopes: `api`, `web`, `mobile`, `sync`, `infra`, `ci`, `docs`, `monorepo` (or combined with domain module, e.g. `feat(api/umum): ...`).
- FORBIDDEN: Ambiguous messages such as `"fix bug"`, `"update code"`, or `"wip"`.

4. PULL REQUESTS & MERGES

- Title: Conventional commit format `<type>(<scope>): <ringkasan>`.
- Description MUST use structured Markdown sections: `## Ringkasan`, `## Perubahan`, `## Breaking Changes` (if any), and `## Catatan Tambahan`.
- Merge message (if merge commit used): `merge: <ringkasan perubahan dari branch>`.
