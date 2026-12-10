---
trigger: always_on
---

NAMING CONVENTION STANDARDS

1. FIELD & LANGUAGE RULES

* Business/domain fields: MUST use Bahasa Indonesia.
* Casings: camelCase in API, snake_case in Database.
* Forbidden: Mixing languages within a field name, inconsistent cross-layer naming.
* Allowed English exceptions (NEVER translate): id, createdAt, updatedAt, deletedAt, userId, sessionId, accessToken, refreshToken.

2. CONVENTION REFERENCE

* Folder: kebab-case (e.g. `perjalanan-dinas`)
* File (Modular): `feature.{schema|model|relations}.ts` (e.g. `akun.schema.ts`)
* Variable / Function: camelCase (`const fn = () => {}`)
* Repository (DB): DB-centric (`findAllCounters`, `findCounterById`)
* Service (Biz): Business-friendly (`getCounterList`, `getCounterById`)
* Controller: Endpoint-friendly with Handler suffix (`getCounterListHandler`)
* Type / Class: PascalCase (`PengaduanRow`, `AppError`)
* Constant: UPPER_SNAKE_CASE (`STATUS.ACTIVE`)
* Table: `dt_*` snake_case, NO master/mst prefix (`dt_pengaduan`, `dt_skpd`)
* Column: snake_case (`nama_pelapor`)
* Index: `idx_*` snake_case (`idx_prnc_akun_nama`)