# Umum Pegawai

**Base URL**: /umum/pegawai

## 1. List Pegawai

**Endpoint**: `GET /umum/pegawai`
**Description**: Retrieve a paginated list of Pegawai. The list is automatically filtered by the user's SKPD.
**Auth**: Requires `pegawai: list` permission.

### Query Parameters

| Field    | Type               | Required | Description                                 |
| :------- | :----------------- | :------: | :------------------------------------------ |
| `page`   | `integer`          |    No    | Current page number (default: 1)            |
| `limit`  | `integer`          |    No    | Items per page (default: 10)                |
| `search` | `string`           |    No    | Search by name                              |
| `skpdId` | `uuid \| array`    |    No    | Filter by SKPD ID(s)                        |
| `status` | `integer \| array` |    No    | Filter by status code(s)                    |
| `isTtd`  | `integer`          |    No    | Filter by signatory ability (1: yes, 0: no) |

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
			"skpdId": "uuid",
			"status": 1,
			"namaSkpd": "Dinas Lingkungan Hidup",
			"nama": "Ahmad Dani",
			"createdBy": "uuid",
			"instansi": "string",
			"jenisPegawai": "PNS",
			"jenisKelamin": "L",
			"nip": "123456789",
			"jabatan": "string",
			"kodePangkatGolongan": "IV/e",
			"eselon": 2,
			"isAsn": 1,
			"tempatLahir": "string | null",
			"tanggalLahir": "string | null"
		}
	],
	"meta": {
		"total": 100,
		"totalPages": 10,
		"currentPage": 1,
		"nextPage": 2,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Pegawai Detail

**Endpoint**: `GET /umum/pegawai/:id`
**Description**: Get detailed information about a specific Pegawai.
**Auth**: Requires `pegawai: get` permission.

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
	"instansi": "string",
	"jenisPegawai": "PNS",
	"jenisKelamin": "L",
	"nama": "string",
	"namaTanpaGelar": "string",
	"nip": "string",
	"gelarBelakang": "string",
	"gelarDepan": "string",
	"nik": "string",
	"alamat": "string",
	"jabatan": "string",
	"kodePangkatGolongan": "IV/e",
	"eselon": 2,
	"isAsn": 1,
	"tempatLahir": "string",
	"tanggalLahir": "1990-01-01",
	"tanggalAsn": "YYYY-MM-DD",
	"skpdId": "uuid",
	"namaSkpd": "string",
	"status": 1,
	"isTtd": 0,
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"pangkatGolongan": { "kode": "IV/e", "golongan": "IV", "pangkat": "Pembina", "ruang": "e" },
	"skpd": { "nama": "Dinas", "kode": "1.02.0" }
}
```

- Error response (404 Not Found)
```json
{ "error": "DATA_NOT_FOUND", "message": "Pegawai tidak ditemukan." }
```

---

## 3. Create Pegawai

**Endpoint**: `POST /umum/pegawai`
**Description**: Create a new Pegawai record.
**Auth**: Requires `pegawai: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field                 | Type             | Required | Description                    |
| :-------------------- | :--------------- | :------: | :----------------------------- |
| `instansi`            | `string`         | **Yes**  | Agency/Org name                |
| `nama`                | `string`         | **Yes**  | Full name with titles          |
| `namaTanpaGelar`      | `string`         | **Yes**  | Full name without titles       |
| `jenisPegawai`        | `string`         | **Yes**  | `PNS` \| `PPPK` \| `NON_ASN`   |
| `jenisKelamin`        | `string`         | **Yes**  | `L` (Male) \| `P` (Female)     |
| `skpdId`              | `uuid`           | **Yes**  | SKPD ID                        |
| `namaSkpd`            | `string`         | **Yes**  | SKPD name                      |
| `tempatLahir`         | `string \| null` |    No    | Birth place                    |
| `tanggalLahir`        | `date \| null`   |    No    | Format: `YYYY-MM-DD`           |
| `status`              | `number`         |    No    | Default: 0                     |
| `kodePangkatGolongan` | `string \| null` |    No    | E.g., `IV/e`                   |
| `nik`                 | `string \| null` |    No    | National ID                    |
| `nip`                 | `string \| null` |    No    | Employee ID (ASN)              |
| `gelarDepan`          | `string \| null` |    No    | Front title                    |
| `gelarBelakang`       | `string \| null` |    No    | Back title                     |
| `eselon`              | `number \| null` |    No    | Echelon level                  |
| `jabatan`             | `string \| null` |    No    | Position name                  |
| `tanggalAsn`          | `date \| null`   |    No    | ASN appointment date           |
| `alamat`              | `string \| null` |    No    | Full address                   |
| `isTtd`               | `number`         |    No    | 1 if able to sign (default: 0) |
| `isAsn`               | `number`         |    No    | 1 if ASN (default: 1)          |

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
	"instansi": "string",
	"jenisPegawai": "PNS",
	"jenisKelamin": "L",
	"nama": "string",
	"namaTanpaGelar": "string",
	"nip": "string",
	"gelarBelakang": "string",
	"gelarDepan": "string",
	"nik": "string",
	"alamat": "string",
	"jabatan": "string",
	"kodePangkatGolongan": "IV/e",
	"eselon": 2,
	"isAsn": 1,
	"tempatLahir": "string",
	"tanggalLahir": "1990-01-01",
	"tanggalAsn": "YYYY-MM-DD",
	"skpdId": "uuid",
	"namaSkpd": "string",
	"status": 1,
	"isTtd": 0,
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid"
}
```

---

## 4. Update Pegawai

**Endpoint**: `PATCH /umum/pegawai/:id`
**Description**: Update existing Pegawai record.
**Auth**: Requires `pegawai: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from Create are optional. At least one must be provided. `status` cannot be included in this object.

### Errors

- `400 Bad Request`: Validation error on request input:
- `body` → invalid JSON or missing/invalid fields
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat diubah karena status data sudah aktif atau lebih tinggi.
  - Response payload:

    ```json
    {
      "error": "DATA_LOCKED",
      "message": "Data dengan status Aktif tidak dapat diubah lagi"
    }
    ```

- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"instansi": "string",
	"jenisPegawai": "PNS",
	"jenisKelamin": "L",
	"nama": "string",
	"namaTanpaGelar": "string",
	"nip": "string",
	"gelarBelakang": "string",
	"gelarDepan": "string",
	"nik": "string",
	"alamat": "string",
	"jabatan": "string",
	"kodePangkatGolongan": "IV/e",
	"eselon": 2,
	"isAsn": 1,
	"tempatLahir": "string",
	"tanggalLahir": "string | null",
	"tanggalAsn": "YYYY-MM-DD",
	"skpdId": "uuid",
	"namaSkpd": "string",
	"status": 1,
	"isTtd": 0,
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid"
}
```

---

## 5. Delete Pegawai

**Endpoint**: `DELETE /umum/pegawai/:id`
**Description**: Permanently delete a Pegawai record.
**Auth**: Requires `pegawai: delete` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena status data sudah aktif atau lebih tinggi.
  - Response payload:

    ```json
    {
      "error": "DATA_LOCKED",
      "message": "Data dengan status Aktif tidak dapat dihapus lagi"
    }
    ```

- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "deleted": true }
```

- Error response (404 Not Found)
```json
{ "error": "DATA_NOT_FOUND", "message": "Pegawai tidak ditemukan." }
```

---

## 6. Count Pegawai

**Endpoint**: `GET /umum/pegawai/count`
**Description**: Get the total number of Pegawai matching the filters.
**Auth**: Requires `pegawai: list` permission.

### Query Parameters

| Field    | Type               | Required | Description                                 |
| :------- | :----------------- | :------: | :------------------------------------------ |
| `search` | `string`           |    No    | Search by name                              |
| `skpdId` | `uuid \| array`    |    No    | Filter by SKPD ID(s)                        |
| `status` | `integer \| array` |    No    | Filter by status code(s)                    |
| `isTtd`  | `integer`          |    No    | Filter by signatory ability (1: yes, 0: no) |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `query` → invalid query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "count": 100 }
```
