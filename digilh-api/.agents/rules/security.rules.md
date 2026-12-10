---
trigger: always_on
---

SECURITY & PRIVACY STANDARD RULES

1. DATA CENSORSHIP & SENSITIVITY

* Censor sensitive PII (email, phone, address) with masking (`*`) on public endpoints for unauthenticated/unprivileged requests.
* NEVER expose internal server paths, system environments, or stack traces in API responses.

2. AUTHENTICATION & ACCESS CONTROL

* Protect restricted routes using `authMiddleware`.
* Enforce role-based access control via `getRoleAccess` or route middleware options.
* ZERO TOLERANCE: Secrets, tokens, connection strings, and credentials MUST NOT be logged, printed, or committed.