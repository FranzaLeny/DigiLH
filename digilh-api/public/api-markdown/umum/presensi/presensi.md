# Umum Presensi

**Base URL**: `/umum/presensi`

---

## I. PENGATURAN PRESENSI

### 1. List Pengaturan Presensi

**Endpoint**: `GET /umum/presensi/pengaturan`  
**Description**: Mengambil daftar pengaturan presensi.  
**Auth**: Requires `presensi_pengaturan: list` permission.

#### Query Parameters

- `page` _(optional, integer)_: Halaman data.
- `limit` _(optional, integer)_: Jumlah data per halaman.
- `skpdId` _(optional, uuid)_: Filter berdasarkan SKPD.

#### Errors

- `401 Unauthorized`: Sesi kadaluarsa atau token tidak valid.
- `403 Forbidden`: Pengguna tidak memiliki hak akses.
- `500 Internal Server Error`: Kegagalan pada server.

#### Response (200 OK)

```json
{
	"items": [
		{
			"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
			"skpdId": "01904320-b4df-73bb-92e1-4549f2ad17fa",
			"latitude": "-6.200000",
			"longitude": "106.816666",
			"radius": 100,
			"jamMasuk": "08:00:00",
			"jamIstirahatMulai": "12:00:00",
			"jamIstirahatSelesai": "13:00:00",
			"jamPulang": "16:00:00",
			"status": 10,
			"tanggalMulai": "2026-01-01",
			"tanggalBerakhir": null,
			"createdAt": "2026-06-28T09:47:45.000Z",
			"updatedAt": "2026-06-28T09:47:45.000Z",
			"createdBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
			"updatedBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29"
		}
	],
	"total": 1,
	"limit": 10,
	"offset": 0
}
```

---

### 2. Get Detail Pengaturan Presensi

**Endpoint**: `GET /umum/presensi/pengaturan/:id`  
**Description**: Mengambil detail pengaturan presensi berdasarkan ID.  
**Auth**: Requires `presensi_pengaturan: list` permission.

#### Parameters

- `id` _(uuid, path)_: ID pengaturan presensi.

#### Errors

- `400 Bad Request`: ID bukan UUID v7 yang valid.
- `401 Unauthorized`: Sesi kadaluarsa atau token tidak valid.
- `403 Forbidden`: Pengguna tidak memiliki hak akses.
- `404 Not Found`: Pengaturan Presensi tidak ditemukan.

#### Response (200 OK)

```json
{
	"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
	"skpdId": "01904320-b4df-73bb-92e1-4549f2ad17fa",
	"latitude": "-6.200000",
	"longitude": "106.816666",
	"radius": 100,
	"jamMasuk": "08:00:00",
	"jamIstirahatMulai": "12:00:00",
	"jamIstirahatSelesai": "13:00:00",
	"jamPulang": "16:00:00",
	"status": 10,
	"tanggalMulai": "2026-01-01",
	"tanggalBerakhir": null,
	"createdAt": "2026-06-28T09:47:45.000Z",
	"updatedAt": "2026-06-28T09:47:45.000Z",
	"createdBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
	"updatedBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
	"jadwalHarian": [
		{
			"hari": 5,
			"jamMasuk": "07:30:00",
			"jamPulang": "11:00:00",
			"jamIstirahatMulai": null,
			"jamIstirahatSelesai": null,
			"isLibur": 0
		},
		{
			"hari": 6,
			"jamMasuk": "00:00:00",
			"jamPulang": "00:00:00",
			"jamIstirahatMulai": null,
			"jamIstirahatSelesai": null,
			"isLibur": 1
		}
	],
	"skpd": {
		"id": "01904320-b4df-73bb-92e1-4549f2ad17fa",
		"nama": "DINAS LINGKUNGAN HIDUP",
		"kode": "SKPD-DLH"
	}
}
```

---

### 3. Create Pengaturan Presensi

**Endpoint**: `POST /umum/presensi/pengaturan`  
**Description**: Membuat pengaturan presensi baru (status awal selalu `DRAFT`).  
**Auth**: Requires `presensi_pengaturan: create` permission.

#### Request Body

```json
{
	"skpdId": "01904320-b4df-73bb-92e1-4549f2ad17fa",
	"latitude": "-6.200000",
	"longitude": "106.816666",
	"radius": 100,
	"tanggalMulai": "2026-01-01",
	"jamMasuk": "08:00:00",
	"jamIstirahatMulai": "12:00:00",
	"jamIstirahatSelesai": "13:00:00",
	"jamPulang": "16:00:00",
	"jadwalHarian": [
		{
			"hari": 5,
			"jamMasuk": "07:30:00",
			"jamPulang": "11:00:00",
			"jamIstirahatMulai": null,
			"jamIstirahatSelesai": null,
			"isLibur": 0
		},
		{
			"hari": 6,
			"jamMasuk": "00:00:00",
			"jamPulang": "00:00:00",
			"jamIstirahatMulai": null,
			"jamIstirahatSelesai": null,
			"isLibur": 1
		}
	]
}
```

#### Errors

- `400 Bad Request`: Validasi input gagal.
- `401 Unauthorized`: Sesi kadaluarsa atau token tidak valid.
- `403 Forbidden`: Pengguna tidak memiliki hak akses.

#### Response (200 OK)

Mengembalikan detail pengaturan presensi yang baru dibuat (status = `0`).

---

### 4. Update Pengaturan Presensi

**Endpoint**: `PATCH /umum/presensi/pengaturan/:id`  
**Description**: Memperbarui data umum atau mengubah status pengaturan presensi.  
**Auth**: Requires `presensi_pengaturan: update` permission.

#### Parameters

- `id` _(uuid, path)_: ID pengaturan presensi.

#### Request Body

#### Request Body

Dapat mengirim sebagian field data (hanya jika status record saat ini adalah `DRAFT`). Termasuk properti opsional array `jadwalHarian`.
Untuk memperbarui status:

- Aktivasi: `{"status": 10}` (ACTIVE)
- Deaktivasi: `{"status": -10, "tanggalBerakhir": "YYYY-MM-DD"}` (INACTIVE)

#### Errors

- `400 Bad Request`: Validasi input gagal atau kombinasi status tidak sah.
- `401 Unauthorized`: Sesi kadaluarsa.
- `403 Forbidden`: Tidak memiliki hak akses.
- `409 Conflict`:
  - `TANGGAL_OVERLAP`: Rentang tanggal bertabrakan dengan pengaturan lain yang aktif/tidak aktif.
  - `DATA_ALREADY_EXISTS`: Pelanggaran constraint unik (misalnya, sudah ada record ACTIVE).

#### Response (200 OK)

Mengembalikan detail pengaturan presensi yang diperbarui.

---

### 5. Delete Pengaturan Presensi

**Endpoint**: `DELETE /umum/presensi/pengaturan/:id`  
**Description**: Menghapus pengaturan presensi (hanya berlaku jika status masih `DRAFT`).  
**Auth**: Requires `presensi_pengaturan: delete` permission.

#### Parameters

- `id` _(uuid, path)_: ID pengaturan presensi.

#### Errors

- `401 Unauthorized`: Sesi kadaluarsa.
- `403 Forbidden`: Tidak memiliki hak akses.
- `404 Not Found`: Pengaturan tidak ditemukan atau status sudah bukan `DRAFT`.

#### Response (200 OK)

```json
{ "message": "Pengaturan presensi berhasil dihapus" }
```

---

### 6. Get Active Pengaturan by SKPD

**Endpoint**: `GET /umum/presensi/pengaturan/skpd`  
**Description**: Mengambil pengaturan presensi aktif untuk SKPD tertentu.  
**Auth**: Requires `presensi_pengaturan: list` permission.

#### Query Parameters

- `skpdId` _(uuid)_: ID SKPD.

#### Response (200 OK)

Mengembalikan objek detail pengaturan presensi (status = `10`).

---

### 7. Get Pegawai in Pengaturan

**Endpoint**: `GET /umum/presensi/pengaturan/:id/pegawai`  
**Description**: Mengambil daftar pegawai yang terdaftar dalam pengaturan presensi tersebut.  
**Auth**: Requires `presensi_pengaturan: list` permission.

#### Parameters

- `id` _(uuid, path)_: ID pengaturan presensi.

#### Response (200 OK)

```json
{
	"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
	"presensiPegawai": [
		{
			"id": "uuid",
			"pegawaiId": "uuid",
			"nomorUrut": 1,
			"jenisKelamin": "L",
			"nama": "Nama Pegawai",
			"nip": "1990...",
			"status": 10
		}
	]
}
```

---

### 8. Upsert Pegawai in Pengaturan

**Endpoint**: `PUT /umum/presensi/pengaturan/:id/pegawai`  
**Description**: Menambahkan, memperbarui, atau menghapus anggota pegawai pada pengaturan presensi.  
**Auth**: Requires `presensi_pengaturan: update` permission.

#### Parameters

- `id` _(uuid, path)_: ID pengaturan presensi.

#### Request Body

```json
{
	"presensiPegawai": [
		{
			"pegawaiId": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
			"nomorUrut": 1, // Berikan 0 untuk menghapus dari pengaturan
			"isNew": true
		}
	]
}
```

#### Response (200 OK)

```json
{ "message": "Anggota presensi berhasil diperbarui" }
```

---

## II. LOG PRESENSI

### 9. List Log Presensi

**Endpoint**: `GET /umum/presensi/log`  
**Description**: Mengambil daftar log presensi.  
**Auth**: Requires `presensi_log: list` permission. Pegawai biasa akan otomatis terfilter hanya melihat log miliknya sendiri.

#### Query Parameters

_(Harus menyertakan `tanggal` ATAU pasangan `tanggalMulai` & `tanggalSelesai`)_

- `tanggal` _(optional, date YYYY-MM-DD)_
- `tanggalMulai` _(optional, date YYYY-MM-DD)_
- `tanggalSelesai` _(optional, date YYYY-MM-DD)_
- `skpdId` _(optional, uuid)_
- `pegawaiId` _(optional, uuid)_
- `tipe` _(optional, "masuk" | "pulang" | "mulai-istirahat" | "selesai-istirahat")_
- `status` _(optional, integer)_

#### Response (200 OK)

```json
{
	"items": [
		{
			"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
			"pegawaiId": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
			"tanggal": "2026-06-28",
			"tipe": "masuk",
			"waktu": "2026-06-28T07:05:00Z",
			"status": 11,
			"isLuarRadius": 0
		}
	]
}
```

---

### 10. Get Detail Log Presensi

**Endpoint**: `GET /umum/presensi/log/:id`  
**Description**: Mengambil detail log presensi berdasarkan ID.  
**Auth**: Requires `presensi_log: list` permission.

#### Parameters

- `id` _(uuid, path)_: ID log presensi.

#### Response (200 OK)

Mengembalikan objek detail log presensi lengkap beserta relasi pegawai.

---

### 11. Sync Log Presensi

**Endpoint**: `POST /umum/presensi/log`  
**Description**: Mengirimkan satu atau beberapa log presensi dari perangkat Mobile (mendukung sinkronisasi offline).  
**Auth**: Memerlukan session pegawai aktif.

#### Request Body

```json
{
	"logs": [
		{
			"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
			"pegawaiId": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
			"pengaturanId": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
			"tanggal": "2026-06-28",
			"tipe": "masuk",
			"waktu": "2026-06-28T07:05:00Z",
			"latitude": "-6.200000",
			"longitude": "106.816666",
			"fotoUrl": "https://...",
			"deviceId": "DEVICE-ID-IPHONE"
		}
	],
	"signature": "base64String...", // Signature SHA256 dari logs
	"apiKeyId": "uuid-api-key"
}
```

#### Errors

- `422 Unprocessable Entity`:
  - `INVALID_SIGNATURE`: Tanda tangan payload tidak valid.
  - `PEGAWAI_NOT_FOUND`: NIP user login tidak terhubung ke data pegawai.

#### Response (200 OK)

```json
{
	"synced": [
		{
			"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
			"status": 11,
			"isLuarRadius": 0,
			"keterangan": null
		}
	],
	"unSyncedIds": []
}
```

---

### 12. Verify Log Presensi

**Endpoint**: `PATCH /umum/presensi/log/:id/verifikasi`  
**Description**: Melakukan verifikasi (menerima atau menolak) log presensi pegawai.  
**Auth**: Requires `presensi_log: update` permission.

#### Request Body

```json
{
	"status": 5, // 5: ACCEPTED, 1: REJECTED
	"alasanPenolakan": "Foto buram atau tidak jelas" // Wajib diisi jika status = 1 (REJECTED)
}
```

#### Response (200 OK)

Mengembalikan objek detail log presensi yang diperbarui.

---

### 13. Cancel Verifikasi Log Presensi

**Endpoint**: `DELETE /umum/presensi/log/:id/verifikasi`  
**Description**: Membatalkan verifikasi log presensi (mengembalikan status ke `PENDING`).  
**Auth**: Requires `presensi_log: delete` permission.

#### Response (200 OK)

Mengembalikan objek detail log presensi yang diperbarui (status kembali ke `PENDING`).

---

### 14. Delete Log Presensi

**Endpoint**: `DELETE /umum/presensi/log/:id`  
**Description**: Menghapus log presensi (hanya bisa dilakukan jika status masih di bawah `ACTIVE` / `PENDING`).  
**Auth**: Requires `presensi_log: delete` permission.

#### Response (200 OK)

```json
{ "deleted": true }
```

---

### 15. Generate Presigned URL

**Endpoint**: `POST /umum/presensi/presigned-url`  
**Description**: Mendapatkan presigned URL S3/R2 untuk melakukan upload foto presensi secara langsung dari HP.  
**Auth**: Memerlukan session pegawai aktif.

#### Request Body

```json
{ "contentType": "image/jpeg", "tipePresensi": "masuk", "tanggal": "2026-06-28" }
```

#### Response (200 OK)

```json
{
	"uploadUrl": "https://r2.digilh.dev/...",
	"publicUrl": "https://r2.digilh.dev/...",
	"fileName": "2026-06-28-masuk.jpg"
}
```

---

## III. REPORT / LAPORAN

### 16. Report Harian

**Endpoint**: `GET /umum/presensi/report/harian`  
**Description**: Mengambil laporan harian presensi pegawai SKPD.  
**Auth**: Requires `presensi_log: list` permission.

#### Query Parameters

_(Wajib mengirimkan `skpdId` ATAU `pengaturanId`)_

- `skpdId` _(optional, uuid)_
- `pengaturanId` _(optional, uuid)_
- `tanggal` _(optional, YYYY-MM-DD)_: Jika kosong, default hari ini (+8 jam).

#### Response (200 OK)

Menggunakan detail pengaturan presensi, data SKPD, dan array `presensiPegawai` dengan data presensi harian (`masuk`, `pulang`, `mulaiIstirahat`, `selesaiIstirahat`, `jumlahJamKerja`, `jumlahJamEfektif`).

---

### 17. Report Bulanan

**Endpoint**: `GET /umum/presensi/report/bulanan`  
**Description**: Mengambil laporan bulanan presensi pegawai SKPD.  
**Auth**: Requires `presensi_log: list` permission.

#### Query Parameters

_(Wajib mengirimkan `skpdId` ATAU `pengaturanId`)_

- `skpdId` _(optional, uuid)_
- `pengaturanId` _(optional, uuid)_
- `bulan` _(optional, integer, 1-12)_: Default bulan saat ini.
- `tahun` _(optional, integer, 2000-2100)_: Default tahun saat ini.

#### Response (200 OK)

Mengembalikan detail pengaturan presensi, data SKPD, bulan, tahun, dan array `presensiPegawai` berisi log harian per tanggal selama bulan tersebut, dilengkapi rekapitulasi `jumlahPresensi` untuk masing-masing pegawai.

---

## IV. HARI LIBUR

### 18. List Hari Libur

**Endpoint**: `GET /umum/presensi/hari-libur`  
**Description**: Mengambil daftar hari libur.  
**Auth**: Requires `presensi_hari_libur: list` permission.

#### Query Parameters

- `page` _(optional, integer)_: Halaman data.
- `limit` _(optional, integer)_: Jumlah data per halaman.
- `tanggalMulai` _(optional, date YYYY-MM-DD)_: Filter tanggal mulai.
- `tanggalSelesai` _(optional, date YYYY-MM-DD)_: Filter tanggal selesai.

#### Errors

- `401 Unauthorized`: Sesi kadaluarsa atau token tidak valid.
- `403 Forbidden`: Pengguna tidak memiliki hak akses.

#### Response (200 OK)

```json
{
	"items": [
		{
			"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
			"tanggal": "2026-06-01",
			"nama": "Hari Lahir Pancasila",
			"tipe": "libur_nasional",
			"keterangan": "Libur Nasional",
			"dokumenUrl": null,
			"createdAt": "2026-06-28T09:47:45.000Z",
			"updatedAt": "2026-06-28T09:47:45.000Z",
			"createdBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
			"updatedBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29"
		}
	],
	"meta": {
		"total": 1,
		"totalPages": 1,
		"currentPage": 1,
		"nextPage": null,
		"prevPage": null,
		"limit": 10
	}
}
```

---

### 19. Get Detail Hari Libur

**Endpoint**: `GET /umum/presensi/hari-libur/:id`  
**Description**: Mengambil detail hari libur yang dikelompokkan berdasarkan ID.  
**Auth**: Requires `presensi_hari_libur: get` permission.

#### Parameters

- `id` _(uuid, path)_: ID hari libur.

#### Errors

- `400 Bad Request`: ID bukan UUID yang valid.
- `401 Unauthorized`: Sesi kadaluarsa.
- `404 Not Found`: Hari libur tidak ditemukan.

#### Response (200 OK)

```json
{
	"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
	"tanggal": ["2026-06-01", "2026-06-02"],
	"nama": "Hari Lahir Pancasila",
	"tipe": "libur_nasional",
	"keterangan": "Libur Nasional",
	"dokumenUrl": null,
	"createdAt": "2026-06-28T09:47:45.000Z",
	"updatedAt": "2026-06-28T09:47:45.000Z",
	"createdBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
	"updatedBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29"
}
```

---

### 20. Create Hari Libur

**Endpoint**: `POST /umum/presensi/hari-libur`  
**Description**: Membuat data hari libur baru. Satu `id` dapat digunakan bersama untuk beberapa tanggal berbeda.  
**Auth**: Requires `presensi_hari_libur: create` permission.

#### Request Body

```json
{
	"tanggal": ["2026-06-01", "2026-06-02"],
	"nama": "Hari Lahir Pancasila",
	"tipe": "libur_nasional",
	"keterangan": "Libur Nasional",
	"dokumenUrl": "https://..."
}
```

#### Errors

- `400 Bad Request`: Validasi input gagal.
- `401 Unauthorized`: Sesi kadaluarsa.
- `409 Conflict`: `DATA_ALREADY_EXISTS` - Duplikasi tanggal libur.

#### Response (201 Created)

Mengembalikan objek detail hari libur yang telah dikelompokkan.

---

### 21. Update Hari Libur

**Endpoint**: `PATCH /umum/presensi/hari-libur/:id`  
**Description**: Memperbarui metadata data hari libur untuk seluruh tanggal yang berkelompok pada ID tersebut.  
**Auth**: Requires `presensi_hari_libur: update` permission.

#### Parameters

- `id` _(uuid, path)_: ID hari libur kelompok.

#### Request Body

```json
{ "nama": "Pancasila Day", "tipe": "libur_nasional", "keterangan": "Hari Libur Nasional Terupdate" }
```

#### Response (200 OK)

Mengembalikan objek detail hari libur kelompok terupdate.

---

### 22. Delete Hari Libur

**Endpoint**: `DELETE /umum/presensi/hari-libur/:id`  
**Description**: Menghapus seluruh baris hari libur kelompok dengan ID tersebut.  
**Auth**: Requires `presensi_hari_libur: delete` permission.

#### Response (200 OK)

```json
{ "deleted": true }
```

---

## V. ABSEN

### 23. List Absen

**Endpoint**: `GET /umum/presensi/absen`  
**Description**: Mengambil daftar ketidakhadiran/absen pegawai.  
**Auth**: Requires `presensi_absen: listOwned` (pegawai hanya dapat melihat absen miliknya) atau `presensi_absen: list` (admin/verifikator melihat seluruh SKPD).

#### Query Parameters

- `page` _(optional, integer)_
- `limit` _(optional, integer)_
- `pegawaiId` _(optional, uuid)_
- `skpdId` _(optional, uuid)_
- `tanggalMulai` _(optional, date YYYY-MM-DD)_
- `tanggalSelesai` _(optional, date YYYY-MM-DD)_
- `tipe` _(optional, "cuti" | "sakit")_

#### Response (200 OK)

```json
{
	"items": [
		{
			"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
			"skpdId": "01904320-b4df-73bb-92e1-4549f2ad17fa",
			"pegawaiId": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
			"tanggal": "2026-06-05",
			"tipe": "cuti",
			"keterangan": "Cuti Tahunan",
			"dokumenUrl": null,
			"status": 5,
			"createdAt": "2026-06-28T09:47:45.000Z",
			"updatedAt": "2026-06-28T09:47:45.000Z",
			"createdBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
			"updatedBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29"
		}
	],
	"meta": {
		"total": 1,
		"totalPages": 1,
		"currentPage": 1,
		"nextPage": null,
		"prevPage": null,
		"limit": 10
	}
}
```

---

### 24. Get Detail Absen

**Endpoint**: `GET /umum/presensi/absen/:id`  
**Description**: Mengambil detail absen yang dikelompokkan berdasarkan ID.  
**Auth**: Requires `presensi_absen: getOwned` (untuk pegawai) atau `presensi_absen: get` (untuk admin).

#### Response (200 OK)

```json
{
	"id": "01904322-38b4-7d5a-8b83-a1cbb0b6c6cf",
	"skpdId": "01904320-b4df-73bb-92e1-4549f2ad17fa",
	"pegawaiId": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
	"tanggal": ["2026-06-05", "2026-06-06"],
	"tipe": "cuti",
	"keterangan": "Cuti Tahunan",
	"dokumenUrl": null,
	"status": 5,
	"createdAt": "2026-06-28T09:47:45.000Z",
	"updatedAt": "2026-06-28T09:47:45.000Z",
	"createdBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
	"updatedBy": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29"
}
```

---

### 25. Create Absen

**Endpoint**: `POST /umum/presensi/absen`  
**Description**: Mengajukan absen/ketidakhadiran baru untuk satu atau beberapa tanggal sekaligus.  
**Auth**: Requires `presensi_absen: createOwned` permission.

#### Request Body

```json
{
	"pegawaiId": "01904321-4f9e-71cb-8a4e-04f8e5f2cf29",
	"tanggal": ["2026-06-05", "2026-06-06"],
	"tipe": "cuti",
	"keterangan": "Cuti Tahunan",
	"dokumenUrl": "https://..."
}
```

#### Response (201 Created)

Mengembalikan objek detail absen kelompok.

---

### 26. Update Absen

**Endpoint**: `PATCH /umum/presensi/absen/:id`  
**Description**: Memperbarui data umum absen atau status persetujuan absen kelompok.  
**Auth**: Requires `presensi_absen: update` permission.

#### Response (200 OK)

Mengembalikan objek detail absen kelompok terupdate.

---

### 27. Delete Absen

**Endpoint**: `DELETE /umum/presensi/absen/:id`  
**Description**: Menghapus data absen kelompok dengan ID tersebut.  
**Auth**: Requires `presensi_absen: delete` permission.

#### Response (200 OK)

```json
{ "deleted": true }
```
