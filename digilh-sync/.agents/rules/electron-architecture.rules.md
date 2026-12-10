---
trigger: always_on
---

ELECTRON & FETCHER ARCHITECTURE RULES (digilh-sync)

1. PROCESS ISOLATION & SECURITY (STRICT)

- `contextIsolation: true` and `nodeIntegration: false` MUST remain enabled. NEVER relax them.
- Token storage: store auth tokens/credentials in SQLite via `await setConfig(...)`, NEVER hardcode or commit to `.env` / source files.
- Renderer (`src/`) MUST NEVER call `fetch()` directly or import Node/Electron APIs; ALL backend/SIPD requests go through `window.electronIPC` exposed via `contextBridge.exposeInMainWorld('electronIPC', api)` in `electron/preload.ts` (NOT `window.api`).
- Build targets in `electron.vite.config.ts`:
  - Main: `electron/main.ts` -> `out/main/index.js`
  - Preload: `electron/preload.ts` -> `out/preload/index.js`
  - Renderer: `src/` -> `out/renderer/`

2. CENTRALIZED IPC DISPATCH (`electron/main.ts`)

- Channels registered in `main.ts`:
  - `'sipd-ri'` -> `electron/services/sipd-ri/`
  - `'sipd-peta-service'` -> `electron/services/sipd-peta/`
  - `'config-service'` -> `electron/services/config/`
  - `'open-browser-auth'` -> `electron/auth/browser-auth.ts` (`openSipdAuthWindow()`)
  - `'sipd-fetch'` -> Direct SIPD API fetch handler
- Adding a new service function takes 3 steps:
  1. Export the arrow function in `electron/services/<domain>/*-service.ts`.
  2. Re-export it in that domain's barrel `index.ts`.
  3. Types propagate automatically to `window.electronIPC` via `shared/types/global.d.ts`.

3. FETCHER VS SERVICE SEPARATION (MANDATORY)

- **Fetchers (`electron/fetchers/`)**: PURE HTTP layer using Electron `net.fetch()` via `fetchWithRetry()` (headers, auth token/signature, HTTP 429 retry/backoff). FORBIDDEN to query or write to SQLite.
  - Every subfolder (`api/`, `sipd-ri/`, `sipd-peta/`) MUST have `utils.ts` and `urls/` route definitions (`sipdRiFetch.post({ route: '...', ... })`).
- **Services (`electron/services/`)**: Business logic, calling fetchers, transforming data, writing to SQLite staging, comparing with `digilh-api`, and running sync.
- NEVER use `global.fetch()` in Electron main process; ALWAYS use Electron `net.fetch()`.
- SIPD-Peta `Origin` and `Referer` headers for `https://service.sipd.kemendagri.go.id/*` are injected globally in `electron/main.ts` via `onBeforeSendHeaders` — NEVER duplicate them manually in fetchers.
