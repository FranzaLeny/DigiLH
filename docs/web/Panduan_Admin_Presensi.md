# Panduan Administrator: Persiapan dan Penggunaan Fitur Presensi

Dokumen ini merupakan panduan lengkap bagi Administrator (Admin) sistem untuk mempersiapkan data, melakukan konfigurasi, hingga mengelola fitur **Presensi** di aplikasi DigiLH DLH. Panduan ini disusun sesuai dengan alur proses bisnis dari sistem agar mudah dipahami.

---

## 1. Akses Sistem (Login & Dashboard)

Langkah pertama sebelum menggunakan sistem adalah melakukan login menggunakan akun yang telah terdaftar. Setelah berhasil masuk, Admin akan diarahkan ke halaman Dashboard utama.

-   **Halaman Login:** Masukkan email/username dan password yang sesuai untuk masuk.
    ![Login Admin](./images/page_login.png)
-   **Halaman Dashboard:** Halaman ini menampilkan ringkasan data penting pada sistem. Anda bisa bernavigasi ke fitur-fitur presensi dan pengaturan lainnya melalui menu di _sidebar_ sebelah kiri.
    ![Dashboard Admin](./images/page_dashboard.png)

---

## 2. Persiapan Data Master (Data Umum)

Sebelum fitur presensi dapat digunakan oleh seluruh pegawai, Admin wajib menyiapkan data-data fundamental berikut. Pastikan Anda masuk ke menu **Data Umum** pada _sidebar_ sebelah kiri.

### A. Data Satuan Kerja Perangkat Daerah (SKPD)

Data SKPD digunakan untuk mengelompokkan pegawai berdasarkan unit atau bidang instansinya.

-   **Langkah:** Buka halaman SKPD, lalu klik **Tambah** untuk memasukkan unit kerja baru.
-   **Daftar SKPD:**
    ![Daftar SKPD](./images/page_skpd_list.png)
-   **Form Tambah SKPD:**
    ![Form SKPD](./images/form_tambah_skpd.png)
-   **Form Ubah SKPD:**
    ![Form SKPD](./images/form_ubah_skpd.png)

### B. Data Pangkat Golongan

-   **Langkah:** Masukkan seluruh jenis pangkat dan golongan yang ada di instansi untuk melengkapi profil jabatan pegawai.
-   **Form Tambah Pangkat Golongan:**
    ![Form Tambah Pangkat Golongan](./images/form_tambah_pangkat_golongan.png)
-   **Detail Pangkat Golongan:**
    ![Detail Pangkat Golongan](./images/detail_pangkat_golongan.png)

### C. Data Pegawai

Seluruh pegawai yang akan melakukan presensi harus tercatat di sistem dengan informasi yang valid dan lengkap.

-   **Langkah:** Buka menu Pegawai, klik **Tambah**, kemudian lengkapi instansi, SKPD, nama, NIP/NIK, dan data lainnya.
-   **Form Tambah Pegawai:**
    ![Form Tambah Pegawai](./images/form_tambah_pegawai.png)
-   **Daftar Pegawai Aktif:**
    ![Daftar Pegawai](./images/page_pegawai_list.png)
-   **Mengarsipkan Pegawai:** (Gunakan filter status jika butuh melihat pegawai yang diarsipkan)
    ![Filter Status Pegawai](./images/filter_status_pegawai_list.png)
    ![Daftar Pegawai Arsip](./images/page_pegawai_list_arsip.png)

### D. Pengaturan Kop Surat (Untuk Kebutuhan Cetak Laporan)

Mencetak laporan presensi (baik harian maupun bulanan) membutuhkan format surat resmi, sehingga Kop Surat wajib diatur dan diaktifkan.

-   **Langkah:** Buka menu Kop Surat, tambahkan data kop surat baru, dan pastikan statusnya **Aktif**. Hanya satu Kop Surat yang bisa aktif dalam satu waktu.
-   **Form Tambah Kop Surat:**
    ![Form Kop Surat](./images/form_tambah_kop_surat_step_identitas.png)
    ![Form Kop Surat](./images/form_tambah_kop_surat_step_bagian_atas.png)
    ![Form Kop Surat](./images/form_tambah_kop_surat_step_logo.png)
-   **Mengaktifkan / Menonaktifkan Kop Surat:**
    ![Modal Nonaktifkan Kop Surat](./images/confirm_nonaktif_kop_surat.png)
    ![Modal Aktifkan Kop Surat](./images/confirm_aktif_kop_surat.png)

---

## 3. Otorisasi Pengguna (Akses Login)

Pegawai tidak akan bisa menggunakan aplikasi presensi jika akun mereka belum didaftarkan sebagai pengguna sistem.

-   **Langkah:** Buka menu **Otorisasi > Data Pengguna**. Klik **Tambah User**, lalu masukkan kredensial login (Email/Username, Password) dan pilih Role (misalnya `Pegawai`).
-   **Daftar Pengguna / User:**
    ![Daftar User](./images/page_user_list.png)
-   **Form Tambah User:**
    ![Tambah User](./images/form_tambah_user.png)

---

## 4. Konfigurasi Presensi (Geofence & Jadwal)

Setelah seluruh data master dan akun selesai dibuat, Admin harus mengatur lokasi valid presensi, jam kerja, serta menetapkan hari libur pada menu **Presensi**.

### A. Pengaturan Geofence & Jadwal per SKPD

Menentukan lokasi tempat presensi diperbolehkan (radius dalam meter) dan juga waktu jam kerja (Jam Masuk, Jam Istirahat, dan Jam Pulang).

-   **Langkah:** Masuk ke Pengaturan Geofence, atur titik lokasi dan jadwal harian. Jika sudah sesuai, pastikan statusnya diubah menjadi **Aktif**.
-   **Form Pengaturan Jam Kerja Presensi:**
    ![Ubah Pengaturan Presensi](./images/form_ubah_pengaturan_presensi.png)
-   **Detail Aturan Geofence:**
    ![Detail Pengaturan Presensi](./images/detail_pengaturan_presensi.png)
-   **Aktivasi Geofence:**
    ![Menu Aksi Geofence](./images/menu_aksi_pengaturan_presensi.png)
    ![Aktifkan Geofence](./images/confirm_aktif_pengaturan_geofence.png)

### B. Kelola Pegawai pada Presensi (Mapping)

Setelah aturan Geofence dibuat, daftarkan siapa saja pegawai yang wajib mematuhi aturan presensi tersebut.

-   **Langkah:** Pada Geofence yang telah aktif, pilih menu opsi (titik tiga) > **Kelola Pegawai**.
-   **Daftar Pegawai dalam Pengaturan Geofence:**
    ![Daftar Pegawai Presensi](./images/form_kelola_pegawai_presensi.png)

### C. Pengaturan Hari Libur

Kalender libur wajib disesuaikan setiap bulannya agar sistem mengetahui tanggal-tanggal di mana presensi tidak dihitung sebagai 'Tanpa Keterangan' (alfa).

-   **Langkah:** Masuk ke menu Hari Libur, pilih tanggal, dan **Tambah** informasi hari liburnya.
-   **Form Tambah Hari Libur:**
    ![Tambah Hari Libur](./images/form_tambah_hari_libur.png)
-   **Tampilan Hari Libur Terpilih:**
    ![Detail Hari Libur](./images/detail_hari_libur_presensi.png)

---

## 5. Operasional dan Pemantauan Harian

Kegiatan yang dilakukan oleh Admin secara rutin untuk memantau kedisiplinan dan merespon permintaan ketidakhadiran dari pegawai.

### A. Memantau Log Presensi (Check-In / Check-Out)

Admin dapat melihat seluruh rekam jejak waktu saat pegawai melakukan presensi melalui sistem, secara _real-time_.

-   **Log Presensi Harian:**
    ![Log Presensi Harian](./images/page_logs_presensi.png)

### B. Persetujuan Pengajuan Ketidakhadiran (Cuti/Sakit/Tugas Dinas)

Pegawai dapat mengajukan ketidakhadiran dengan melampirkan bukti dari aplikasi mereka. Admin bertugas untuk memeriksa dan memberikan persetujuan (Approval) atau penolakan.

-   **Langkah:** Buka menu **Pengajuan Absen**. Cek setiap data dengan status _Menunggu Verifikasi_, lalu setujui jika valid.
-   **Daftar Pengajuan Kehadiran:**
    ![Toast Pengajuan Absen](./images/toast_create_absen_presensi.png)
-   **Konfirmasi Menyetujui Ketidakhadiran:**
    ![Setujui Pengajuan Absen](./images/confirm_setujui_pengajuan_absen.png)

---

## 6. Cetak Laporan Kehadiran

Admin bertanggung jawab untuk menarik rekapitulasi data kehadiran yang siap dicetak sebagai laporan resmi dengan format Kop Surat instansi.

### A. Laporan Harian

Menampilkan detail kedatangan, jam pulang, dan selisih jam kerja seluruh pegawai pada tanggal dan SKPD tertentu.

-   **Memilih Parameter (SKPD dan Tanggal):**
    ![Parameter Laporan Harian](./images/select_tanggal_laporan_harian.png)
-   **Hasil Laporan Harian (Siap Cetak):**
    ![Hasil Laporan Harian](./images/page_laporan_harian.png)

### B. Laporan Bulanan (Rekapitulasi)

Menampilkan rincian frekuensi kehadiran selama sebulan penuh; termasuk total jumlah Hari Kerja, Sakit, Cuti, Izin, hingga Tanpa Keterangan.

-   **Hasil Laporan Rekapitulasi Bulanan:**
    ![Rekapitulasi Laporan Bulanan](./images/page_rekapitulasi_laporan_bulanan.png)

---

_Panduan ini dibuat secara terstruktur untuk membantu pengelolaan presensi yang tersentralisasi dan akurat. Harap selesaikan pengisian Data Umum terlebih dahulu sebelum beranjak ke Pengaturan Presensi lainnya._
