---
trigger: always_on
---

MONOREPO ISSUES & PLANNING RULES (/issues/)

1. LOKASI, PENAMAAN & KEBIJAKAN GIT

- **Lokasi Tunggal**: Seluruh catatan issue, rencana fitur, dan checklist refactor untuk semua aplikasi DigiLH WAJIB disimpan di folder root `/issues/` (`d:\projects\DigiLH\issues\`).
- **Larangan Subfolder**: DILARANG membuat folder `issues/` di dalam `digilh-api/`, `digilh-web/`, `digilh-mobile/`, `digilh-sync/`, atau `digilh-infra/`.
- **Kebijakan Git**: Folder `issues/` bersifat lokal dan diabaikan oleh Git (`**/issues/` pada `.gitignore`). DILARANG keras melakukan `git add -f`, commit, atau push file issue ke repository Git.
- **Penamaan File**: Gunakan `kebab-case` dengan prefix scope wajib:
  - `issues/api-<domain>-<feature>.md` (atau `issues/api-<domain>-<feature>-<jenis>.md` untuk non-fitur)
  - `issues/web-<domain>-<feature>.md`
  - `issues/mobile-<topic>.md`
  - `issues/sync-<topic>.md`
  - `issues/infra-<topic>.md`
  - `issues/monorepo-<topic>.md`
- **Prasyarat**: Sebelum menyusun rencana di `/issues/`, WAJIB membaca `AGENTS.md` dan seluruh `.agents/rules/` milik subproject target. DILARANG menyalin ulang aturan umum tersebut ke dalam isi dokumen issue; terapkan langsung ke spesifikasi konkret (path file, nama tabel, nama fungsi, error code).

2. FORMAT MARKDOWN (STRICT)

- Clean, minimalis, dan terstruktur.
- **Bullets**: Gunakan `-` saja. Maksimal 2 level indentasi (level 1 `-`, level 2 `  -`). DILARANG menggunakan bullet `*` atau indentasi 3 level ke atas.
- **Checkbox**: Gunakan `- [ ]` dan `- [x]` pada checklist eksekusi.
- **Bold**: Gunakan `**` HANYA untuk label pendek di awal bullet (misal `- **Scope**: api`). DILARANG menebalkan seluruh kalimat atau baris.
- **Code & Identifiers**: Gunakan inline backticks untuk nama field, identifier, path file, tabel/kolom DB, error code, dan perintah CLI. Fenced code block hanya digunakan untuk contoh schema atau payload pendek.
- **FORBIDDEN**:
  - Heading markdown (`#`, `##`, `###`, dst.) di dalam isi dokumen issue.
  - Emojis, icon grafis, atau simbol dekoratif.
  - ASCII banners / dividers (seperti `====`, `----`, `*****`).
  - Blockquotes (`>`).
  - Horizontal rule (`---`).
  - Formatting italic (`*text*` atau `_text_`).

3. STRUKTUR DOKUMEN ISSUE

- **Judul**: Baris 1 adalah judul huruf kapital polos tanpa `#` (misal `PLAN FITUR - PENGADUAN LINGKUNGAN` atau `PLAN REFACTOR - API RESPONSE HANDLING`).
- **Header Konteks**: Diikuti tepat 4 bullet wajib di bagian atas dokumen:
  - `- **Scope**: <api | web | mobile | sync | infra | monorepo>`
  - `- **Domain / Modul**: <domain-atau-modul>`
  - `- **Kebutuhan Bisnis**` (untuk fitur baru) atau `- **Jenis Issue**: <Bugfix | Refactor | Optimasi | Coverage | Migrasi>` (untuk non-fitur)
  - `- **Keterkaitan Modul**` (untuk fitur baru) atau `- **Konteks & Masalah**` (untuk non-fitur)
- **Judul Section**: Baris polos `<nomor>. <Nama Section>` (tanpa `#`, tanpa bold, tanpa divider).
- **Template Standar (Non-Fitur / Umum Lintas App)**:
  - `1. Konteks & Ruang Lingkup`: latar belakang temuan, akar masalah, atau metrik awal.
  - `2. Target File & Referensi`: daftar file terdampak beserta referensi baris atau simbol konkret.
  - `3. Rencana Teknis & Implementasi`: detail perubahan teknis, perbaikan bug, refactor, atau penambahan test.
  - `4. Checklist Eksekusi & Verifikasi`: langkah berurutan dengan format `- [ ]` hingga seluruh quality gates lolos.
- **Template Khusus Fitur Baru (`digilh-api`)**:
  - `1. Target File & Registrasi`: 8 file modular di `src/modules/{domain}/{feature}/`, registrasi di `src/modules/schema.ts` dan `src/routes.ts`, docs di `public/api-markdown/` dan `public/api-json/`, serta test di `__tests__/{domain}/{feature}/{feature}.test.ts`.
  - `2. Desain Database`: tabel `dt_{domain}_{feature}` (tanpa prefix master/mst), kolom `snake_case`, PK UUID v7 (`uuidv7()`), index `idx_*`, Drizzle relations, dan model types (`$inferSelect`, `$inferInsert`).
  - `3. Kontrak API & Validasi`: method, path Hono, permission `<resource:action>`, Zod schema, response raw (`{ id, ... }`, `{ items: [], meta: { ... } }`, `{ deleted: true }`), dan error shape `{ error: "ERROR_CODE", message: "Pesan Bahasa Indonesia" }`.
  - `4. Logika Service & Repository`: fungsi repository DB-centric (`db`/`tx`), fungsi service dengan validasi bisnis dan `db.transaction`, serta mapping error `UPPER_SNAKE_CASE`.
  - `5. Rencana Pengujian`: 100% integration test via HTTP `app.request(...)` (dilarang memanggil service/repo/controller/validator langsung), mencakup happy path dan skenario 400/401/403/404/409/422 dengan target 100% Funcs & Lines.
  - `6. Checklist Eksekusi & Verifikasi`: langkah implementasi `- [ ]` hingga quality gates lolos.

4. QUALITY GATES & SIKLUS HIDUP ISSUE

- **Quality Gates per Scope** (wajib tercantum di checklist eksekusi sesuai app yang disentuh):
  - `digilh-api`: `bun openapi`, `bun run check`, `bun test`
  - `digilh-web`: `bun run check`, `bun run build`
  - `digilh-mobile`: `flutter analyze`, `flutter test`
  - `digilh-sync`: `npx biome check .`, `npm run build`
  - `digilh-infra`: `digilh-infra/caddy.exe validate --config digilh-infra/Caddyfile`
- **Pemeliharaan**: Perbarui checkbox menjadi `- [x]` seiring penyelesaian langkah, dan hapus atau arsipkan file issue lokal setelah pekerjaan selesai dan PR terkait di-merge ke `main`.

5. KEBIJAKAN BAHASA

- **Bahasa Indonesia**: Judul, deskripsi konteks, alur bisnis, pesan error user-facing, dan langkah eksekusi.
- **Bentuk Asli (NO translation)**: Nama field, identifier kode, file path, nama tabel/kolom DB, HTTP method, error code, nama Zod schema, dan perintah CLI.
