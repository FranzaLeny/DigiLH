# Umum Surat Keluar

**Base URL**: /umum/surat-keluar

## 1. List Surat Keluar

**Endpoint**: `GET /umum/surat/keluar`
**Description**: Retrieve a paginated list of Surat Keluar documents.
**Auth**: Requires `surat_keluar: list` permission.

### Errors

- `500 Internal Server Error`: Server-side failure

### Query Parameters

| Field         | Type               | Required | Description                                        |
| :------------ | :----------------- | :------: | :------------------------------------------------- |
| `page`        | `integer`          |    No    | Current page number (default: 1)                   |
| `limit`       | `integer`          |    No    | Items per page (default: 10)                       |
| `search`      | `string`           |    No    | Search by perihal or SKPD name                     |
| `status`      | `integer \| array` |    No    | Filter by status code(s)                           |
| `skpdId`      | `uuid \| array`    |    No    | Filter by SKPD ID(s)                               |
| `tahun`       | `integer`          |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |
| `sort`        | `string[]`         |    No    | Sorting criteria (e.g., `tanggal:desc`)            |
| `penomoranId` | `uuid \| array`    |    No    | Filter by Penomoran ID(s)                          |

### Response

- Success response (200 OK)
```json
{
	"items": [
		{
			"id": "uuid",
			"perihal": "Undangan Rapat",
			"status": 1,
			"namaSkpd": "DINAS LINGKUNGAN HIDUP",
			"tanggal": "2026-03-27",
			"noTemplate": "{nomor}/DLH/2026",
			"tujuan": ["Penerima A"],
			"sifat": "Penting",
			"noUrut": 1,
			"penomoranId": "uuid",
			"createdBy": "uuid"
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

## 2. Get Surat Keluar Detail

**Endpoint**: `GET /umum/surat/keluar/:id`
**Description**: Get detailed information about a specific Surat Keluar document.
**Auth**: Requires `surat_keluar: get` permission.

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
	"perihal": "string",
	"status": 1,
	"skpdId": "uuid",
	"penomoranId": "uuid",
	"klasifikasiId": "uuid",
	"namaSkpd": "string",
	"tanggal": "string",
	"noTemplate": "string | null",
	"tujuan": ["string"],
	"tembusan": ["string"],
	"isiRingkas": "string",
	"sifat": "string",
	"keterangan": "string | null",
	"noUrut": 1,
	"createdAt": "2026-04-07T12:00:00.000Z",
	"updatedAt": "2026-04-07T12:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"skpd": { "nama": "DINAS LINGKUNGAN HIDUP", "kode": "1.2.0" },
	"penomoran": { "nama": "Penomoran", "nomorUrut": 1, "jenisNaskah": { "nama": "Surat Dinas OPD" } }
}
```

---

## 3. Create Surat Keluar

**Endpoint**: `POST /umum/surat/keluar`
**Description**: Create a new Surat Keluar document (draft).
**Auth**: Requires `surat_keluar: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field           | Type             | Required | Description                         |
| :-------------- | :--------------- | :------: | :---------------------------------- |
| `skpdId`        | `uuid`           | **Yes**  | Sender SKPD ID                      |
| `penomoranId`   | `uuid`           | **Yes**  | Penomoran ID                        |
| `klasifikasiId` | `uuid`           | **Yes**  | Klasifikasi Surat ID                |
| `namaSkpd`      | `string`         | **Yes**  | SKPD full name                      |
| `tanggal`       | `string`         | **Yes**  | Surat date (format YYYY-MM-DD)      |
| `noTemplate`    | `string \| null` |    No    | Template format (optional fallback) |
| `tujuan`        | `string[]`       | **Yes**  | List of recipients                  |
| `tembusan`      | `string[]`       | **Yes**  | List of CC recipients               |
| `perihal`       | `string`         | **Yes**  | Surat subject                       |
| `isiRingkas`    | `string`         | **Yes**  | Brief content summary               |
| `sifat`         | `string`         | **Yes**  | Nature (e.g., Regular, Urgent)      |
| `tahun`         | `number`         |    No    | Fiscal year (default: current year) |
| `keterangan`    | `string \| null` |    No    | Additional notes (default: null)    |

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
	"perihal": "string",
	"status": 0,
	"skpdId": "uuid",
	"penomoranId": "uuid",
	"klasifikasiId": "uuid",
	"namaSkpd": "string",
	"tanggal": "string",
	"noTemplate": "string | null",
	"tujuan": ["string"],
	"tembusan": ["string"],
	"isiRingkas": "string",
	"sifat": "string",
	"keterangan": "string | null",
	"noUrut": 0,
	"createdAt": "2026-04-07T12:00:00.000Z",
	"updatedAt": "2026-04-07T12:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid"
}
```

---

## 4. Update Surat Keluar

**Endpoint**: `PATCH /umum/surat/keluar/:id`
**Description**: Update draft or Surat Keluar data.
**Auth**: Requires `surat_keluar: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

All fields from Create are optional. At least one must be provided.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
  - `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat diubah karena sudah diregister (status terdaftar/registered atau lebih tinggi).
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"perihal": "string",
	"status": 1,
	"skpdId": "uuid",
	"penomoranId": "uuid",
	"klasifikasiId": "uuid",
	"namaSkpd": "string",
	"tanggal": "string",
	"noTemplate": "string | null",
	"tujuan": ["string"],
	"tembusan": ["string"],
	"isiRingkas": "string",
	"sifat": "string",
	"keterangan": "string | null",
	"noUrut": 0,
	"createdAt": "2026-04-07T12:00:00.000Z",
	"updatedAt": "2026-04-07T12:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid"
}
```

---

## 5. Delete Surat Keluar

**Endpoint**: `DELETE /umum/surat/keluar/:id`
**Description**: Permanently delete a Surat Keluar registration.
**Auth**: Requires `surat_keluar: delete` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena sudah diregister (status terdaftar/registered atau lebih tinggi).
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "deleted": true }
```

---

## 6. Register Nomor Surat (Booking)

**Endpoint**: `POST /umum/surat/keluar/:id/register-number`
**Description**: Register a number (booking) from the selected penomoran.
**Auth**: Requires `surat_keluar: register` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Business logic error
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"perihal": "string",
	"status": 1,
	"skpdId": "uuid",
	"penomoranId": "uuid",
	"klasifikasiId": "uuid",
	"namaSkpd": "string",
	"tanggal": "string",
	"noTemplate": "string",
	"tujuan": ["string"],
	"tembusan": ["string"],
	"isiRingkas": "string",
	"sifat": "string",
	"keterangan": "string | null",
	"noUrut": 1,
	"createdAt": "2026-04-07T12:00:00.000Z",
	"updatedAt": "2026-04-07T12:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"skpd": { "nama": "DINAS LINGKUNGAN HIDUP", "kode": "1.2.0" },
	"penomoran": { "nama": "Counter", "nomorUrut": 1, "jenisNaskah": { "nama": "Surat Dinas OPD" } }
}
```

---

## 7. Revoke Nomor Surat (Unregister)

**Endpoint**: `DELETE /umum/surat/keluar/:id/register-number`
**Description**: Revoke a registered number (returns penomoran sequence).
**Auth**: Requires `surat_keluar: register` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Business logic error
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"perihal": "string",
	"status": 0,
	"skpdId": "uuid",
	"penomoranId": "uuid",
	"klasifikasiId": "uuid",
	"namaSkpd": "string",
	"tanggal": "string",
	"noTemplate": "string",
	"tujuan": ["string"],
	"tembusan": ["string"],
	"isiRingkas": "string",
	"sifat": "string",
	"keterangan": "string | null",
	"noUrut": 0,
	"createdAt": "2026-04-07T12:00:00.000Z",
	"updatedAt": "2026-04-07T12:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"skpd": { "nama": "DINAS LINGKUNGAN HIDUP", "kode": "1.2.0" },
	"penomoran": { "nama": "Penomoran", "nomorUrut": 0, "jenisNaskah": { "nama": "Surat Dinas OPD" } }
}
```

---

## 8. Count Surat Keluar

**Endpoint**: `GET /umum/surat/keluar/count`
**Description**: Get the total number of Surat Keluar documents matching the filters.
**Auth**: Requires `surat_keluar: list` permission.

### Query Parameters

| Field         | Type            | Required | Description                                        |
| :------------ | :-------------- | :------: | :------------------------------------------------- |
| `search`      | `string`        |    No    | Search by perihal or SKPD name                     |
| `status`      | `integer[]`     |    No    | Filter berdasarkan status (array didukung)         |
| `skpdId`      | `uuid[]`        |    No    | Filter berdasarkan ID SKPD (array didukung)        |
| `tahun`       | `integer`       |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |
| `penomoranId` | `uuid \| array` |    No    | Filter by Penomoran ID(s)                          |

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

## 9. Agenda Surat Keluar

**Endpoint**: `GET /umum/surat/keluar/agenda`
**Description**: Retrieve Buku Agenda Surat Keluar report for registered Surat Keluar documents per SKPD and fiscal year.
**Auth**: Requires `surat_keluar: list` permission.

### Query Parameters

| Field         | Type            | Required | Description                                        |
| :------------ | :-------------- | :------: | :------------------------------------------------- |
| `skpdId`      | `uuid`          |   Yes    | SKPD ID                                            |
| `tahun`       | `integer`       |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |
| `penomoranId` | `uuid \| array` |    No    | Filter by Penomoran ID(s)                          |

### Errors

- `400 Bad Request`: Gagal Mengambil Buku Agenda Surat Keluar; Pastikan Query Parameter yang Anda kirim sudah benar
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"items": [
		{
			"nomorUrut": 12,
			"nomorBerkas": 1,
			"alamatPenerima": ["Kepala Bapperida Kabupaten Lembata"],
			"tanggal": "2026-12-10",
			"perihal": "Undangan Rapat Koordinasi",
			"nomorPetunjuk": "Arsip Umum",
			"nomor": "005/12/DLH/XII/2026",
			"id": "01950000-0000-7000-8000-000000000001",
			"noUrut": 12,
			"penomoranId": "01950000-0000-7000-8000-000000000002",
			"namaPenomoran": "Buku Agenda Surat Keluar",
			"namaJenisNaskah": "Surat Dinas"
		}
	]
}
```
