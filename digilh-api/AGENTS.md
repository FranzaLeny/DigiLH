DIGILH API - AGENT RULES & ARCHITECTURE GUIDE

1. RULE FILES REFERENCE

- Monorepo Root Guide: ../AGENTS.md
- Monorepo Global Rules: ../AGENTS.md & ../.agents/rules/ (language, git-conventions, monorepo-boundaries, issues-and-planning)
- Global API: .agents/rules/global.rules.md
- Architecture: .agents/rules/architecture.rules.md
- Naming: .agents/rules/naming.rules.md
- Database: .agents/rules/database.rules.md
- Validation & Error: .agents/rules/validation-error.rules.md
- Security: .agents/rules/security.rules.md
- API Docs (MD): .agents/rules/api-docs.rules.md
- OpenAPI (JSON): .agents/rules/openapi.rules.md
- Issues & Planning (API Format): .agents/rules/issues.rules.md (file saved in root ../issues/api-*.md)

2. CORE ARCHITECTURE MANDATES

- Flow: Route -> Controller -> Service -> Repository -> Database.
- Exports & Syntax: Arrow functions only (`export const fn = async () => {}`). NO `function` keyword. Individual named exports only. NO default exports or object-bundled exports in controller/service/repo. Direct named imports only (NO `import *`).
- Modular Structure (src/modules///):
- feature.schema.ts (pgTable `dt_{domain}_{feature}`, NO master/mst prefix)
- feature.model.ts ($inferSelect,$inferInsert, domain types)
- feature.relations.ts (relations definition)
- feature.validator.ts (Zod schemas)
- feature.repository.ts (Drizzle queries, accept db/tx, DB-centric names)
- feature.service.ts (Business logic, transactions, throw error if not found, NO null)
- feature.controller.ts (HTTP handlers with Handler suffix)
- feature.route.ts (factory.createApp, middlewares, zValidator)

- Database: Primary Key UUID v7 (`uuidv7()`). Table `dt_*` snake_case. Column snake_case. API keys camelCase. Dates ISO 8601. Multi-query operations MUST use `db.transaction` in service layer.
- Responses: Single object raw `{ id, ... }`. List `{ items: [] }`. Paginated `{ items: [], meta: { total, totalPages, currentPage, nextPage, prevPage, limit } }`. Delete `{ deleted: true }`. Error `{ error: "UPPER_SNAKE", message: "Bahasa Indonesia" }`. NEVER wrap success in `{ data: ... }`.
- Security: Mask sensitive PII (*) on public endpoints. Protect routes via authMiddleware and role permissions. ZERO logging/committing of secrets or tokens.
- Registration: Export schema/model/relations in `src/modules/schema.ts` (preserve manual domain grouping). Register routes in `src/routes.ts`.

3. ESSENTIAL COMMANDS

- bun run check (Biome lint/format + tsc check)
- bun dev (Development server)
- bun db push / bun db migrate / bun db studio
- bun openapi (auth + merge OpenAPI JSON)
- bun test

4. AGENT OPERATIONAL CHECKLIST

- 8 modular files complete per feature.
- Pure arrow functions, individual named exports, no object/default exports.
- Schema registered in `src/modules/schema.ts`, routes in `src/routes.ts`.
- Docs updated: Markdown in `docs/api-markdown/` and JSON in `docs/api-json/`.
- Run `bun openapi` and verify `bun run check` passes with 0 errors.
- Commit message: `<type>(<scope>): <pesan Bahasa Indonesia>`.
