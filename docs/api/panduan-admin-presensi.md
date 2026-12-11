# Panduan Administrator: Persiapan Fitur Presensi

Dokumen ini ditujukan bagi Administrator sistem untuk memastikan semua prasyarat data telah dipenuhi sebelum fitur **Presensi** dapat digunakan secara maksimal oleh seluruh pegawai.

## Prasyarat Data (Data Master)

Sebelum pegawai dapat melakukan presensi (check-in/check-out), Administrator **wajib** melengkapi data-data master berikut:

### 1. Data Satuan Kerja Perangkat Daerah (SKPD) / Unit Kerja

Sistem membutuhkan struktur organisasi yang jelas untuk mengelompokkan pegawai.

- **Tindakan:** Pastikan semua data SKPD atau Unit Kerja telah ditambahkan ke dalam sistem.
- **Manfaat:** Memudahkan rekapitulasi dan filter laporan presensi berdasarkan unit kerja.

### 2. Data Pegawai / Pengguna

Setiap pengguna yang akan melakukan presensi harus terdaftar di dalam sistem dan memiliki akun yang aktif.

- **Data Mandatory Pegawai:** NIP, Nama Lengkap, Jabatan, dan penempatan SKPD/Unit Kerja.
- **Tindakan:** Buat akun pegawai dan pastikan statusnya "Aktif".

### 3. Pengaturan Lokasi Presensi (Geofencing)

Jika sistem menggunakan batasan lokasi (GPS), koordinat lokasi kantor atau area yang diizinkan harus dikonfigurasi.

- **Tindakan:** Tentukan titik koordinat (Latitude & Longitude) serta radius (dalam meter) untuk setiap kantor/SKPD.
- **Catatan:** Pegawai yang berada di luar radius ini tidak akan bisa melakukan check-in/check-out reguler dari lokasi kantor (kecuali menggunakan opsi presensi tugas luar/dinas).

### 4. Pengaturan Jam Kerja (Shift)

Aturan mengenai jam masuk dan jam pulang harus diatur secara jelas.

- **Tindakan:** Buat skema jam kerja (contoh: Shift Reguler Senin-Jumat, jam 08:00 - 16:00).
- **Manfaat:** Sistem akan secara otomatis menghitung keterlambatan (late entry) dan pulang awal (early leave) berdasarkan pengaturan ini.

### 5. Pengaturan Hari Libur Nasional

Hari libur perlu didaftarkan agar pegawai tidak dianggap mangkir/alfa pada tanggal tersebut saat sistem melakukan generate rekapitulasi.

- **Tindakan:** Masukkan kalender libur nasional pada tahun berjalan di menu pengaturan hari libur.

### 6. Pengaturan Jenis Izin / Cuti (Opsional tapi Disarankan)

Untuk mengakomodasi ketidakhadiran pegawai yang sah.

- **Tindakan:** Buat kategori izin seperti: Sakit, Cuti Tahunan, Izin Alasan Penting, Dinas Luar, dll.
- **Manfaat:** Pegawai dapat mengajukan izin melalui aplikasi, dan ketidakhadiran mereka dapat direkapitulasi secara otomatis sesuai dengan kategori yang relevan tanpa dihitung mangkir.

---

## Langkah Verifikasi Akhir

Setelah semua data di atas dilengkapi, sangat disarankan untuk melakukan langkah pengujian berikut:

1. Login menggunakan salah satu akun pegawai uji coba (test account).
2. Pastikan akun pegawai tersebut sudah dipetakan dengan SKPD, Lokasi Kantor, dan Jam Kerja yang benar.
3. Lakukan proses simulasi **Check-In** dan **Check-Out**.
4. Login kembali sebagai Administrator dan periksa halaman **Dashboard Admin / Laporan Presensi**.
5. Pastikan data kehadiran akun uji coba tersebut tercatat, dan status keterlambatan/pulang cepat dihitung dengan benar.

Jika simulasi berjalan lancar, fitur Presensi sudah siap digunakan secara massal.
