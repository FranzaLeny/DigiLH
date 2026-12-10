---
trigger: always_on
---

MONOREPO ISSUES & PLANNING RULES (/issues/)

1. SINGLE ROOT DIRECTORY ONLY

- All issue notes, feature plans, and refactor checklists across ALL DigiLH apps MUST live in the single root `/issues/` folder (`d:\projects\DigiLH\issues\`).
- FORBIDDEN: Creating `issues/` subdirectories inside `digilh-api/`, `digilh-web/`, `digilh-mobile/`, `digilh-sync/`, or `digilh-infra/`.
- File naming (`kebab-case` with mandatory app-scope prefix):
  - `issues/api-<domain>-<feature>.md`
  - `issues/web-<domain>-<feature>.md`
  - `issues/mobile-<topic>.md`
  - `issues/sync-<topic>.md`
  - `issues/monorepo-<topic>.md`

2. COORDINATION WITH APP-SPECIFIC PLANNING STANDARDS

- Before drafting an implementation plan in `/issues/`, read `AGENTS.md` and `.agents/rules/` of the target subproject(s).
- Format rules specific to each target app still apply inside the document:
  - Target `digilh-api`: apply section structure from `digilh-api/.agents/rules/issues.rules.md`.
  - Target `digilh-web`: apply strict clean Markdown formatting from `digilh-web/.agents/rules/issues-or-plan.rules.md`.
- Mark completed checklists (`- [x]`) and clean up or archive obsolete plans once merged into `main`.
