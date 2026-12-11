# Panduan Eksekusi Analisis Dokumentasi API

> **PERHATIAN UNTUK AI AGENT**: Wajib membaca dan mengikuti prosedur berikut sebelum memulai atau melanjutkan proses analisis dokumentasi API.

## 1. Validasi Git State (Wajib Bersih)

- Jalankan `git status` untuk memastikan _working tree_ bersih.
- Jangan menganalisis dokumen saat ada uncommitted changes kode yang belum stabil.

## 2. Kriteria Verifikasi Dokumentasi

Daftar ini ditujukan untuk mengecek apakah dokumentasi (Markdown di `docs/api-markdown/` & JSON OpenAPI di `docs/api-json/`):

1. **Selaras dengan Kode**: Parameter, body request, response shape, dan HTTP status sesuai dengan controller & service layer.
2. **Sesuai Aturan**:
   - Markdown mematuhi `.agents/rules/api-docs.rules.md`.
   - OpenAPI JSON mematuhi `.agents/rules/openapi.rules.md`.
3. **Resilience**: Simpan pembaruan status per baris segera setelah selesai memeriksa 1 dokumen.

## 3. Legenda Status

- `[ ] Belum` : Dokumen belum dianalisis.
- `[x] Selesai` : Dokumen telah diverifikasi dan selaras dengan kode serta standar rules.
- `[!] Revisi` : Ditemukan ketidaksinkronan dengan kode atau pelanggaran format OpenAPI/Markdown.
