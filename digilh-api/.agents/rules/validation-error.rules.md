---
trigger: always_on
---

VALIDATION, ERROR, & RESPONSE STANDARDS

1. VALIDATION

* MUST validate all inputs with `zValidator`.
* MUST include 3rd argument for human-readable description in Bahasa Indonesia: `zValidator('json', Schema, 'Deskripsi Operasi')`.
* Explicit optionality: Declare optional fields explicitly. Implicit validation is FORBIDDEN.

2. ERROR HANDLING

* Service Layer: MUST throw error with message in Bahasa Indonesia (throw immediately if data not found).
* Controller Layer: Centralized error handler only; map to HTTP status. FORBIDDEN: leaking stack traces or internal details.

3. RESPONSE SHAPES (STRICT)

* Single Object: Raw object (e.g. `{ "id": "...", "nama": "..." }`). NEVER wrap in unnecessary keys.
* List: `{ "items": [] }`. Empty list MUST return empty array, NEVER null.
* Pagination: `{ "items": [], "meta": { "total": 0, "totalPages": 0, "currentPage": 0, "nextPage": null, "prevPage": null, "limit": 0 } }`. All meta fields mandatory. Nullable next/prev.
* Delete: `{ "deleted": true }`.
* Error: `{ "error": "ERROR_CODE", "message": "Pesan error dalam Bahasa Indonesia" }`. Code MUST be UPPER_SNAKE_CASE.

4. RESPONSE CONSTRAINTS

* NEVER wrap success responses (e.g. no `{ data: ... }`).
* NEVER return null as a response body.
* No mixed formats; responses MUST be deterministic and consistent per endpoint.