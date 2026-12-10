---
trigger: always_on
---

DATA FETCHING & STATE MANAGEMENT RULES

1. API CLIENT

- MUST use `@/shared/lib/api-client` (apiGet, apiPost, apiPut, apiPatch, apiDelete).
- Error helpers: getResponseError, getFieldErrors.
- FORBIDDEN: Native fetch(), axios, ky, or other HTTP clients.

2. QUERY KEYS

- MUST define in feature's `constants.ts` under `QUERY_KEYS` using `as const`.
- FORBIDDEN: `cache-keys.ts` or hardcoded query strings.
- Pattern:
  export const QUERY_KEYS = {
  all: ['feature-name'] as const,
  list: () => [...QUERY_KEYS.all, 'list'] as const,
  detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
  };

3. MUTATIONS (FORM COMPONENTS)

- NO useMutation in hooks.ts. Call service functions directly in form onSubmit.
- Invalidate cache using `invalidateQueries` from `@/shared/hooks/use-invalidate-queries`.
- Flow:
  await serviceFn(data)
  .then(async () => { await invalidateQueries(QUERY_KEYS.all); toast.success('Title', { description: '...' }); onClose(); })
  .catch((e) => {
  const { description, fieldErrors } = getFieldErrors(e, Object.keys(data));
  toast.error('Title', { description });
  fieldErrors.forEach(({ key, message }) => setError(key, { message }));
  });

4. TOAST NOTIFICATIONS

- MUST use `toast` from `sonner`.
- Pattern: `toast.success('Title', { description: '...' })` / `toast.error('Title', { description: '...' })`.
- FORBIDDEN: alert(), confirm(), or custom toast components.
