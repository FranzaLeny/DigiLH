---
trigger: always_on
---

ISSUES & TECHNICAL PLANNING RULES (../issues/api-*.md)

1. PREREQUISITE & FILE NAMING

* MUST read `../AGENTS.md`, `AGENTS.md`, and relevant `.agents/rules/*` files before drafting any issue/plan.
* Location: root `../issues/` directory ONLY (follow `../.agents/rules/issues-and-planning.rules.md`; NEVER create `digilh-api/issues/`).
* File naming (kebab-case with `api-` prefix):
  - Fitur baru: `../issues/api-<domain>-<feature>.md` (e.g. `../issues/api-portal-berita.md`, `../issues/api-layanan-pengaduan.md`).
  - Non-fitur (bugfix, refactor, optimasi, coverage, migrasi): `../issues/api-<domain>-<feature>-<jenis>.md` (e.g. `../issues/api-perencanaan-rka-sub-kegiatan-rinci-optimasi-coverage.md`).
* Do NOT rewrite/copy general rules from `AGENTS.md` or `.agents/rules/` into the plan. Apply them directly to the feature specification (concrete paths, table names, function names, error codes).

2. DOCUMENT HEADER (MANDATORY)

* Line 1: Plain uppercase title without `#` (e.g. `PLAN FITUR - PENGADUAN LINGKUNGAN` atau `PLAN OPTIMASI & TEST COVERAGE - RKA SUB KEGIATAN RINCI`).
* Followed by 4 context bullets in exact order:
  - Untuk Fitur Baru:
    - `- **Domain**: <domain>`
    - `- **Nama Fitur**: <feature-kebab-case>`
    - `- **Kebutuhan Bisnis**: <alur fitur dan aturan bisnis utama secara ringkas>`
    - `- **Keterkaitan Modul Lama**: <tabel/modul terkait atau Standalone>`
  - Untuk Non-Fitur (Bugfix / Refactor / Optimasi / Coverage / Migrasi):
    - `- **Domain**: <domain>`
    - `- **Modul**: <feature-kebab-case>`
    - `- **Jenis Issue**: Bugfix | Refactor | Optimasi | Coverage | Migrasi`
    - `- **Konteks & Masalah**: <ringkasan akar masalah atau latar belakang teknis>`

3. MANDATORY SECTIONS (NEW FEATURE PLAN)

* Section title format: plain line `<number>. <Section Name>` (NO `#`, NO bold, NO divider), followed by structured `-` bullets (max 2 indentation levels).
* Exact order:
  - `1. Target File & Registrasi`:
    - 8 modular file paths di `src/modules/{domain}/{feature}/` (`schema`, `model`, `relations`, `validator`, `repository`, `service`, `controller`, `route`).
    - Registrasi schema di `src/modules/schema.ts` (kelompok domain yang tepat, urutan manual).
    - Registrasi route di `src/routes.ts`.
    - Dokumentasi API di `docs/api-markdown/{domain}/{feature}/{feature}.md` dan `docs/api-json/{domain}/{feature}/{feature}.json`.
    - Test integration di `__tests__/{domain}/{feature}/{feature}.test.ts`.
  - `2. Desain Database`:
    - Nama tabel: `dt_{domain}_{feature}` (snake_case, dilarang prefix master/mst).
    - Kolom tabel: nama kolom (snake_case), tipe data, nullable/not null, default value, foreign key target & action (onDelete/onUpdate).
    - Primary key: UUID v7 (`uuidv7()`).
    - Index: nama index `idx_*`, kolom atau ekspresi gin_trgm_ops.
    - Drizzle relations & model types (`$inferSelect`, `$inferInsert`).
  - `3. Kontrak API & Validasi`:
    - Per endpoint: Method, Path Hono, permission auth `<resource:action>` (atau public).
    - Zod schema validator: nama schema, detail field input (required vs optional explicit).
    - Struktur response: single object raw `{ id, ... }`, paginated list `{ items: [], meta: { ... } }`, delete `{ deleted: true }`. Dilarang membungkus dengan `{ data: ... }` atau `{ success: true }`.
    - Error responses: HTTP status code, format `{ error: "ERROR_CODE", message: "Pesan Bahasa Indonesia" }`.
  - `4. Logika Service & Repository`:
    - Repository functions: nama DB-centric (`findXById`, `insertX`), menerima parameter `db` atau `tx`.
    - Service functions: nama bisnis (`getXById`, `createX`), validasi bisnis, pelemparan error (dilarang return null), penggunaan `db.transaction` untuk multi-query.
    - Error mapping: kode error UPPER_SNAKE_CASE dan pesan Bahasa Indonesia.
  - `5. Rencana Pengujian (Integration Test)`:
    - 100% integration test via HTTP request `app.request(...)`.
    - DILARANG mengimpor atau memanggil langsung `*.service`, `*.repository`, `*.controller`, atau `*.validator` di file test.
    - Skenario pengujian: happy path (200/201), validasi input (400), autentikasi/otorisasi (401/403), data not found (404), business guard/conflict (409/422).
    - Target coverage: 100% Funcs & 100% Lines.
  - `6. Checklist Eksekusi`:
    - Format checkbox: `- [ ] <langkah eksekusi>`.
    - Wajib mencakup quality gates: `bun db push` / `bun db migrate`, `bun openapi`, `bun run check`, `bun test`.

4. MANDATORY SECTIONS (NON-FEATURE ISSUES)

* Exact order:
  - `1. Konteks & Ruang Lingkup`: latar belakang temuan, akar masalah, atau metrik coverage awal.
  - `2. Target File & Referensi Baris`: daftar file terdampak dengan referensi baris konkret (e.g. `src/modules/.../x.service.ts:120-125`).
  - `3. Rencana Teknis & Implementasi`: detail perbaikan bug, refactor, query optimization, atau penambahan test cases.
  - `4. Checklist Eksekusi & Verifikasi`: langkah berurutan dengan format `- [ ]` hingga seluruh quality gates lolos (0 error Biome, 0 error tsc, 100% pass tests).

5. MARKDOWN FORMATTING (STRICT)

* Clean, minimalis, dan terstruktur.
* Bullets: gunakan `-` saja. Maksimal 2 level indentasi (level 1 `-`, level 2 `  -`).
* Checkbox: gunakan `- [ ]` dan `- [x]` pada checklist eksekusi.
* FORBIDDEN:
  - Heading markdown (`#`, `##`, `###`, dst.) di dalam isi dokumen issue.
  - Emojis, icon grafis, atau simbol dekoratif.
  - ASCII banners / dividers (seperti `====`, `----`, `*****`).
  - Blockquotes (`>`).
  - Horizontal rule (`---`).
  - Formatting italic (`*text*` atau `_text_`).
* Bold (`**`): HANYA untuk label pendek di awal bullet (e.g. `- **Domain**: layanan`). DILARANG menebalkan seluruh kalimat atau baris.
* Identifiers & code: gunakan inline backticks (e.g. `rkaSubGiatId`, `dt_perencanaan_rka`). Fenced code blocks hanya untuk contoh schema atau payload pendek.

6. QUALITY GATES & VERIFIKASI

* Sebelum issue dinyatakan selesai, wajib menjalankan dan memverifikasi:
  - `bun openapi`: sinkronisasi dokumentasi OpenAPI tanpa error.
  - `bun run check`: Biome linter/formatter dan `tsc --noEmit` lolos dengan 0 error.
  - `bun test`: seluruh test lolos tanpa kegagalan (target 100% Funcs & Lines).

7. LANGUAGE POLICY

* Bahasa Indonesia: judul, deskripsi konteks, alur bisnis, error messages, dan langkah eksekusi.
* Bentuk Asli (NO translation): nama field/identifier, file paths, tabel/kolom DB, HTTP methods, error codes, Zod schema names, dan perintah CLI.
