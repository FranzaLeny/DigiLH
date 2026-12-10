# Umum Klasifikasi Surat

**Base URL**: /umum/surat/klasifikasi

---

## 1. List Klasifikasi Surat

**Endpoint**: `GET /umum/surat/klasifikasi`
**Description**: Retrieve a paginated list of Klasifikasi Surat.
**Auth**: Requires `surat_klasifikasi: list` permission.

### Query Parameters

| Field      | Type               | Required | Description                                                                 |
| :--------- | :----------------- | :------: | :-------------------------------------------------------------------------- |
| `page`     | `integer`          |    No    | Current page number (default: 1)                                            |
| `limit`    | `integer`          |    No    | Items per page (default: 10)                                                |
| `search`   | `string`           |    No    | Search by code or name                                                      |
| `tahun`    | `integer`          |    No    | Filter berdasarkan tahun (Default: Tahun berjalan)                          |
| `status`   | `integer \| array` |    No    | Filter by status code(s)                                                    |
| `kategori` | `string \| array`  |    No    | Filter by kategori (`SURAT-KELUAR`, `SPD`, `SPT`, `SURAT-KEPUTUSAN`, `LHU`) |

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
			"kode": "005",
			"nama": "Undangan",
			"keterangan": "string | null",
			"kodefikasi": "string | null",
			"pertimbangan": "string | null",
			"status": 1,
			"parentId": "uuid | null",
			"kategori": ["SURAT-KELUAR"],
			"createdBy": "uuid"
		}
	],
	"meta": {
		"total": 200,
		"totalPages": 20,
		"currentPage": 1,
		"nextPage": 2,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Klasifikasi Surat Detail

**Endpoint**: `GET /umum/surat/klasifikasi/:id`
**Description**: Get detailed information about a specific Klasifikasi Surat.
**Auth**: Requires `surat_klasifikasi: get` permission.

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
	"kode": "string",
	"nama": "string",
	"keterangan": "string | null",
	"kodefikasi": "string | null",
	"pertimbangan": "string | null",
	"status": 1,
	"parentId": "uuid | null",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" }
}
```

- Error response (404 Not Found)
```json
{ "error": "DATA_NOT_FOUND", "message": "Data tidak ditemukan: Surat Klasifikasi dengan ID {id}" }
```

---

## 3. Create Klasifikasi Surat

**Endpoint**: `POST /umum/surat/klasifikasi`
**Description**: Create a new Klasifikasi Surat record.
**Auth**: Requires `surat_klasifikasi: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field          | Type             | Required | Description                                                                                    |
| :------------- | :--------------- | :------: | :--------------------------------------------------------------------------------------------- |
| `kode`         | `string`         | **Yes**  | Classification code (e.g., `005`)                                                              |
| `nama`         | `string`         | **Yes**  | Classification name                                                                            |
| `keterangan`   | `string \| null` |    No    | Additional description                                                                         |
| `kodefikasi`   | `string \| null` |    No    | Detailed codification                                                                          |
| `pertimbangan` | `string \| null` |    No    | Regulatory considerations                                                                      |
| `kategori`     | `string[]`       |    No    | Kategori (`SURAT-KELUAR`, `SPD`, `SPT`, `SURAT-KEPUTUSAN`, `LHU`; default: `["SURAT-KELUAR"]`) |
| `status`       | `number`         |    No    | Default: 1 (DRAFT)                                                                             |
| `parentId`     | `uuid \| null`   |    No    | Parent classification ID                                                                       |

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
	"kode": "string",
	"nama": "string",
	"keterangan": "string | null",
	"kodefikasi": "string | null",
	"pertimbangan": "string | null",
	"status": 1,
	"parentId": "uuid | null",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 4. Update Klasifikasi Surat

**Endpoint**: `PATCH /umum/surat/klasifikasi/:id`
**Description**: Update an existing Klasifikasi Surat record.
**Auth**: Requires `surat_klasifikasi: update` permission.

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
	"kode": "string",
	"nama": "string",
	"keterangan": "string | null",
	"kodefikasi": "string | null",
	"pertimbangan": "string | null",
	"status": 1,
	"parentId": "uuid | null",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 5. Delete Klasifikasi Surat

**Endpoint**: `DELETE /umum/surat/klasifikasi/:id`
**Description**: Permanently delete a Klasifikasi Surat record.
**Auth**: Requires `surat_klasifikasi: delete` permission.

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

---

## 6. Count Klasifikasi Surat

**Endpoint**: `GET /umum/surat/klasifikasi/count`
**Description**: Get the total number of Klasifikasi Surat matching the filters.
**Auth**: Requires `surat_klasifikasi: list` permission.

### Query Parameters

| Field      | Type               | Required | Description                                                                 |
| :--------- | :----------------- | :------: | :-------------------------------------------------------------------------- |
| `search`   | `string`           |    No    | Search by code or name                                                      |
| `status`   | `integer \| array` |    No    | Filter by status code(s)                                                    |
| `kategori` | `string \| array`  |    No    | Filter by kategori (`SURAT-KELUAR`, `SPD`, `SPT`, `SURAT-KEPUTUSAN`, `LHU`) |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "count": 200 }
```
