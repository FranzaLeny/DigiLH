# Project API Reference Index

Complete API documentation collection for the Front-End team. Please select an available feature below to view request and response details.

## Available Features

### 🔐 Sistem

- [Auth](./sistem/auth/auth.md)
- [Auth Info](./sistem/auth/auth-info.md)
- [Storage](./sistem/storage/storage.md)

### 🧑‍💼 Umum

- [Daerah](./umum/daerah/daerah.md)
- [SKPD](./umum/skpd/skpd.md)
- [Pangkat Golongan](./umum/pangkat-golongan/pangkat-golongan.md)
- [Pegawai](./umum/pegawai/pegawai.md)
- [Kop Surat](./umum/kop-surat/kop-surat.md)
- [Penomoran (Counter)](./umum/penomoran/penomoran.md)
- [Klasifikasi Surat](./umum/klasifikasi-surat/klasifikasi-surat.md)
- [Surat Keluar](./umum/surat-keluar/surat-keluar.md)
- [Perjalanan Dinas](./umum/perjalanan-dinas/perjalanan-dinas.md)
- [Presensi](./umum/presensi/presensi.md)

### 💰 Perencanaan

- [Akun Perencanaan](./perencanaan/akun/akun.md)
- [Tahapan Perencanaan](./perencanaan/tahapan/tahapan.md)
- [Jadwal RKA](./perencanaan/rka-jadwal/rka-jadwal.md)
- [RKA SKPD](./perencanaan/rka-skpd/rka-skpd.md)
- [RKA Kegiatan](./perencanaan/rka-kegiatan/rka-kegiatan.md)
- [RKA Sub Kegiatan](./perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.md)
  - [RKA Sub Kegiatan Rinci](./perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.md)
  - [Kelompok Rincian RKA Sub Kegiatan](./perencanaan/rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.md)
  - [Keterangan Rincian RKA Sub Kegiatan](./perencanaan/rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.md)
  - [RKA Laporan](./perencanaan/rka-laporan/rka-laporan.md)
- [RKA Pembiayaan](./perencanaan/rka-pembiayaan/rka-pembiayaan.md)
- [RKA Pendapatan](./perencanaan/rka-pendapatan/rka-pendapatan.md)
- [TAPD](./perencanaan/tapd/tapd.md)
- [Satuan Perencanaan](./perencanaan/satuan/satuan.md)
- [Standar Harga](./perencanaan/standar-harga/standar-harga.md)
- [Sumber Dana](./perencanaan/sumber-dana/sumber-dana.md)

### 💵 Keuangan

- [RAK](./keuangan/rak/rak.md)
- [SPJ](./keuangan/spj/spj.md)

### 🛠️ Layanan

- [Pengaduan](./layanan/pengaduan/pengaduan.md)

### 🔄 SIPD Sync

- [SIPD Sync Bridge](./sipd-sync/sipd-sync.md)

## Error Handling

- [Common API Error Responses](./common-errors.md)

## General Notes

0. **API Documentation Rules**: Follow the [documentation standards](./rules.md).
1. **Authentication**: Use the `Authorization: Bearer <token>` header or ensure an active session cookie.
2. **Pagination**: All list endpoints support `page` and `limit`.
3. **Error States**:

-  `400`: Validation error (check `message` and `fieldErrors` / `formErrors` objects).
-  `401`: Unauthorized / Not logged in.
-  `403`: Forbidden / Access denied (Insufficient Role).
-  `404`: Data not found.
