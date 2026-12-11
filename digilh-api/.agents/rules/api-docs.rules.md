---
trigger: always_on
---

API DOCUMENTATION RULES (public/api-markdown/<domain>/<feature>/<feature>.md)

1. STRUCTURE & ORDER

* Numbered sections per endpoint (`## <number>. <Endpoint Name>`).
* Strict order: 1. List, 2. Get Detail, 3. Create, 4. Update, 5. Delete, 6. Custom endpoints.
* Separate endpoints with `---`.

2. ENDPOINT TEMPLATE (MANDATORY)

## <number>. <Endpoint Name>

Endpoint: `<METHOD> <PATH>`
Description: <Short description of what endpoint does>
Auth: Requires `<resource:action>` permission.

### Errors

* 400 Bad Request: Validation error on request input (body, query, or params).
* 401 Unauthorized: Session expired or invalid token.
* 403 Forbidden: User lacks permission.
* 404 Not Found: Data not found (if applicable).
* 500 Internal Server Error: Server-side failure.

### Response

Must strictly mirror actual code implementation (Controller/Service return types, ErrorHandler). Include 2xx, 4xx, 5xx only if explicitly defined/handled.

3. CONSTRAINTS

* Show request fields (body, query, params) ONLY if accepted by the endpoint. Omit unused parts.
* Do NOT standardize response shapes unless implemented in code.
* Language: English for headings/descriptions/structure; Bahasa Indonesia for mapped error messages.
* NO translation for feature, domain, or object names (e.g. keep "Surat Keluar", "Klasifikasi Surat").
