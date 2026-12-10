DIGILH MOBILE — AGENT RULES & ARCHITECTURE GUIDE

1. RULE FILES REFERENCE

- Monorepo Root Guide: ../AGENTS.md
- Monorepo Global Rules: ../.agents/rules/ (language, git-conventions, monorepo-boundaries, issues-and-planning)
- Flutter Architecture: .agents/rules/flutter-architecture.rules.md
- Dart Coding Standards: .agents/rules/dart-coding-standards.rules.md
- API Integration & Auth: .agents/rules/api-integration.rules.md

2. PROJECT & STACK MANDATES

- Package Name: `digilh_mobile`
- Application / Bundle ID: `id.my.dlhlembata.digilh` (Android & iOS)
- Stack: Flutter `stable` (Dart SDK `^3.12.2`), Riverpod (`flutter_riverpod`), GoRouter (`go_router`), Dio (`dio`), SQLite (`sqflite`), Secure Storage (`flutter_secure_storage`), Geolocator, Camera, Google MLKit Face Detection.
- Better Auth API Key `configId`: `'digilh'` (`lib/services/auth_service.dart`).
- Compile-Time Environment (`lib/core/config/env.dart`): `API_URL` and `BETTER_AUTH_URL` injected via `--dart-define`. NEVER hardcode server URLs or commit keystore files (`*.jks`, `*.keystore`, `android/key.properties`).

3. LAYER ARCHITECTURE

- `lib/core/` — AppConfig (`env.dart`), constants/theme, utils (`error_utils.dart`, `parse_utils.dart`).
- `lib/data/local/` — SQLite database & DAOs (`database.dart`, `presensi_dao.dart`).
- `lib/data/models/` — Immutable Dart models + null-safe `fromJson`.
- `lib/data/remote/` — Dio instance & auth/error interceptors (`api_client.dart`).
- `lib/providers/` — Riverpod providers & Notifiers (`providers.dart`).
- `lib/services/` — Domain & device services (`auth_service.dart`, `absen_service.dart`, `location_service.dart`, `camera_service.dart`, `time_service.dart`, `storage_service.dart`, `sync_engine.dart`, `sync/`).
- `lib/presentation/` — GoRouter (`app_router.dart`), screens, & reusable widgets.

4. ESSENTIAL COMMANDS

- `flutter pub get`
- `flutter analyze` (MUST pass with 0 issues)
- `flutter test` (MUST pass all unit/widget tests)
- `flutter build apk --release --split-per-abi --dart-define=API_URL=... --dart-define=BETTER_AUTH_URL=...`
