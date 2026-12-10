---
trigger: always_on
---

CAUTION: Uses Next.js 16. Read node_modules/next/dist/docs/ before coding. Heed deprecations.

1. FEATURE FOLDER STRUCTURE
   src/features/{group}/{name}/

- components/ (UI: page, form, dialog)
- constants.ts (constants, permissions, QUERY_KEYS)
- hooks.ts (React Query)
- schema.ts (Zod validation, priority: zod/mini)
- service.ts (API calls: apiGet, apiPost)
- types.ts (TypeScript types)
- actions.ts (Optional: Server Actions)
- providers/ (Optional: contexts)
  FORBIDDEN: cache-keys.ts. All query keys MUST be in constants.ts under QUERY_KEYS.

2. LAYER CONSTRAINTS

- Service (service.ts): API only. NO UI state, toasts, or hooks.
- Action (actions.ts): MUST include 'use server'.
- Query (hooks.ts): MUST use QUERY_KEYS from constants.ts.
- Validation (schema.ts): MUST use zod/mini. NO inline schemas in UI.
- UI (components/): ONLY use 'use client' if using client-only hooks; FORBIDDEN if no client-only hooks are used. NO direct fetch or business logic.
- Routing (app/): App Router conventions. Modals MUST use parallel/intercepting routes.

3. METADATA & SEO

- All page.tsx (including intercepting/parallel routes @, (..)) MUST export metadata.
- Page titles MUST reference constants.ts (e.g. title: TITLES.list, TITLES.create).
- Global metadata only in root layout.tsx.
