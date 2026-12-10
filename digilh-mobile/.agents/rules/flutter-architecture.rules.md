---
trigger: always_on
---

FLUTTER ARCHITECTURE RULES (digilh-mobile)

1. SEPARATION OF LAYERS

- Presentation (`lib/presentation/`): Widgets, screens, controllers UI, dan `GoRouter` (`app_router.dart`). DILARANG memanggil HTTP `apiClient` langsung dari UI widget; gunakan service atau Riverpod provider.
- State (`lib/providers/`): Riverpod (`FutureProvider`, `Notifier`, `Provider`) mengelola state reaktif, caching lokal singkat (misal geofence cache 15 menit), dan invalidasi sinkronisasi.
- Services (`lib/services/`): Enkapsulasi logic auth, presensi, pengajuan absen, geolokasi, kamera, anti-time-tampering (`time_service.dart`), cloud storage R2 (`storage_service.dart`), serta `sync_engine.dart` & `lib/services/sync/*`.
- Data (`lib/data/`):
  - `local/`: `sqflite` schema & DAO (`presensi_dao.dart`) untuk offline-first queue dan rekap lokal.
  - `remote/`: `api_client.dart` berisi singleton Dio `apiClient`, interceptor header, dan manajemen sesi 401.
  - `models/`: Model domain & serializer/deserializer JSON.

2. ROUTING & AUTH GUARD

- Routing terpusat di `lib/presentation/router/app_router.dart`.
- Rute publik tanpa sesi hanya `/login` dan `/lupa-password`. Rute lainnya wajib melewati redirect guard `AuthService.hasValidSession()`.
- Startup di `lib/main.dart` wajib memverifikasi `AppConfig.isMissingEnv`, inisialisasi locale `'id_ID'`, `initDatabase()`, dan `setupUnauthenticatedListener()`.

3. OFFLINE-FIRST & DEVICE INTEGRITY

- Operasi presensi offline disimpan ke SQLite terlebih dahulu lalu disinkronkan oleh `SyncEngine` saat konektivitas tersedia.
- Simpan token sensitif dan private key perangkat hanya melalui `FlutterSecureStorage`, JANGAN pernah di `sqflite` plain text atau `SharedPreferences`.
