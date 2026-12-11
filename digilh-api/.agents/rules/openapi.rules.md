---
trigger: always_on
---

API DOCUMENTATION JSON RULES (public/api-json/<domain>/<feature>/<feature>.json)

1. GENERAL & SPECIFICATION

* Spec: OpenAPI 3.1.0 in valid JSON format using TAB indentation (NO YAML).
* File naming: kebab-case (.json).
* Source of truth: Pure reflection of code (controllers, services, repositories, Zod validators). NO invented fields or types.
* Auth exclusion: Auth docs are auto-generated via `bun openapi auth` (`scripts/openapi/generate-auth.ts`). All other features MUST be manually written without plugins/generators.

2. ROOT STRUCTURE & KEYS (MANDATORY ORDER)
`{ "openapi": "3.1.0", "info": { ... }, "tags": [ ... ], "components": { ... }, "paths": { ... } }`

* info: title ("<Feature> API"), description, version ("1.0.0").
* tags: exactly one tag per module: `[{ "name": "<Tag>", "description": "<description>" }]`.
* components.securitySchemes: always `{ "bearerAuth": { "type": "http", "scheme": "bearer", "bearerFormat": "JWT" } }`.

3. SCHEMA CONVENTIONS (components.schemas)

* PascalCase patterns: List, Detail, Row, Input, Meta, ErrorResponse.
* Shared schemas (mandatory in every file):
  * Meta: properties (total, totalPages, currentPage, nextPage, prevPage, limit), required: all.
  * ErrorResponse: properties (error: string, message: string), required: [error, message].
* Type mapping:
  * string/uuid/date/datetime: string with optional format (uuid, date, date-time).
  * number/integer: integer.
  * boolean: boolean.
  * nullable: `["<type>", "null"]`.
  * enum: `{ "type": "string", "enum": [...] }`.
* required array: MUST include all non-optional, non-nullable fields matching Zod/Drizzle.
* Relations: Inline small relations; extract reusable objects to components.schemas using local `$ref`.

4. PATHS & OPERATIONS

* Path format: Hono route paths with `{param}` (NO base URL prefix).
* Order in paths: Collection paths first, sub-resources next, detail paths (`/{id}`) last.
* Methods order: get -> post -> patch/put -> delete.
* Operation keys (mandatory order):
  `{ "tags": [...], "summary": "...", "security": [{ "bearerAuth": [] }], "parameters": [...], "requestBody": {...}, "responses": {...} }`
* summary: Short English summary (e.g. "List Surat Keluar", "Get Surat Keluar"). NEVER translate feature/domain/entity names.
* parameters: Include only existing query/path params. Match Zod requirements.
* requestBody: Include only for POST/PATCH/PUT matching Zod input schemas.

5. RESPONSES

* Paginated List (200): `{ items: array of <Feature>List, meta: Meta }`.
* Detail (200): `$ref` to `<Feature>Detail`.
* Create (201) / Update (200): `$ref` to `<Feature>Row` (or `<Feature>Detail` if relations returned).
* Delete (200): `{ deleted: boolean }`.
* Errors: Use `$ref` to `ErrorResponse` with standard descriptions (400: "Validation error", 401: "Unauthorized", 403: "Forbidden", 404: "Data not found" or "<entity> not found"). Include only codes actually returned by the endpoint.

6. FORBIDDEN

* NO external file `$ref`. Keep each feature file fully self-contained.
* NO `operationId` or `servers` in feature JSON files.
* NO arbitrary wrapping (e.g. wrapping success in `{ data: ... }` unless implemented in code).
* NO omission of `required` arrays where fields exist.
* NO 5xx error documentation unless explicitly caught/handled.

7. SYNC WORKFLOW

* Update JSON on schema, endpoint, validation, or response changes.
* Merge root spec via `bun openapi` (or `bun run scripts/openapi/merge.ts`) -> outputs to `public/openapi.json`.
