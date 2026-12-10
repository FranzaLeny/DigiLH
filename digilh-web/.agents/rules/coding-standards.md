---
trigger: always_on
---

CODING STANDARDS & CONVENTIONS

1. FUNCTION DECLARATIONS

- Exported functions MUST use arrow functions: `export const fn = () => {}`. NO standard `export function`.
- Exceptions (src/app/ only):
- page.tsx: MUST `export default function Page() { return <Component/>; }`
- layout.tsx: MUST `export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }`
- root layout.tsx: MUST `export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }`

- FORBIDDEN in app/: Named exports (except Next.js Route Segment Config exports like `metadata`, `generateMetadata`, `viewport`, `instant`, `dynamic`), direct component exports, or arrow functions for default exports.

2. NAMING CONVENTIONS

- Files/Folders: kebab-case (e.g. user-list.tsx)
- Variables/Functions: camelCase (e.g. getData)
- Components/Types/Interfaces: PascalCase (e.g. AppSidebar, UserType)
- Constants: UPPER_SNAKE_CASE (e.g. API_URL)

3. TYPESCRIPT & LINTING

- Strict typing. NO `any`.
- All code MUST pass `bun check` (types, lint, format) before commit.

4. DATA FETCHING

- FORBIDDEN: Direct fetch/API calls inside .tsx.
- MUST use service.ts for API abstraction and hooks.ts for TanStack Query.
