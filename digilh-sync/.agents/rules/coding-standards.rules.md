---
trigger: always_on
---

CODING STANDARDS, REACT & BIOME RULES (digilh-sync)

1. STRICT TYPESCRIPT & EXPORTS

- Strict mode enabled (`tsconfig.json`); `noExplicitAny: "error"` in `biome.json` (exception only in `scripts/**` and `__tests__/**`).
- NEVER use `any` or double assertions (`as unknown as Type`); use `unknown` + narrowing/type guards (`isFetchError`), generics, or fix type definitions properly.
- NEVER use `class` (`export class ...`) or `export default` anywhere in `digilh-sync`.
- Named arrow function exports (`export const fn = () => {}`) for all services, fetchers, utilities, and React components (`export const NamaPage: React.FC = () => {}`). Exception: React hooks may use `export function useNamaHook()`.

2. FILE & SYMBOL NAMING

- ALL files and folders MUST use `kebab-case` (including React components/pages, e.g. `dashboard-page.tsx`, `base-fetcher.ts`, `sipd-ri/`). NO `PascalCase` filenames.
- Variables/functions: `camelCase`; constants: `UPPER_SNAKE_CASE`; types/interfaces/components: `PascalCase`; IPC channels: `kebab-case`.
- Prefixes/suffixes: `SipdRi{Modul}`, `SipdPeta{Modul}`, `*Page`, `*Params`, `ScrapResult`, `IpcResponse<T>`.

3. ERROR HANDLING & LOGGING

- Always type caught errors as `unknown`: `catch (error: unknown)` and extract message via `getErrorMessage(error)` (never `(error as Error).message`).
- IPC handlers ALWAYS return error objects (`{ success: false, message: ... }`), NEVER throw raw errors across IPC to renderer.
- Custom errors MUST use factory functions (`createFetchError`), NOT `class` inheritance.
- NO empty catch blocks (`catch {}`); NO `console.log` in app code (Biome `noConsole` permits only `console.info`, `console.error`, `console.warn`).

4. REACT RENDERER, STYLING & QUERY KEYS

- Use `@tanstack/react-query` with centralized `queryKeys` factory in `src/hooks/query-keys.ts` and IPC calls via `window.electronIPC.*`.
- Use Tailwind CSS v4 utility classes, `cn()` from `src/lib/utils.ts`, and `shadcn/ui` components in `src/components/ui/shadcn/` (excluded from Biome linter).
- Respect Biome `2.6.4` formatting (`tab` indentation, `single` quotes including JSX, `semicolons: always`, `trailingCommas: none`, `lineWidth: 100`, `lineEnding: lf`, `useTemplate` instead of `+` concatenation, `import type` for type-only imports).
- Use `show: false` + `ready-to-show` for Electron BrowserWindow display.
