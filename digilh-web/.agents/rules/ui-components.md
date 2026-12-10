---
trigger: always_on
---

UI COMPONENTS & STYLING RULES

1. GENERATED SHADCN CODE (src/shared/components/ui/shadcn/)

- READ-ONLY: Never modify, refactor, format, or delete files in this folder.
- Import only. For customizations, create external wrapper components.

2. TABLES & LISTS

- FORBIDDEN: Custom tables or pagination for list views.
- MUST use: `@/shared/components/ui/table-data`, TableActionSection, TableBodyData.

3. FORM FIELDS

- MUST use shared inputs from `@/shared/components/field/` (e.g. FormTextField, FormSelectField, FormDateField, FormNumberField, ReadonlyField).
- FORBIDDEN: Custom input wrappers when a shared component exists.

4. LAYOUT TEMPLATES (@/shared/components/template/)

- FormSection: Standard form pages.
- DialogSection: Standard dialog/modal content.

5. TECH STACK & STYLING

- Primitives: Base UI for unstyled logic.
- Icons: lucide-react exclusively.
- Styles: Tailwind CSS v4. NO inline CSS.
- Motion: motion (Framer Motion) or tw-animate-css.
- Emojis: FORBIDDEN. Only allowed for the footer love icon (❤️).
