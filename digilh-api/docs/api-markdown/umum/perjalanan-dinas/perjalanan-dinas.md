# Umum Perjalanan Dinas

**Base URL**: /umum/surat/perjalanan-dinas

## Schema Definitions

### Pelaksana (Object)

| Property       | Type             | Required | Description                         |
| :------------- | :--------------- | :------: | :---------------------------------- |
| `nomorUrut`    | `number`         |    No    | Sequence number (default: 0)        |
| `jenisPegawai` | `enum`           | **Yes**  | `PNS` \| `PPPK` \| `NON_ASN`        |
| `nama`         | `string`         | **Yes**  | Full name with title                |
| `nip`          | `string \| null` |    No    | Employee ID (if ASN)                |
| `pangkatGol`   | `string \| null` |    No    | Rank/Grade code (e.g., `IV/c`)      |
| `jabatan`      | `string`         | **Yes**  | Position                            |
| `unitKerja`    | `string`         | **Yes**  | Work Unit name                      |
| `tanggalLahir` | `date \| null`   |    No    | `YYYY-MM-DD`                        |
| `keterangan`   | `string \| null` |    No    | Additional notes                    |
| `isPengikut`   | `number`         |    No    | 1 for follower, 0 for main executor |
| `pegawaiId`    | `uuid \| null`   |    No    | Associated Employee ID              |

---

## 1. List Perjalanan Dinas

**Endpoint**: `GET /umum/surat/perjalanan-dinas`
**Description**: Retrieve a paginated list of Perjalanan Dinas records.
**Auth**: Requires `perjalanan_dinas: list` permission.

### Query Parameters

| Field    | Type               | Required | Description                        |
| :------- | :----------------- | :------: | :--------------------------------- |
| `page`   | `integer`          |    No    | Current page number (default: 1)   |
| `limit`  | `integer`          |    No    | Items per page (default: 10)       |
| `search` | `string`           |    No    | Search by tujuan or nama pelaksana |
| `status` | `integer \| array` |    No    | Filter by status code(s)           |
| `skpdId` | `uuid \| array`    |    No    | Filter by SKPD ID(s)               |
| `tahun`  | `integer`          |    No    | Filter by Tahun Anggaran           |
| `sort`   | `string \| array`  |    No    | Sort fields                        |

### Errors

- `400 Bad Request`: Validation error on request input:
- `query` → invalid or missing query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"items": [
		{
			"id": "uuid",
			"status": 1,
			"withSpd": 0,
			"tanggal": "2026-04-07",
			"tanggalBerangkat": "2026-04-08",
			"tempatTujuan": "Tujuan A",
			"maksudPd": "Maksud",
			"updatedBy": "uuid",
			"isLanjutan": 0,
			"spdStatus": null,
			"maksudPdLanjutan": null
		}
	],
	"meta": {
		"total": 50,
		"totalPages": 5,
		"currentPage": 1,
		"nextPage": 2,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Perjalanan Dinas Detail

**Endpoint**: `GET /umum/surat/perjalanan-dinas/:id`
**Description**: Get detailed information about a specific Perjalanan Dinas record.
**Auth**: Requires `perjalanan_dinas: get` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"isLanjutan": 0,
	"withSpd": 0,
	"tingkatPd": "string",
	"maksudPd": "string",
	"maksudPdLanjutan": null,
	"tahun": 2026,
	"tanggalBerangkat": "2026-04-08",
	"tanggalPulang": "2026-04-10",
	"jumlahHari": 3,
	"alatAngkut": "string",
	"tempatBerangkat": "string",
	"tempatTujuan": "string",
	"kopSuratId": "uuid",
	"tanggal": "2026-04-07",
	"namaTtd": "string",
	"jabatanTtd": "string",
	"pangkatTtd": "string",
	"nipTtd": "string",
	"tempatTtd": "string",
	"pegawaiTtdId": "uuid",
	"klasifikasiId": "uuid",
	"noTemplate": "string",
	"noUrut": 1,
	"penomoranId": "uuid",
	"status": 1,
	"spdKopSuratId": null,
	"spdTanggal": null,
	"spdNamaTtd": null,
	"spdJabatanTtd": null,
	"spdPangkatTtd": null,
	"spdNipTtd": null,
	"spdTempatTtd": null,
	"spdPegawaiTtdId": null,
	"kodeRekening": null,
	"subBlId": null,
	"skpdId": "uuid",
	"unitId": "uuid",
	"akunId": null,
	"spdKlasifikasiId": null,
	"spdNoTemplate": null,
	"spdNoUrut": 0,
	"spdPenomoranId": null,
	"spdStatus": null,
	"pelaksana": [
		{
			"id": "uuid",
			"nama": "string",
			"nip": null,
			"jabatan": "string",
			"keterangan": null,
			"tanggalLahir": null,
			"nomorUrut": 0,
			"pangkatGol": null,
			"unitKerja": "string",
			"isPengikut": 0,
			"jenisPegawai": "PNS",
			"pegawaiId": null,
			"pangkatGolongan": null
		}
	],
	"dasar": [{ "dasar": "string" }],
	"tujuan": [{ "tujuan": "string" }],
	"pegawaiTtd": { "nama": "Admin", "nip": "198001012005011001" },
	"spdPegawaiTtd": { "nama": "Admin", "nip": "198001012005011001" },
	"kopSurat": {
		"id": "uuid",
		"nama": "Kop A",
		"jenis": 1,
		"status": 1,
		"topBaris1": "Pemerintah Kabupaten X"
	},
	"spdKopSurat": {
		"id": "uuid",
		"nama": "Kop A",
		"jenis": 1,
		"status": 1,
		"topBaris1": "Pemerintah Kabupaten X"
	},
	"klasifikasi": { "kode": "090", "nama": "Perjalanan Dinas" },
	"spdKlasifikasi": { "kode": "090", "nama": "Perjalanan Dinas" },
	"penomoran": { "nama": "Penomoran DLH", "nomorUrut": 1 },
	"spdPenomoran": { "id": "uuid", "nama": "Penomoran DLH", "nomorUrut": 5 },
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 3. Create Perjalanan Dinas

**Endpoint**: `POST /umum/surat/perjalanan-dinas`
**Description**: Create a new Perjalanan Dinas record.
**Auth**: Requires `perjalanan_dinas: create` permission### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field              | Type             | Required | Description                              |
| :----------------- | :--------------- | :------: | :--------------------------------------- |
| `isLanjutan`       | `number`         |    No    | 1 for continued travel (default: 0)      |
| `maksudPdLanjutan` | `string \| null` |    No    | Purpose for continued travel             |
| `withSpd`          | `number`         |    No    | 1 if requires SPD (default: 0)           |
| `tingkatPd`        | `string`         | **Yes**  | Travel level                             |
| `maksudPd`         | `string`         | **Yes**  | Purpose of travel                        |
| `tahun`            | `number`         |    No    | Tahun anggaran (Default: Tahun berjalan) |
| `tanggalBerangkat` | `date`           | **Yes**  | `YYYY-MM-DD`                             |
| `tanggalPulang`    | `date`           | **Yes**  | `YYYY-MM-DD`                             |
| `jumlahHari`       | `number`         | **Yes**  | Total days                               |
| `alatAngkut`       | `string`         | **Yes**  | Transport method                         |
| `tempatBerangkat`  | `string`         | **Yes**  | Starting city                            |
| `tempatTujuan`     | `string`         | **Yes**  | Destination city                         |
| `kopSuratId`       | `uuid \| null`   |    No    | Kop Surat ID                             |
| `tanggal`          | `date`           | **Yes**  | Surat Date (`YYYY-MM-DD`)                |
| `namaTtd`          | `string`         | **Yes**  | Signatory Name                           |
| `jabatanTtd`       | `string`         | **Yes**  | Signatory Position                       |
| `pangkatTtd`       | `string`         | **Yes**  | Signatory Rank                           |
| `nipTtd`           | `string`         | **Yes**  | Signatory NIP                            |
| `tempatTtd`        | `string`         | **Yes**  | Signatory Place                          |
| `pegawaiTtdId`     | `uuid`           | **Yes**  | Signatory Employee ID                    |
| `klasifikasiId`    | `uuid`           | **Yes**  | Classification ID                        |
| `noTemplate`       | `string \| null` |    No    | Document number template                 |
| `noUrut`           | `number`         |    No    | Sequence number (default: 0)             |
| `penomoranId`      | `uuid`           | **Yes**  | Penomoran ID                             |
| `spdPenomoranId`   | `uuid \| null`   |    No    | SPD Penomoran ID                         |
| `skpdId`           | `uuid`           | **Yes**  | SKPD ID                                  |
| `pelaksana`        | `Pelaksana[]`    | **Yes**  | List of executors                        |
| `dasar`            | `string[]`       | **Yes**  | List of legal basis                      |
| `tujuan`           | `string[]`       | **Yes**  | List of travel destinations              |
| `spdStatus`        | `number`         |    No    | Default: 1 (Lapor)                       |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (201 Created)
```json
{
	"id": "uuid",
	"isLanjutan": 0,
	"withSpd": 0,
	"tingkatPd": "string",
	"maksudPd": "string",
	"maksudPdLanjutan": null,
	"tahun": 2026,
	"tanggalBerangkat": "2026-04-08",
	"tanggalPulang": "2026-04-10",
	"jumlahHari": 3,
	"alatAngkut": "string",
	"tempatBerangkat": "string",
	"tempatTujuan": "string",
	"kopSuratId": "uuid",
	"tanggal": "2026-04-07",
	"namaTtd": "string",
	"jabatanTtd": "string",
	"pangkatTtd": "string",
	"nipTtd": "string",
	"tempatTtd": "string",
	"pegawaiTtdId": "uuid",
	"klasifikasiId": "uuid",
	"noTemplate": "string",
	"noUrut": 1,
	"penomoranId": "uuid",
	"status": 1,
	"spdKopSuratId": null,
	"spdTanggal": null,
	"spdNamaTtd": null,
	"spdJabatanTtd": null,
	"spdPangkatTtd": null,
	"spdNipTtd": null,
	"spdTempatTtd": null,
	"spdPegawaiTtdId": null,
	"kodeRekening": null,
	"subBlId": null,
	"skpdId": "uuid",
	"unitId": "uuid",
	"akunId": null,
	"spdKlasifikasiId": null,
	"spdNoTemplate": null,
	"spdNoUrut": 0,
	"spdPenomoranId": null,
	"spdStatus": null,
	"pelaksana": [],
	"dasar": [],
	"tujuan": [],
	"pegawaiTtd": { "nama": "Admin", "nip": "198001012005011001" },
	"spdPegawaiTtd": { "nama": "Admin", "nip": "198001012005011001" },
	"kopSurat": {
		"id": "uuid",
		"nama": "Kop A",
		"jenis": 1,
		"status": 1,
		"topBaris1": "Pemerintah Kabupaten X"
	},
	"spdKopSurat": {
		"id": "uuid",
		"nama": "Kop A",
		"jenis": 1,
		"status": 1,
		"topBaris1": "Pemerintah Kabupaten X"
	},
	"klasifikasi": { "kode": "090", "nama": "Perjalanan Dinas" },
	"spdKlasifikasi": { "kode": "090", "nama": "Perjalanan Dinas" },
	"penomoran": { "nama": "Penomoran DLH", "nomorUrut": 1 },
	"spdPenomoran": { "id": "uuid", "nama": "Penomoran DLH", "nomorUrut": 5 },
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 4. Update Perjalanan Dinas

**Endpoint**: `PATCH /umum/surat/perjalanan-dinas/:id`
**Description**: Update existing Perjalanan Dinas record.
**Auth**: Requires `perjalanan_dinas: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status fields (`status`, `spdStatus`) with other business fields will cause a `400 Bad Request`.

#### Option A: Status Update

You can update `status`, `spdStatus`, or both.

| Field       | Type      | Required | Description          |
| :---------- | :-------- | :------: | :------------------- |
| `status`    | `integer` |    No    | New main status code |
| `spdStatus` | `integer` |    No    | New SPD status code  |

#### Option B: Data Update

All business fields from Create are optional. At least one must be provided. `status` and `spdStatus` cannot be included in this object.
This includes all `spd*` fields, `isLanjutan`, `maksudPdLanjutan`, etc.

### Errors

- `400 Bad Request`: Validation error on request input:
- `body` → invalid JSON or missing/invalid fields
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat diubah karena Surat Tugas atau SPD sudah diregister (status terdaftar/registered atau lebih tinggi).
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"isLanjutan": 0,
	"withSpd": 0,
	"tingkatPd": "string",
	"maksudPd": "string",
	"maksudPdLanjutan": null,
	"tahun": 2026,
	"tanggalBerangkat": "2026-04-08",
	"tanggalPulang": "2026-04-10",
	"jumlahHari": 3,
	"alatAngkut": "string",
	"tempatBerangkat": "string",
	"tempatTujuan": "string",
	"kopSuratId": "uuid",
	"tanggal": "2026-04-07",
	"namaTtd": "string",
	"jabatanTtd": "string",
	"pangkatTtd": "string",
	"nipTtd": "string",
	"tempatTtd": "string",
	"pegawaiTtdId": "uuid",
	"klasifikasiId": "uuid",
	"noTemplate": "string",
	"noUrut": 1,
	"penomoranId": "uuid",
	"status": 1,
	"spdKopSuratId": null,
	"spdTanggal": null,
	"spdNamaTtd": null,
	"spdJabatanTtd": null,
	"spdPangkatTtd": null,
	"spdNipTtd": null,
	"spdTempatTtd": null,
	"spdPegawaiTtdId": null,
	"kodeRekening": null,
	"subBlId": null,
	"skpdId": "uuid",
	"unitId": "uuid",
	"akunId": null,
	"spdKlasifikasiId": null,
	"spdNoTemplate": null,
	"spdNoUrut": 0,
	"spdPenomoranId": null,
	"spdStatus": null,
	"pelaksana": [],
	"dasar": [],
	"tujuan": [],
	"pegawaiTtd": { "nama": "Admin", "nip": "198001012005011001" },
	"spdPegawaiTtd": { "nama": "Admin", "nip": "198001012005011001" },
	"kopSurat": {
		"id": "uuid",
		"nama": "Kop A",
		"jenis": 1,
		"status": 1,
		"topBaris1": "Pemerintah Kabupaten X"
	},
	"spdKopSurat": {
		"id": "uuid",
		"nama": "Kop A",
		"jenis": 1,
		"status": 1,
		"topBaris1": "Pemerintah Kabupaten X"
	},
	"klasifikasi": { "kode": "090", "nama": "Perjalanan Dinas" },
	"spdKlasifikasi": { "kode": "090", "nama": "Perjalanan Dinas" },
	"penomoran": { "nama": "Penomoran DLH", "nomorUrut": 1 },
	"spdPenomoran": { "id": "uuid", "nama": "Penomoran DLH", "nomorUrut": 5 },
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 5. Delete Perjalanan Dinas

**Endpoint**: `DELETE /umum/surat/perjalanan-dinas/:id`
**Description**: Permanently delete a Perjalanan Dinas record.
**Auth**: Requires `perjalanan_dinas: delete` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena Surat Tugas atau SPD sudah diregister (status terdaftar/registered atau lebih tinggi).
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "deleted": true }
```

---

## 6. Report by Pelaksana (Executor)

**Endpoint**: `GET /umum/surat/perjalanan-dinas/report/pelaksana`
**Description**: Get summary report grouped by employee.
**Auth**: Requires `perjalanan_dinas: list` permission.

### Query Parameters

| Parameter      | Type               | Required | Description              |
| :------------- | :----------------- | :------: | :----------------------- |
| `tanggalMulai` | `date`             | **Yes**  | `YYYY-MM-DD`             |
| `tanggalAkhir` | `date`             | **Yes**  | `YYYY-MM-DD`             |
| `status`       | `integer \| array` |    No    | Filter by status code(s) |
| `skpdId`       | `uuid \| array`    |    No    | Filter by SKPD ID(s)     |

### Errors

- `400 Bad Request`: Validation error on request input:
- `query` → invalid or missing query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"items": [
		{
			"pegawaiId": "uuid",
			"nama": "string",
			"nip": "string",
			"jabatan": "string",
			"unitKerja": "string",
			"totalPerjalanan": 5,
			"totalHari": 15,
			"totalPerRekening": [{ "kodeRekening": "5.1.02", "jumlah": 5 }]
		}
	]
}
```

---

## 7. Count Perjalanan Dinas

**Endpoint**: `GET /umum/surat/perjalanan-dinas/count`
**Description**: Get the total number of Perjalanan Dinas records matching the filters.
**Auth**: Requires `perjalanan_dinas: list` permission.

### Query Parameters

| Field    | Type               | Required | Description                        |
| :------- | :----------------- | :------: | :--------------------------------- |
| `search` | `string`           |    No    | Search by tujuan or nama pelaksana |
| `status` | `integer \| array` |    No    | Filter by status code(s)           |
| `unitId` | `uuid`             |    No    | Filter by Unit ID                  |
| `skpdId` | `uuid \| array`    |    No    | Filter by SKPD ID(s)               |
| `tahun`  | `integer`          |    No    | Filter by Tahun Anggaran           |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "count": 50 }
```

---

## 8. Register / Unregister Perjalanan Dinas

**Endpoint**: `POST /umum/surat/perjalanan-dinas/:id/register`
**Description**: Register (book) or unregister (revoke booking) a number for Surat Perintah Tugas (ST) and/or Surat Perjalanan Dinas (SPD).
**Auth**: Requires `perjalanan_dinas: register` permission.

### Request Body (JSON)

| Field          | Type     | Required | Description                                                                                                 |
| :------------- | :------- | :------: | :---------------------------------------------------------------------------------------------------------- |
| `documentType` | `string` |    No    | Specifying which document to process: `st` or `spd`. If omitted, processes both ST and SPD (if applicable). |
| `action`       | `string` |    No    | Specifying the action: `register` or `unregister`. Defaults to `register`.                                  |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON fields
  - `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Business logic error (e.g., backdated registration, duplicate registration, overlapping executors, or trying to unregister non-registered document, or not unregistering the latest number first)
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
- Returns the updated Perjalanan Dinas object.

---

## 9. Report Pelaksana

**Endpoint**: `GET /umum/surat/perjalanan-dinas/report/pelaksana`
**Description**: Retrieve a summary report of Perjalanan Dinas activities grouped by individual executors within a specific date range.
**Auth**: Requires `perjalanan_dinas: list` permission.

### Query Parameters

| Field          | Type               | Required | Description                      |
| :------------- | :----------------- | :------: | :------------------------------- |
| `tanggalMulai` | `date`             | **Yes**  | Start date filter (`YYYY-MM-DD`) |
| `tanggalAkhir` | `date`             | **Yes**  | End date filter (`YYYY-MM-DD`)   |
| `status`       | `integer \| array` |    No    | Filter by status code(s)         |
| `skpdId`       | `uuid`             |    No    | Filter by SKPD ID                |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"items": [
		{
			"pegawaiId": "uuid",
			"nama": "Nama Pegawai",
			"nip": "199001012015011001",
			"jabatan": "Pranata Komputer",
			"unitKerja": "Bidang Informatika",
			"totalPerjalanan": 5,
			"totalHari": 12,
			"totalPerRekening": [{ "kodeRekening": "5.1.02.04.01.0001", "jumlah": 2500000 }]
		}
	]
}
```

---

## 10. Check Pelaksana Overlap

**Endpoint**: `GET /umum/surat/perjalanan-dinas/pelaksana`
**Description**: Check employee travel overlap/availability for specific dates.
**Auth**: Requires `perjalanan_dinas: list` permission.

### Query Parameters

| Field              | Type            | Required | Description                                                    |
| :----------------- | :-------------- | :------: | :------------------------------------------------------------- |
| `pegawaiIds`       | `uuid \| array` |    No    | Employee ID(s) to check                                        |
| `tanggalBerangkat` | `date`          | **Yes**  | Travel start date (`YYYY-MM-DD`)                               |
| `tanggalPulang`    | `date`          | **Yes**  | Travel end date (`YYYY-MM-DD`)                                 |
| `excludeId`        | `uuid`          |    No    | Perjalanan Dinas ID to exclude from check (useful for updates) |
| `onlyRegistered`   | `boolean`       |    No    | Only check against registered ST/SPD (default: true)           |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"items": [
		{
			"pegawaiId": "uuid",
			"nama": "Nama Pegawai",
			"maksudPd": "Koordinasi Teknis",
			"tanggalBerangkat": "2026-04-08",
			"tanggalPulang": "2026-04-10",
			"status": 20,
			"spdStatus": 0
		}
	]
}
```

---

## 11. Get / Generate Hasil Perjalanan Dinas

**Endpoint**: `GET /umum/surat/perjalanan-dinas/hasil/{id}`
**Description**: Retrieve existing narrative result points or generate them using Google Gemini AI if not yet generated.
**Auth**: Requires `perjalanan_dinas: get` permission.

### Path Parameters

| Field | Type   | Required | Description         |
| :---- | :----- | :------: | :------------------ |
| `id`  | `uuid` | **Yes**  | Perjalanan Dinas ID |

### Errors

- `400 Bad Request`: Validation error on parameter `id`
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Perjalanan Dinas tidak ditemukan
- `500 Internal Server Error`: Server-side failure / AI service configuration error
- `502 Bad Gateway`: AI generation failure / invalid response from AI service

### Response

- Success response (200 OK)
```json
{
	"hasilPd": [
		"Terlaksananya koordinasi teknis pelaksanaan program kebersihan dan lingkungan di wilayah tujuan.",
		"Telah dilakukannya peninjauan langsung kondisi lapangan sesuai dengan surat tugas.",
		"Tersusunnya bahan laporan evaluasi tindak lanjut bagi Kepala Dinas Lingkungan Hidup."
	]
}
```

---

## 12. Rekapitulasi Perjalanan Dinas

Endpoint: `GET /umum/surat/perjalanan-dinas/rekap`
Description: Retrieve a recapitulation of Perjalanan Dinas grouped by executor for a specific SKPD and year, with optional date range, employee, and status filters.
Auth: Requires `perjalanan_dinas: list` permission.

### Query Parameters

| Field          | Type                   | Required | Description                                                                          |
| :------------- | :--------------------- | :------: | :----------------------------------------------------------------------------------- |
| `skpdId`       | `uuid`                 |   Yes    | SKPD ID (UUIDv7)                                                                     |
| `tahun`        | `integer`              |   Yes    | Tahun anggaran                                                                       |
| `tanggalMulai` | `date`                 |    No    | Tanggal mulai filter overlap (`YYYY-MM-DD`, wajib berpasangan dengan `tanggalAkhir`) |
| `tanggalAkhir` | `date`                 |    No    | Tanggal akhir filter overlap (`YYYY-MM-DD`, wajib berpasangan dengan `tanggalMulai`) |
| `pegawaiId`    | `uuid`                 |    No    | Pegawai ID (UUIDv7)                                                                  |
| `status`       | `integer \| integer[]` |    No    | Filter status surat tugas; jika tidak dikirim mengembalikan seluruh status           |

### Errors

- 400 Bad Request: Validation error on query parameters.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.

### Response

- Success response (200 OK)
```json
{
	"items": [
		{
			"pegawaiId": "01950000-0000-7000-8000-000000000001",
			"nama": "Budi Santoso",
			"nip": "199001012015011001",
			"jabatan": "Analis Lingkungan Hidup",
			"pangkatGol": "III/b",
			"jenisPegawai": "PNS",
			"totalPerjalanan": 1,
			"totalHari": 3,
			"perjalanan": [
				{
					"id": "01950000-0000-7000-8000-000000000002",
					"nomorSt": "090/12/DLH/XII/2026",
					"nomorSpd": "090/12/SPD/DLH/XII/2026",
					"tanggalSt": "2026-12-01",
					"maksudPd": "Koordinasi Pengelolaan Limbah B3",
					"tempatTujuan": "Kupang",
					"tanggalBerangkat": "2026-12-02",
					"tanggalPulang": "2026-12-04",
					"jumlahHari": 3,
					"kodeRekening": "5.1.02.04.01.0001",
					"isPengikut": 0
				}
			]
		}
	]
}
```
