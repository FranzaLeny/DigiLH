---
trigger: always_on
---

IPC & TYPE CONTRACT RULES (digilh-sync)

1. LOCATION & STRUCTURE (`shared/types/`)

- `shared/types/global.d.ts` — `Window.electronIPC` declaration + service function type inference
- `shared/types/sipd-fetch.ts` — Discriminated union `SipdFetchRequest`
- `shared/types/cursor-pagination.ts` — `PaginationParams`, `StagingItem`, `CursorPaginationResult`
- `shared/types/sipd-perencanaan/` — SIPD-RI payload & response types (`auth`, `master`, `rka`)
- `shared/types/sipd-penatausahaan/` — SIPD-Peta payload & response types (`auth`, `dpa`)
- `shared/types/api/` — DigiLH Backend API contract types (`auth`, `digilh-sync`, `perencanaan`, `keuangan`)

2. MANDATORY CONTRACT RULES

- ZERO runtime logic, functions, or side effects inside `shared/types/` (type/interface definitions ONLY).
- Every type/interface (except ambient globals in `global.d.ts`) MUST be exported (`export interface ...` / `export type ...`).
- Every request payload or API response interface/type MUST include a header comment documenting HTTP Method and URL endpoint:
  ```typescript
  // POST https://sipd-ri.kemendagri.go.id/api/master/akun/list
  export interface SipdRiAkunResponse { ... }
  ```
- Field Name Integrity: Field names matching external SIPD-RI, SIPD-Peta, or DigiLH API responses MUST match upstream API keys verbatim — NEVER rename or "fix" upstream spelling (e.g. keep `tipe_pihaik`, `id_akun`, `bln_1`, etc.). Field mapping to camelCase happens only when projecting into SQLite Drizzle staging schemas.
