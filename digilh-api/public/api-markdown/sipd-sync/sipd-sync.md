# SIPD Sync Bridge

**Base URL**: `/sipd-sync`

Modul sinkronisasi terpusat untuk mengimpor dan memperbarui data dari SIPD (Sistem Informasi Pemerintahan Daerah) ke database DigiLH.

---

## 1. Status Sync

**Endpoint**: `GET /sipd-sync/status`  
**Description**: Cek status modul sinkronisasi SIPD, versi aktif, dan daftar modul yang didukung.  
**Auth**: Requires authentication.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"status": "ok",
	"version": "1.0.0",
	"timestamp": "2026-08-29T15:00:00.000Z",
	"modules": [
		"jadwal",
		"keuangan/dpa-register",
		"keuangan/rak",
		"keuangan/rak-skpd",
		"keuangan/spj",
		"perencanaan/akun",
		"perencanaan/satuan",
		"perencanaan/sumber-dana",
		"perencanaan/standar-harga",
		"perencanaan/tahapan",
		"perencanaan/rka/skpd",
		"perencanaan/rka/kegiatan",
		"perencanaan/rka/sub-kegiatan",
		"perencanaan/rka/sub-kegiatan/rinci-ket",
		"perencanaan/rka/sub-kegiatan/rinci-kel",
		"perencanaan/rka/sub-kegiatan/rinci",
		"perencanaan/rka/pembiayaan",
		"perencanaan/rka/pendapatan",
		"umum/daerah",
		"umum/skpd"
	]
}
```

---

## 2. Sync Modul Perencanaan & Keuangan

Semua endpoint sinkronisasi menggunakan metode `PATCH` dan menerima payload array objek dari SIPD:

| Modul                  | Endpoint                                                  | Deskripsi                                 |
| :--------------------- | :-------------------------------------------------------- | :---------------------------------------- |
| **Jadwal**             | `PATCH /sipd-sync/jadwal`                                 | Sinkronisasi jadwal penganggaran SIPD     |
| **DPA Register**       | `PATCH /sipd-sync/keuangan/dpa-register`                  | Sinkronisasi nomor DPA register           |
| **RAK**                | `PATCH /sipd-sync/keuangan/rak`                           | Sinkronisasi RAK rincian belanja          |
| **RAK SKPD**           | `PATCH /sipd-sync/keuangan/rak-skpd`                      | Sinkronisasi RAK level SKPD               |
| **SPJ**                | `PATCH /sipd-sync/keuangan/spj`                           | Sinkronisasi buku kas umum / SPJ          |
| **Akun**               | `PATCH /sipd-sync/perencanaan/akun`                       | Sinkronisasi bagan akun standar (BAS)     |
| **Satuan**             | `PATCH /sipd-sync/perencanaan/satuan`                     | Sinkronisasi satuan ukuran                |
| **Sumber Dana**        | `PATCH /sipd-sync/perencanaan/sumber-dana`                | Sinkronisasi sumber pendanaan             |
| **Standar Harga**      | `PATCH /sipd-sync/perencanaan/standar-harga`              | Sinkronisasi SSH / SBU / HSPK / ASB       |
| **Tahapan**            | `PATCH /sipd-sync/perencanaan/tahapan`                    | Sinkronisasi tahapan penganggaran         |
| **RKA SKPD**           | `PATCH /sipd-sync/perencanaan/rka/skpd`                   | Sinkronisasi RKA SKPD                     |
| **RKA Kegiatan**       | `PATCH /sipd-sync/perencanaan/rka/kegiatan`               | Sinkronisasi kegiatan RKA                 |
| **RKA Sub Kegiatan**   | `PATCH /sipd-sync/perencanaan/rka/sub-kegiatan`           | Sinkronisasi sub kegiatan RKA             |
| **RKA Rinci Ket**      | `PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/rinci-ket` | Sinkronisasi keterangan rincian RKA       |
| **RKA Rinci Kel**      | `PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/rinci-kel` | Sinkronisasi kelompok rincian RKA         |
| **RKA Sub Giat Rinci** | `PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/rinci`     | Sinkronisasi item rincian belanja RKA     |
| **RKA Pembiayaan**     | `PATCH /sipd-sync/perencanaan/rka/pembiayaan`             | Sinkronisasi rincian pembiayaan RKA       |
| **RKA Pendapatan**     | `PATCH /sipd-sync/perencanaan/rka/pendapatan`             | Sinkronisasi rincian pendapatan RKA       |
| **Daerah**             | `PATCH /sipd-sync/umum/daerah`                            | Sinkronisasi wilayah administratif daerah |
| **SKPD**               | `PATCH /sipd-sync/umum/skpd`                              | Sinkronisasi unit kerja / SKPD            |

### Errors

- `400 Bad Request`: Validation error on request body
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `422 Unprocessable Entity`: Data referensi wajib tidak ditemukan (`RKA_SUB_GIAT_NOT_FOUND` pada `RKA Sub Giat Rinci`)
- `500 Internal Server Error`: Server-side failure
