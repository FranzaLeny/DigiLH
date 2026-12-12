# DigiLH Mobile

> Bagian dari monorepo **[DigiLH](../README.md)**. Untuk matriks status fitur lengkap lintas aplikasi dan panduan alur Git monorepo, lihat [README.md root](../README.md).

Aplikasi presensi pegawai berbasis **Flutter** untuk ekosistem **DigiLH** (`package: digilh_mobile`, Android/iOS Application ID: `id.my.dlhlembata.digilh`).

---

## Fitur Khusus `digilh-mobile`

- **Autentikasi & Keamanan Perangkat**: Login email/password via Better Auth, lupa password dengan verifikasi OTP, pairing perangkat API Key (`configId: 'digilh'`), manajemen sesi aktif, pencabutan perangkat tertaut jarak jauh, serta ubah password & ubah email OTP.
- **Presensi Digital Berbasis Geofencing**: Validasi lokasi GPS terhadap radius kantor SKPD, deteksi wajah (`google_mlkit_face_detection`) & selfie wajib saat presensi dari luar area (WFA), serta proteksi manipulasi waktu perangkat (`time_service`).
- **Riwayat & Rekap Kehadiran**: Daftar presensi harian beserta status sinkronisasi serta kalender rekapitulasi bulanan.
- **Pengajuan Absen**: Pengajuan cuti, sakit, izin, atau dinas luar dilengkapi lampiran foto/dokumen serta daftar hari libur nasional/cuti bersama.
- **Offline Queue & Sync Engine**: Penyimpanan SQLite lokal (`sqflite`) dan sinkronisasi data profil, zona presensi, hari libur, serta antrean log presensi saat koneksi kembali tersedia.

---

## Teknologi & Struktur Folder

[![Flutter](https://img.shields.io/badge/Flutter-02569B?style=flat-square&logo=flutter&logoColor=white)](https://flutter.dev/)
[![Dart](https://img.shields.io/badge/Dart-0175C2?style=flat-square&logo=dart&logoColor=white)](https://dart.dev/)
[![Riverpod](https://img.shields.io/badge/Riverpod-00A8E8?style=flat-square)](https://riverpod.dev/)
[![GoRouter](https://img.shields.io/badge/GoRouter-02569B?style=flat-square)](https://pub.dev/packages/go_router)
[![Dio](https://img.shields.io/badge/Dio-02569B?style=flat-square)](https://pub.dev/packages/dio)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)

- **Framework**: Flutter & Dart
- **State & Routing**: `flutter_riverpod`, `go_router`
- **Network & Storage**: `dio`, `sqflite`, `flutter_secure_storage`
- **Geolokasi & Kamera**: `geolocator`, `camera`, `google_mlkit_face_detection`, `permission_handler`, `connectivity_plus`

```text
digilh-mobile/lib/
├── core/            # Konfigurasi (--dart-define env), konstanta tema, utilitas error/parsing
├── data/            # SQLite DAO lokal, model JSON, dan Dio API client interceptor
├── presentation/    # GoRouter, screens (auth, presensi, absen, riwayat, rekap, profil, pengaturan) & widgets
├── providers/       # Riverpod providers & state notifiers
└── services/        # Auth, presensi, absen, lokasi, kamera, waktu, R2 storage, & sync engine
```

---

## Quick Start & Perintah Utama

Aplikasi membaca URL backend melalui compile-time `--dart-define` ([lib/core/config/env.dart](lib/core/config/env.dart)):

```bash
cd digilh-mobile
flutter pub get

# Jalankan di emulator/perangkat
flutter run \
  --dart-define=API_URL=https://digilh.local/api \
  --dart-define=BETTER_AUTH_URL=https://digilh.local/api/auth

# Analisis statis & unit test
flutter analyze
flutter test

# Build APK Release split per ABI
flutter build apk --release --split-per-abi \
  --dart-define=API_URL=https://api.example.com \
  --dart-define=BETTER_AUTH_URL=https://api.example.com/auth
```

---

## Referensi Internal

- Dokumentasi Proses Bisnis & Panduan Pengguna: [docs/dokumentasi_bisnis.md](docs/dokumentasi_bisnis.md)
- Aturan Agen AI Mobile: [AGENTS.md](AGENTS.md) & [`.agents/rules/`](.agents/rules/)
