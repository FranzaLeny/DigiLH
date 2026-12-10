---
trigger: always_on
---

ARCHITECTURE & LAYERING RULES (BACKEND)

1. LAYER FLOW (STRICT)
Route -> Controller -> Service -> Repository -> Database
2. LAYER CONSTRAINTS

* Repository: Drizzle queries only. Individual named exports (`export const`). DB-centric names (`findXById`, `insertX`). Accept db/tx parameter. FORBIDDEN: business logic, conditional logic, validation, transaction management, object/default exports.
* Service: Business logic only. Individual named exports (`export const`). Direct named imports from repo (NO `import *`). Business names (`getXById`, `createX`). Return plain object/array (NEVER null, throw error if not found). Handle transactions here. FORBIDDEN: HTTP handling, response formatting, object/default exports.
* Controller: Request/response handling only. Individual named exports (`export const`). Direct named imports from service. Name suffix `Handler` (e.g. `getXListHandler`). Use `factory.createHandlers()`, validate via `zValidator`, map errors to HTTP status. FORBIDDEN: business logic, object/default exports.
* Route: MUST use `factory.createApp()`. Register routes and middleware only kecuali untuk server.

3. FUNCTION SYNTAX

* ALWAYS arrow functions: `export const getData = async () => {};`
* FORBIDDEN: `function` keyword.

4. DRIZZLE MODULAR PATTERN

* `.schema.ts`: pgTable definitions only. Table naming: `dt_{domain}_{feature}` (snake_case). FORBIDDEN: `master` or `mst` prefixes.
* `.model.ts`: Inferred TypeScript types (`$inferSelect`, `$inferInsert`) and domain-level Zod schemas/constants.
* `.relations.ts`: Drizzle `relations` definitions only.
* Barrel (`src/modules/schema.ts`): Central export point. Group manually by domain (Sistem, Layanan, Perencanaan, Umum). FORBIDDEN: alphabetical sorting. Add Biome ignore comments if needed to preserve manual domain ordering.