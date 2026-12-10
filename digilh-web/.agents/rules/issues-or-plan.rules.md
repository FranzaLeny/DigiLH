---
trigger: always_on
---

ISSUES & TECHNICAL PLANNING RULES (../issues/web-*.md)

* Location: Simpan file hanya di folder root `../issues/` dengan prefix `web-` (`../issues/web-<domain>-<feature>.md`), sesuai `../.agents/rules/issues-and-planning.rules.md`. JANGAN membuat folder `digilh-web/issues/`.

MARKDOWN FORMATTING (STRICT)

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
  - `bun run check`: Biome linter/formatter dan `tsc --noEmit` lolos dengan 0 error.

7. LANGUAGE POLICY

* Bahasa Indonesia: judul, deskripsi konteks, alur bisnis, error messages, dan langkah eksekusi.
* Bentuk Asli (NO translation): nama field/identifier, file paths, tabel/kolom DB, HTTP methods, error codes, Zod schema names, dan perintah CLI.
