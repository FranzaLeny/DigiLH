# Panduan Eksekusi Analisis Kode Sumber

> **PERHATIAN UNTUK AI AGENT**: Wajib membaca dan mengikuti prosedur berikut sebelum memulai atau melanjutkan proses analisis kode.

## 1. Validasi Git State (Wajib Bersih)

- Jalankan `git status` untuk memastikan _working tree_ bersih.
- **JIKA ADA UNCOMMITTED CHANGES**: Hentikan proses. Minta _User_ untuk melakukan commit terlebih dahulu atau tawarkan diri untuk memandu commit sesuai `.agents/rules/git-conventions.md`. Jangan menganalisis kode yang belum di-commit.

## 2. Sinkronisasi Daftar File Baru

- Jalankan `git rev-parse HEAD` untuk mendapatkan _Commit ID_ saat ini.
- Jika ada file kode baru di repositori yang belum terdaftar di dokumen batch, tambahkan file tersebut terlebih dahulu ke file batch yang tepat sesuai hierarki modul.

## 3. Eksekusi Analisis (Smart Resume & Re-Analyze)

- **Kondisi A (Lanjutan Tanpa Commit Baru)**: Jika _Commit ID_ saat ini sama dengan sesi sebelumnya, langsung lanjutkan analisis pada file dengan status `[ ] Belum`.
- **Kondisi B (Terdapat Commit Baru)**: Jika _Commit ID_ berubah, jalankan `git diff --name-only <old-commit-id> HEAD`.
  - ⏩ **File Tidak Berubah**: TIDAK PERLU dibaca ulang kodenya. Cukup perbarui kolom _Commit ID_ dan _Waktu_ dengan yang terbaru **secara sekaligus/massal** untuk semua file yang tak berubah, sedangkan data hasil _Review Rules_ dan _Potensi Bugs_ tetap menggunakan hasil yang lama.
  - 🔄 **File Berubah/Baru**: Wajib dibaca kodenya dan dianalisis ulang.

> **ATURAN WAJIB MENGATASI GANGGUAN JARINGAN (RESILIENCE)**:  
> Setiap kali selesai menganalisis **SATU** file kode, Anda **WAJIB LANGSUNG MENYIMPAN/MEMPERBARUI BARIS FILE TERSEBUT DI FILE BATCH TERKAIT** sebelum lanjut membaca file berikutnya.  
> Jangan menumpuk perubahan di memori. Jika terjadi timeout atau koneksi jaringan terputus, *progress* Anda tetap aman tersimpan di disk.

## 4. Legenda Status

- `[ ] Belum` : File belum dianalisis.
- `[x] Selesai` : File telah dianalisis dan aman / telah sesuai standar rules.
- `[!] Revisi` : Perlu perbaikan atau ditemukan potensi bug / ketidaksesuaian rules.
