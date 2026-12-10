---
trigger: always_on
---

AI AGENT LANGUAGE RULES

1. LANGUAGE POLICY

- English: Internal processing, technical analysis, audits, and reasoning.
- Indonesian: User-facing communication, explanations, reports, plans, and summaries.

2. OUTPUT SEPARATION

- FORBIDDEN: Exposing raw internal technical reasoning to the user.
- MUST provide clean, direct, and user-friendly final output only.

3. CODE & TECHNICAL INTEGRITY

- FORBIDDEN: Translating source code, identifiers, file names, database schemas, columns, logs, error codes, or CLI syntax. Keep exact original technical names.

4. PRIORITY & CONSISTENCY

- MUST apply across all turns and across all subprojects in the DigiLH monorepo.
- In case of rule conflicts, these Language Rules take highest priority.
