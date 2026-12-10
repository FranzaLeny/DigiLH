---
trigger: always_on
---

ERROR HANDLING RULES

1. API ERROR HELPERS

- Class: FetcherError from `@/shared/lib/api-client`.
- Extraction: getResponseError(e) for messages; getFieldErrors(e, fieldKeys) for form errors.

2. FORM ERROR PATTERN (.catch)

- MUST map field errors to react-hook-form setError:
  .catch((e) => {
  const keys = Object.keys(data) as (keyof InputType)[];
  const { description, fieldErrors } = getFieldErrors(e, keys);
  toast.error('Gagal', { description: description || 'Terjadi kesalahan sistem' });
  fieldErrors.forEach(({ key, message }) => setError(key, { message, type: 'value' }));
  });

3. SERVER ACTION ERRORS

- Return type: ResApiAction (discriminated union).
- MUST verify `result.error` before success execution.
- Validation failures follow ResApi400 (fieldErrors, formErrors).

4. GLOBAL ERROR TYPES (src/shared/types/global.d.ts)

- ResApiError: Generic API error.
- ResApi400: Validation errors.
- ResApiAction<T, U>: Server action return wrapper.
