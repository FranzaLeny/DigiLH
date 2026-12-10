# DigiLH Frontend — Contribution Guide

Welcome to the DigiLH Frontend project! This document explains our conventions, architecture, and development process.
A complete guide for AI Agents can be found in [AGENTS.md](AGENTS.md). All AI contributors must follow the standards defined there.

---

## Architecture & Tech Stack

| Component        | Technology                                        |
| ---------------- | ------------------------------------------------- |
| Framework        | **Next.js** / **React**                           |
| Data Fetching    | **TanStack React Query**                          |
| HTTP Client      | **Fetch API Wrapper** (`@/shared/lib/api-client`) |
| Styling          | **Tailwind CSS v4**                               |
| UI Components    | **Shadcn UI** / **Base UI**                       |
| Validation       | **Zod** (`zod/mini`)                              |
| Linter/Formatter | **Biome**                                         |
| Type Safety      | **TypeScript** (strict)                           |

---

## Folder Structure

We use a feature-based structure grouped by domain to ensure scalability.

```
src/
├── app/              # Next.js Pages & Layouts (App Router)
├── features/         # Core business logic grouped by domain
│   ├── layanan/      # Public services (pengaduan, etc.)
│   ├── perencanaan/  # Budget & planning modules
│   ├── sistem/       # System modules (auth, roles, settings)
│   └── umum/         # General admin (pegawai, surat, etc.)
├── shared/           # Shared resources
│   ├── components/   # Shared UI (field/, template/, ui/shadcn/)
│   ├── config/       # App configuration
│   ├── constants/    # Global constants
│   ├── hooks/        # Global React hooks
│   ├── lib/          # Core libraries (api-client)
│   ├── providers/    # React providers
│   ├── types/        # Global TypeScript types
│   └── utils/        # Utility functions
└── proxy.ts          # Middleware for auth routing
```

---

## Naming Conventions

- **Files & folders**: `kebab-case` (`scan-dialog.tsx`)
- **Variables & functions**: `camelCase` (`getPengaduanList`)
- **React Components / Types / Interfaces**: `PascalCase` (`TableActionSection`, `UserType`)
- **Constants**: `UPPER_SNAKE_CASE` (`API_PATH`, `STATUS_PENGADUAN`)

## Function Declarations (STRICT)

- **Strongly Recommended**: Always use _arrow functions_ for exported functions: `export const a = () => {}`
- **Forbidden**: Do not use standard `export function a() {}`.
- **Exceptions**: Specifically for files inside the `src/app/` folder (Next.js Pages/Layouts that require default export), you **MUST** use `export default function`.

---

## Git & Branching Strategy

- **Direct commit or push to `main` is strictly FORBIDDEN for everyone.**
- All new features and fixes must be developed on a new branch created from `dev` (`feat/web-*`, `fix/web-*`, `refactor/web-*`).
- All feature branches may open a Pull Request (PR) targeting **`dev`**, and **ONLY `dev`** may open a PR targeting **`main`** after `CI Gate` passes.

---

## Workflow Summary

Adding new features or fixing bugs must always follow layered principles:

- **UI Logic**: React components using shared fields / Shadcn patterns.
- **State/Caching**: `hooks.ts` that maps logic to TanStack Query.
- **Service (Client)**: `service.ts` contains all functions (especially data fetching via `apiGet`, `apiPost`, etc.) that can be called directly from the client without directly changing the UI (like toasts or hooks).
- **Actions (Server)**: `actions.ts` contains functions that can _only_ be used and executed on the server-side (Server Actions).
- **Validation**: `schema.ts` defines frontend validation aligned with the backend. Use custom `zodResolver` from `@/shared/utils/zod`.

**Never** write data fetching logic directly inside UI component files (TSX). Always abstract it using service functions and React Query hooks created in the relevant feature folder.

_For detailed execution steps specifically for AI Agents, please read the rules documentation in [AGENTS.md](AGENTS.md) and the rules folder in [`.agents/rules/`](.agents/rules/)._
