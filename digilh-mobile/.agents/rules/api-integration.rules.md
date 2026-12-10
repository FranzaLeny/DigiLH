---
trigger: always_on
---

API INTEGRATION & AUTH RULES (digilh-mobile)

1. ENVIRONMENT & BASE URLS

- Baca `AppConfig.apiUrl` dan `AppConfig.betterAuthUrl` dari `String.fromEnvironment('API_URL')` dan `String.fromEnvironment('BETTER_AUTH_URL')` di `lib/core/config/env.dart`.
- JANGAN hardcode domain produksi maupun staging di kode Dart.

2. BETTER AUTH & DEVICE API KEY

- Semua `configId` Better Auth API Key di `lib/services/auth_service.dart` WAJIB `'digilh'` (selaras dengan `digilh-api`).
- Header autentikasi dikirim oleh interceptor `api_client.dart`: `x-api-key` dan `Authorization: Bearer <token>`.
- Endpoint sesi Better Auth mengacu kontrak backend aktual (`GET /auth/list-sessions`, `POST /auth/revoke-session`), serta handle body `null` pada `GET /auth/me/pegawai` dengan aman.
- JANGAN memicu auto-logout / wipe kredensial lokal saat status `401` berasal dari endpoint `/auth/sign-in/`, `/auth/change-password`, atau `/auth/email-otp/` (`shouldTriggerAutoLogout`).

3. CONTRACT PARITY & STORAGE

- Pastikan payload dan parsing response selalu sinkron dengan `digilh-api` (raw object `{ id, ... }`, list `{ items: [] }`, paginated `{ items: [], meta: { ... } }`, error `{ error, message, fieldErrors }`).
- Untuk sync foto presensi ke R2, biarkan lifecycle server/storage yang mengatur retensi; jangan melakukan `DELETE` storage saat pull sync kecuali diminta secara eksplisit.
