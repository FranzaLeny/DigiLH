---
trigger: always_on
---

trigger: always_on

VALIDATION RULES & BEST PRACTICES

1. ZOD MINI (MANDATORY)

- MUST use `zod/mini` (Zod v4) as default schema validator.
- FORBIDDEN: Defaulting to full `zod`.

2. FULL ZOD EXCEPTIONS

- Allowed ONLY if the feature is unavailable in `zod/mini` and has no alternative.
- Scope strictly to that specific field; do NOT replace the entire schema.
- MUST include comment: `// Using zod because feature X is not available in zod/mini`

3. SCHEMA PLACEMENT

- MUST define schemas in feature's `schema.ts`.
- FORBIDDEN: Inline schema definitions inside .tsx files.
- Schemas MUST stay synchronized with backend models.

4. RESOLVER & UTILITIES

- MUST use custom `zodResolver` from `@/shared/utils/zod`.
- FORBIDDEN: `@hookform/resolvers/zod`.
- MUST use shared validators from `@/shared/utils/validation/` (e.g. enum.ts) when available.
