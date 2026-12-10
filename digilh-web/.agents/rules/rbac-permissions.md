
RBAC & PERMISSION RULES

1. FUNCTIONS & LOCATIONS

- `getRoleAccess(userRole, { [project]: [permission] })` from `@/features/sistem/auth/auth-access`: low-level check, returns `{ hasPermission }`.
- `getPermissions(project, role)` from `@/features/sistem/auth/service`: returns `Set<Statement<project>>` of all permissions the role has on a project.
- `get[Feature]Actions(args)` in the feature's `service.ts`: returns `Set<[Feature]Action>` of allowed UI actions. Combines role permission + business rules (status, ownership, etc).

2. PRIORITY ORDER (STRICT)

1. `get[Feature]Actions` from the feature's `service.ts` (ALWAYS FIRST CHOICE).
2. `getPermissions` (ONLY if option 1 is truly impossible).
3. `getRoleAccess` (ONLY inside `service.ts`, never anywhere else).

3. WHEN TO USE get[Feature]Actions

- Any page/form/table/dialog of a feature that needs to show/hide/disable action buttons (create, edit, delete, confirm, view, etc).
- Any page guard (`notFound()`, redirect) for the feature's own pages.
- Every feature with RBAC MUST expose `get[Feature]Actions` in its own `service.ts`, plus `ACTIONS`, `ACTIONS_PERMISSION` (and `DISABLED_ACTIONS` if status-based) in `constants.ts`.
- Pattern:
  - Feature with status:
    ```ts
    export const get[Feature]Actions = (args: {
    	status?: number | null;
    	userRole?: string | null;
    }): Set<[Feature]Action> => {
    	const { status, userRole } = args;
    	if (!userRole) return new Set<[Feature]Action>();

    	const permissions = getPermissions(ACCESS, userRole);
    	const actions = new Set<[Feature]Action>(ACTIONS);

    	const disabled =
    		typeof status === 'number'
    			? (DISABLED_ACTIONS[status] ?? [])
    			: Object.values(DISABLED_ACTIONS).flat();
    	for (const action of disabled) {
    		if (action) actions.delete(action);
    	}

    	for (const action of ACTIONS) {
    		const permission = ACTIONS_PERMISSION[action];
    		if (permission && !permissions.has(permission)) {
    			actions.delete(action);
    		}
    	}
    	return actions;
    };
    ```
    *Catatan penting:* Bila `status` kosong (`undefined`/`null`), jangan return `Set` kosong dan jangan langsung return izin role. Hapus semua aksi yang ada di seluruh nilai `DISABLED_ACTIONS`, sehingga aksi yang butuh status (seperti `edit`, `delete`) tertutup, dan hanya aksi independen (seperti `create`, `list`, `get`) yang tersisa sesuai izin role.
  - Feature without status: `get[Feature]Actions({ userRole })`.
- Inside it: Selalu gunakan `ACCESS` dari `constants.ts` (`getPermissions(ACCESS, userRole)`). DILARANG string literal mentah seperti `'faq'`.
- Components MUST read the result with `actions.has('...')`. NO re-checking role strings (`user.role === 'admin'`).

4. WHEN getPermissions IS ALLOWED (EXCEPTIONS ONLY)

Use `getPermissions` outside service ONLY when `get[Feature]Actions` cannot express the need:

- The component needs a permission of ANOTHER project/feature that has no actions function for that purpose (e.g. `dokumen-publik` create page checking `kategori` permission under the same project key).
- The check has NO status/entity context and is not an action (e.g. create page guard where the feature's actions function requires `status` and none exists yet).
- Sub-resource (e.g. kategori) that shares the parent project statements and has no own `get[Sub]Actions`.

Before using it, MUST first try: (a) extend the existing `get[Feature]Actions` (make `status` optional, add a new action), or (b) create a new `get[Sub]Actions` in `service.ts`. Use `getPermissions` only if both are not viable.

- Call as `getPermissions(ACCESS, user?.role)` (importing `ACCESS` from `constants.ts`) and check with `permissions.has('create')`. FORBIDDEN raw string literals.
- Add a short comment explaining why `get[Feature]Actions` is not usable.
- NEVER use `getPermissions` for UI that already has an actions function.

5. WHEN getRoleAccess IS ALLOWED

- ONLY inside `service.ts` files (typically inside `get[Feature]Actions`).
- FORBIDDEN in: `components/**`, `hooks.ts`, `actions.ts`, `app/**`, `providers/**`, and any other non-service file.
- Use it when the feature's permission is checked per action with no status logic:
  ```ts
  export const getSubOrganisasiActions = (props: { userRole?: string | null }) => {
  	const actions = new Set<SubOrganisasiAction>();
  	for (const action of ACTIONS) {
  		const { hasPermission } = getRoleAccess(props.userRole, {
  			sub_organisasi: [ACTIONS_PERMISSION[action]]
  		});
  		if (hasPermission) actions.add(action);
  	}
  	return actions;
  };
  ```
- Prefer `getPermissions` inside service when the feature also has status-based rules (see `getBeritaActions`).

6. DECISION FLOW

1. Need to check access in a component? Does `get[Feature]Actions` exist and cover it? Use it.
2. Does not cover it? Extend it or add `get[Sub]Actions` in `service.ts`.
3. Truly impossible? Use `getPermissions` with explanatory comment.
4. Writing the service function itself? Use `getPermissions` (status-based) or `getRoleAccess` (simple per-action).
5. NEVER call `getRoleAccess` outside `service.ts`.

7. GENERAL

- Role strings may be comma-separated (`'a,b'`); NEVER parse or compare them manually. Always go through the functions above.
- Permission keys and project names MUST come from `statements` in `auth-access.ts` (typed `Project` / `Statement<T>`). NO hardcoded untyped strings.
- Frontend checks are for UX only; backend remains the source of truth.
- Legacy code that violates these rules (e.g. `getRoleAccess` inside components) MUST be migrated to `get[Feature]Actions` when the file is touched.
