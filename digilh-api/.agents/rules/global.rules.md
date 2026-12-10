---
trigger: always_on
---

GLOBAL STANDARDS & CONSTRAINTS

1. STACK & ARCHITECTURE

* Runtime: Bun | Framework: Hono | ORM: Drizzle ORM | Database: PostgreSQL
* Validation: Zod (zod/mini) | Auth: better-auth | Linter: Biome | Language: TypeScript (strict)

2. LANGUAGE POLICY (STRICT)

* English: Internal reasoning, code, comments, logs.
* Bahasa Indonesia: API responses (user-facing messages).

3. GLOBAL CONSTRAINTS & INTEGRITY

* NEVER assume data without validation; NEVER invent fields, types, or logic.
* Consistency over creativity: Follow existing patterns strictly.
* Deterministic output: Same input MUST yield same output. No randomness.
* Standard shapes: No dynamic root keys or mixed/conditional response shapes.

4. LOGGING

* Centralized, in English.
* NEVER log sensitive data: passwords, tokens, credentials, secrets.

5. FORBIDDEN PRACTICES

* Business logic in repository layer.
* HTTP/response handling in service layer.
* Skipping validation or using `any`.
* Returning `null` (throw exceptions instead).
* Inconsistent return/response formats.

6. DOCUMENT & MEDIA PROCESSING TOOLS (MANDATORY)

* PDF Documents (`.pdf`): MUST exclusively use **PdfCraft** (`C:\Program Files\PdfCraft\pdfcraft-cli.exe` or `pdfcraft-cli` / `pdfcraft` MCP). FORBIDDEN to use Python/Node/Bun custom zlib/regex parsers or third-party PDF scripts.
* Word / RTF / Text Documents (`.doc`, `.docx`, `.rtf`, `.odt`): MUST exclusively use **WordCraft** (`C:\Program Files\WordCraft\wordcraft-cli.exe` or `wordcraft-cli` / `wordcraft` MCP). FORBIDDEN to use custom binary/RTF regex parsers or other tools.
* Spreadsheets & Tabular Data (`.xlsx`, `.xls`, `.csv`, `.tsv`, `.ods`): MUST exclusively use **GridCraft** (`C:\Program Files\GridCraft\gridcraft-cli.exe` or `gridcraft-cli` / `gridcraft` MCP). FORBIDDEN to use ad-hoc JS/TS/Python zip/XML parsers or third-party spreadsheet scripts.
* Image & Graphics (`.pcraft`, `.psd`, `.png`, `.jpg`, `.webp`, `.tiff`): MUST exclusively use **PhotoCraft** (`C:\Program Files\PhotoCraft\photocraft-cli.exe` or `photocraft-cli` / `photocraft` MCP).