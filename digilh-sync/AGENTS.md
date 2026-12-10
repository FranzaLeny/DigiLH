DIGILH SYNC — AGENT RULES & ARCHITECTURE GUIDE

1. RULE FILES REFERENCE

- Monorepo Root Guide: ../AGENTS.md
- Monorepo Global Rules: ../.agents/rules/ (language, git-conventions, monorepo-boundaries, issues-and-planning)
- Electron & Fetcher Architecture: .agents/rules/electron-architecture.rules.md
- SQLite Staging & Sync Rules: .agents/rules/sqlite-sync.rules.md
- IPC & SIPD/API Type Contracts: .agents/rules/ipc-contracts.rules.md
- Coding Standards & Biome: .agents/rules/coding-standards.rules.md

2. CORE PROJECT MANDATES

- App Identity: `id.my.dlhlembata.digilh-sync`, Product Name `DigiLH Sync`, SQLite file `digilh_sync.db` (gitignored).
- Package Manager Isolation: Uses `npm` (`package-lock.json`) + `electron-builder` (`postinstall: electron-builder install-app-deps`); `scripts/db.ts` runs via `bun`. NEVER hoist into root workspaces.
- Strict Layer Flow: `React Renderer (src/) -> window.electronIPC (preload) -> IPC Dispatch (electron/main.ts) -> Services (electron/services/) -> Fetchers (electron/fetchers/) -> SIPD / DigiLH API` + `SQLite Staging (electron/db/)`.
- Zero `any`, zero `class`, zero `export default`, `kebab-case` files/folders, preserve exact SIPD API field names (including upstream typos such as `tipe_pihaik`).
- Always `await` `db.transaction(...)`, `getConfig(...)`, and `setConfig(...)`.

3. PATH ALIASES (`tsconfig.json`)

- `@/*` -> `./src/*` (React Renderer)
- `@electron/*` -> `./electron/*` (Electron Main references)
- `@shared/*` -> `./shared/*` (Shared types & utilities for both processes)

4. ESSENTIAL COMMANDS

- `npm run dev` (`electron-vite dev`)
- `npm run build` (`electron-vite build` -> main, preload, renderer in `out/`)
- `npm run build:win` / `npm run build:portable` (`electron-builder`)
- `npx biome check .` / `npx biome check --fix .` (Biome `2.6.4`)
- `npm run tsc:check` (`tsc --noEmit`)
- `npm run db` (`bun scripts/db.ts`)

5. PRE-COMMIT OPERATIONAL CHECKLIST

- Zero `any` and zero `as unknown as` outside `scripts/**` and `__tests__/**`.
- All `db.transaction()`, `getConfig()`, and `setConfig()` calls awaited.
- All files/folders `kebab-case`; all SIPD/API payload field names unmodified.
- Export functions as arrow functions (`use*` React hooks may use `function` keyword); no `export default` or `class`.
- Use `getBatchSize()` (never hardcode), `getErrorMessage()` (never unsafe Error cast), and `import type` for type-only imports.
- Save raw SIPD responses in `rawJson: JSON.stringify(item)` and verify `npx biome check .` + `npm run build` pass.
