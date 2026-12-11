# Panduan Eksekusi Analisis Kode Sumber (Frontend)

> **PERHATIAN UNTUK AI AGENT**: Wajib membaca dan mengikuti prosedur berikut sebelum memulai atau melanjutkan proses analisis kode.

## 1. Validasi Git State (Wajib Bersih)

- Jalankan `git status` untuk memastikan _working tree_ bersih.
- **JIKA ADA UNCOMMITTED CHANGES**: Hentikan proses. Minta _User_ untuk melakukan commit terlebih dahulu atau tawarkan diri untuk memandu commit sesuai `.agents/rules/git-conventions.md`. Jangan menganalisis kode yang belum di-commit.

## 2. Sinkronisasi Daftar File Baru

- Jalankan `git rev-parse --short HEAD` untuk mendapatkan _Commit ID_ saat ini.
- Jika ada file kode baru di `src/` yang belum terdaftar di dokumen batch, tambahkan file tersebut ke file batch yang tepat (lihat kolom **Cakupan** di header tiap batch), lalu perbarui angka Total di [README.md](./README.md).

## 3. Eksekusi Analisis (Smart Resume & Re-Analyze)

- **Kondisi A (Lanjutan Tanpa Commit Baru)**: Jika _Commit ID_ saat ini sama dengan sesi sebelumnya, langsung lanjutkan analisis pada file dengan status `[ ] Belum`.
- **Kondisi B (Terdapat Commit Baru)**: Jika _Commit ID_ berubah, jalankan `git diff --name-only <old-commit-id> HEAD -- src`.
  - ⏩ **File Tidak Berubah**: TIDAK PERLU dibaca ulang kodenya. Cukup perbarui kolom _Commit ID_ dan _Waktu_ dengan yang terbaru **secara sekaligus/massal**, sedangkan _Review Rules_ dan _Potensi Bugs_ tetap memakai hasil lama.
  - 🔄 **File Berubah/Baru**: Wajib dibaca kodenya dan dianalisis ulang.

> **ATURAN WAJIB MENGATASI GANGGUAN JARINGAN (RESILIENCE)**:  
> Setiap kali selesai menganalisis **SATU** file kode, Anda **WAJIB LANGSUNG MENYIMPAN/MEMPERBARUI BARIS FILE TERSEBUT DI FILE BATCH TERKAIT** sebelum lanjut membaca file berikutnya.  
> Jangan menumpuk perubahan di memori. Jika terjadi timeout atau koneksi jaringan terputus, _progress_ tetap aman tersimpan di disk.

## 4. Rules Acuan per Jenis File

| Jenis File                                                       | Rules yang Dicek                                                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Semua file                                                       | `.agents/rules/coding-standards.md`, `.agents/rules/language.md`, `.agents/rules/architecture.md` |
| `shared/components/ui/**`, `shared/components/field/**`          | `.agents/rules/ui-components.md`                                                                  |
| `features/**/components/**`                                      | `.agents/rules/feature-components.md`                                                             |
| `schema.ts`, `shared/utils/validation/**`, `shared/utils/zod.ts` | `.agents/rules/validation.md`                                                                     |
| `hooks.ts`, `service.ts`, `shared/lib/api-client.ts`             | `.agents/rules/data-fetching.md`                                                                  |
| `actions.ts`, `service.ts`, form & page yang menangani error     | `.agents/rules/error-handling.md`                                                                 |
| `app/**/page.tsx`, `layout.tsx`, `@modal/**`                     | `.agents/rules/architecture.md`                                                                   |

## 5. Format Pengisian Kolom

- **Commit ID**: short hash 7 karakter tanpa backtick (contoh: `4f7d85f`).
- **Waktu**: `YYYY-MM-DD HH:mm`.
- **Review Rules**: `Sesuai standar` atau ringkasan pelanggaran + nama file rules.
- **Potensi Bugs**: `Aman` atau deskripsi singkat bug/celah keamanan (1 kalimat).
- Jangan menambah/menghapus kolom dan jangan memakai karakter `|` di dalam isi sel.

## 6. Legenda Status

- `[ ] Belum` : File belum dianalisis.
- `[x] Selesai` : File telah dianalisis dan aman / telah sesuai standar rules.
- `[!] Revisi` : Perlu perbaikan atau ditemukan potensi bug / ketidaksesuaian rules.
