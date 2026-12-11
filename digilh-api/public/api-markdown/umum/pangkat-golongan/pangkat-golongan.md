# Umum Pangkat Golongan

**Base URL**: /umum/pangkat-golongan

## 1. List Pangkat Golongan

**Endpoint**: `GET /umum/pangkat-golongan`
**Description**: Retrieve a paginated list of Pangkat Golongan.
**Auth**: Requires `pangkat_golongan: list` permission.

### Query Parameters

| Field    | Type               | Required | Description                      |
| :------- | :----------------- | :------: | :------------------------------- |
| `page`   | `integer`          |    No    | Current page number (default: 1) |
| `limit`  | `integer`          |    No    | Items per page (default: 10)     |
| `search` | `string`           |    No    | Search by name                   |
| `status` | `integer \| array` |    No    | Filter by status code(s)         |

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
			"kode": "IV/e",
			"pangkat": "Pembina Utama",
			"golongan": "IV",
			"ruang": "e",
			"status": 1,
			"keterangan": "string",
			"createdBy": "uuid"
		}
	],
	"meta": {
		"total": 17,
		"totalPages": 2,
		"currentPage": 1,
		"nextPage": 2,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Pangkat Golongan Detail

**Endpoint**: `GET /umum/pangkat-golongan/:kode`
**Description**: Get detail by the Pangkat Golongan code (e.g., `IV/e`).
**Auth**: Requires `pangkat_golongan: get` permission.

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
	"kode": "IV/e",
	"pangkat": "Pembina Utama",
	"golongan": "IV",
	"ruang": "e",
	"keterangan": "string | null",
	"status": 1,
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
{ "error": "DATA_NOT_FOUND", "message": "Pangkat Golongan tidak ditemukan." }
```

---

## 3. Create Pangkat Golongan

**Endpoint**: `POST /umum/pangkat-golongan`
**Description**: Create a new Pangkat Golongan record.
**Auth**: Requires `pangkat_golongan: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field        | Type             | Required | Description                        |
| :----------- | :--------------- | :------: | :--------------------------------- |
| `kode`       | `string`         | **Yes**  | Unique code (e.g., `IV/e`)         |
| `golongan`   | `string`         | **Yes**  | Grade name (e.g., `IV`)            |
| `pangkat`    | `string \| null` |    No    | Rank title (e.g., `Pembina Utama`) |
| `ruang`      | `string \| null` |    No    | Room code (e.g., `e`)              |
| `keterangan` | `string \| null` |    No    | Additional notes                   |
| `status`     | `number`         |    No    | Default: 0                         |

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
	"kode": "IV/e",
	"pangkat": "Pembina Utama",
	"golongan": "IV",
	"ruang": "e",
	"keterangan": "string | null",
	"status": 1,
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 4. Update Pangkat Golongan

**Endpoint**: `PATCH /umum/pangkat-golongan/:kode`
**Description**: Update existing Pangkat Golongan record.
**Auth**: Requires `pangkat_golongan: update` permission.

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
	"kode": "IV/e",
	"pangkat": "Pembina Utama",
	"golongan": "IV",
	"ruang": "e",
	"keterangan": "string | null",
	"status": 1,
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 5. Delete Pangkat Golongan

**Endpoint**: `DELETE /umum/pangkat-golongan/:kode`
**Description**: Permanently delete a Pangkat Golongan record.
**Auth**: Requires `pangkat_golongan: delete` permission.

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

## 6. Count Pangkat Golongan

**Endpoint**: `GET /umum/pangkat-golongan/count`
**Description**: Get the total number of Pangkat Golongan matching the filters.
**Auth**: Requires `pangkat_golongan: list` permission.

### Query Parameters

| Field    | Type               | Required | Description              |
| :------- | :----------------- | :------: | :----------------------- |
| `search` | `string`           |    No    | Search by name           |
| `status` | `integer \| array` |    No    | Filter by status code(s) |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "count": 17 }
```
