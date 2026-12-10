---
trigger: always_on
---

DART CODING STANDARDS (digilh-mobile)

1. FILE & SYMBOL CONVENTIONS

- File & folder: `snake_case.dart` (konvensi standar Dart/Flutter, misal `auth_service.dart`, `presensi_log.dart`).
- Class / Enum / Extension / Typedef: `PascalCase`.
- Variabel, parameter, function, & method: `camelCase`.
- Line length / ruler: `80` karakter (sesuai `.vscode/settings.json`), format otomatis via `Dart-Code.dart-code`.
- Ikuti aturan `flutter_lints` di `analysis_options.yaml`; zero warnings/infos pada `flutter analyze`.

2. NULL-SAFETY & JSON PARSING DEFENSIF

- DILARANG melakukan unsafe cast langsung pada JSON dari server (seperti `json['field'] as String` atau `(json['lat'] as num).toDouble()` untuk field yang berpotensi `null` atau berubah tipe).
- WAJIB gunakan helper null-safe (`parseDouble`, `parseInt` dari `lib/core/utils/parse_utils.dart` atau guard tipe eksplisit `is Map<String, dynamic>`, `is List`, `?.toString() ?? ''`).
- Tangani variasi bentuk response backend (contoh: `PresensiAbsen.tanggal` dapat berupa `String` saat GET list dan `List<String>` saat POST/PATCH).

3. ERROR HANDLING & TESTING

- Ekstrak dan terjemahkan error `DioException` menggunakan `lib/core/utils/error_utils.dart` (pisahkan `connectionTimeout` vs `receiveTimeout`/`sendTimeout`, serta baca `errorCode`, `fieldErrors`, `formErrors`).
- DILARANG menelan `DioException` jaringan/server diam-diam dengan `return null` yang menutupi penyebab kegagalan.
- Setiap perubahan model `fromJson`, `error_utils`, atau logic service wajib disertai unit test di `test/` dengan package `digilh_mobile/...` dan lolos `flutter test`.
