---
trigger: always_on
---

SQLITE STAGING & SYNC RULES (digilh-sync)

1. DATABASE ENGINE & DRIZZLE SCHEMA (`electron/db/`)

- Stack: Drizzle ORM + `@libsql/client` (`electron/db/connection.ts` via `createClient({ url: 'file:...' })`) + `drizzle-kit`.
- Schema files live in `electron/db/schema/` (`config.ts`, `staging-ri.ts`, `staging-peta.ts`).
- Naming conventions:
  - SQL table names: `snake_case` with prefixes `stg_ri_*`, `stg_peta_*`, `config`, `sync_log`.
  - Drizzle TypeScript columns: `camelCase` mapped to SQL `snake_case` (e.g. `idAkun: integer('id_akun')`).
- Table structure mandates:
  - Primary Key MUST be the first column: `id: integer('id').primaryKey({ autoIncrement: true })`.
  - Business composite keys MUST use `unique().on(col1, col2, ...)` — NOT `primaryKey()`.
  - Timestamps use `integer` unixepoch (`sql\`(unixepoch())\``).
  - Always include `rawJson: text('raw_json')` storing `JSON.stringify(item)` as raw SIPD backup.

2. TRANSACTIONS, CONFIG & BATCHING (STRICT)

- ALWAYS `await db.transaction(async (tx) => { ... })` and `await` inner `tx.insert(...).values(chunk).onConflictDoUpdate(...).run()`. Unawaited transactions cause silent data loss.
- ALWAYS `await getConfig(key)` and `await setConfig(key, value)` (`electron/db/config.ts`).
- ALWAYS use `getBatchSize()` from `electron/db/config.ts` or manifest/settings — NEVER hardcode batch sizes (`10`, `100`, etc.) or hardcoded fallback years (use `params.tahun || manifest.tahun`).

3. STAGING SCRAP & PAGINATION PATTERNS

- Scrap functions (`scrapXxxToStaging`) return `ScrapResult` (`{ success, totalItems, message }`), catch errors safely as `unknown`, and map HTTP failures with `getErrorMessage(err)`.
- Staging list queries (`getXxxFromStaging`) MUST use `id` cursor pagination (`ORDER BY id DESC` so newest rows appear first) returning `CursorPaginationResult<StagingItem>`.
- Never load unbounded datasets into memory when batch/cursor processing is possible.
