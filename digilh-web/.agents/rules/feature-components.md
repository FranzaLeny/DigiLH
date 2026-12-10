---
trigger: always_on
---

FEATURE COMPONENTS RULES & CONVENTIONS

1. STRUCTURE (src/features/{group}/{name}/components/)

- page/ (Route/modal client controllers)
- form/ (Forms, details, action confirmations)
- common/ (Optional: Feature-specific reusable UI/fields)
  FORBIDDEN: Flat files under components/ or custom directories.

2. PAGE CONTROLLERS (components/page/)

- Directives & Naming: ONLY use 'use client' if the component uses client-only hooks (e.g. useState, useEffect, useParams, useRouter, useForm, useQuery); FORBIDDEN to add 'use client' if no client-only hooks are used. PascalCase ending with Page (e.g. UserEditPage).
- Props: Create/Edit/View/Confirm MUST accept optional `isModal?: boolean`.
- Layouts:
  - DialogSection: NOT required to be dynamically imported (may be static or dynamic); dynamic import with { ssr: false, loading: () => } is only needed when used outside a page.
  - FormSection: MUST ONLY be dynamically imported ({ ssr: false, loading: () => }) if the same file also imports DialogSection statically; otherwise import FormSection statically.
- Standalone: FormSection from '@/shared/components/template/form-section'
- Modal: DialogSection

- Responsibilities: Params, permissions (getPermissions), session (useSessionContext), and template rendering.
- FORBIDDEN: Inline input fields, detail grids, or mutation logic inside page components.

3. FORMS & ACTIONS (components/form/)

- Directives & Naming: ONLY use 'use client' if the component uses client-only hooks; FORBIDDEN to add 'use client' if no client-only hooks are used. PascalCase (e.g. UpsertForm, ConfirmForm).
- Validation: react-hook-form + zodResolver from '@/shared/utils/zod' importing sibling schema.ts.
- Fields: MUST use '@/shared/components/field/' (FormTextField, FormSelectField, etc.). NO raw HTML inputs.
- Mutations: Call sibling service.ts directly inside onSubmit. Show LoadingOverlay. Invalidate cache via invalidateQueries(QUERY_KEYS.all). Sonner toast for feedback.
- Errors: Map via getFieldErrors(error, keys) from '@/shared/lib/api-client' to setError.
- Navigation: Accept `onClose?: () => void`. Execute onClose() or router.back()/push().

4. COMMON COMPONENTS (components/common/)

- Feature-scoped UI helpers/fields only. Move to '@/shared/components/' if used across multiple features.

5. ROUTE PARAMETERS & FOLDERS (STRICT)

- Folder Names (src/app/): FORBIDDEN `[id]`. MUST use domain-specific entity names (e.g. `[akunId]`, `[suratKlasifikasiId]`).
- useParams(): FORBIDDEN generic `id`. MUST explicitly type specific keys:
  const { rkaSubGiatId } = useParams<{ rkaSubGiatId: string }>();
- Props Passing: FORBIDDEN passing params/searchParams from app/ Server Components. Client components MUST read params directly via useParams() / useSearchParams().
