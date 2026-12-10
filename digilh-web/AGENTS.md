FRONTEND AGENT RULES (DigiLH Frontend)

1. RULE FILES

- [Monorepo Root Guide](../AGENTS.md)
- [Global Language Rules](../.agents/rules/language.rules.md)
- [Global Git Conventions](../.agents/rules/git-conventions.rules.md)
- [Monorepo Boundaries](../.agents/rules/monorepo-boundaries.rules.md)
- [Architecture](./.agents/rules/architecture.md)
- [Coding Standards](./.agents/rules/coding-standards.md)
- [UI Components](./.agents/rules/ui-components.md)
- [Feature Components](./.agents/rules/feature-components.md)
- [Validation](./.agents/rules/validation.md)
- [Data Fetching](./.agents/rules/data-fetching.md)
- [Error Handling](./.agents/rules/error-handling.md)
- [RBAC & Permissions](./.agents/rules/rbac-permissions.md)
- [Global Issues & Planning](../.agents/rules/issues-and-planning.rules.md)

2. STACK REFERENCE

- Framework: Next.js 16 (App Router)
- Runtime/PM: Bun
- Linter/Formatter: Biome (`bun check`)
- CSS: Tailwind CSS v4
- Validation: Zod v4 (zod/mini)
- Components: Shadcn v4 + Base UI + Lucide Icons
- State/Fetching: TanStack Query v5
- Auth: Better Auth

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
