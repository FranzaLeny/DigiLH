---
trigger: always_on
---

DATABASE & DATA INTEGRITY RULES

1. DATABASE STANDARDS

* Primary Key: MUST use UUID v7. Enforce database-level `uuidv7()` (extension/custom function) or fallback to app-level generation.
* Table Names: MUST use `dt_*` prefix (snake_case). FORBIDDEN: `master` or `mst` prefix (e.g. use `dt_umum_skpd`, NOT `dt_umum_master_skpd`).
* Column Names: MUST use `snake_case`.

2. TRANSACTION RULES

* MUST handle in Service layer using `db.transaction`.
* Required when: more than 1 query executed or operations have interdependencies (e.g. child records dependent on parent ID).

3. DATA FORMATS

* `id`: MUST be UUID string.
* Dates: All date/timestamp fields MUST use ISO 8601 format.