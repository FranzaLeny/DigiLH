# Umum Skpd

**Base URL**: /umum/skpd

## 1. List SKPD

**Endpoint**: `GET /umum/skpd`
**Description**: Retrieve a paginated list of SKPD (Satuan Kerja Perangkat Daerah).
**Auth**: Requires `skpd: list` permission.

### Query Parameters

| Field       | Type               | Required | Description                                                 |
| :---------- | :----------------- | :------: | :---------------------------------------------------------- |
| `page`      | `integer`          |    No    | Current page number (default: 1)                            |
| `limit`     | `integer`          |    No    | Items per page (default: 10)                                |
| `search`    | `string`           |    No    | Search by name or abbreviation                              |
| `skpdId`    | `uuid`             |    No    | Filter by parent SKPD ID                                    |
| `isDefault` | `integer`          |    No    | Filter by default status (1 for default, 0 for non-default) |
| `status`    | `integer \| array` |    No    | Filter by status code(s)                                    |
| `isSkpd`    | `integer`          |    No    | Filter by is_skpd (1 for SKPD, 0 for Unit)                  |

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
			"kode": "1.02.0.00.0.00.01.0000",
			"nama": "DINAS LINGKUNGAN HIDUP",
			"skpdId": null,
			"singkatan": "DLH",
			"status": 1,
			"isDefault": 0,
			"createdBy": "uuid",
			"skpd": null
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

## 2. Get SKPD Detail

**Endpoint**: `GET /umum/skpd/:id`
**Description**: Get detailed information about a specific SKPD.
**Auth**: Requires `skpd: get` permission.

### Parameters

| Name      | Type       | In    | Required | Description                                             |
| :-------- | :--------- | :---- | :------: | :------------------------------------------------------ |
| `id`      | `uuid`     | path  | **Yes**  | ID of the SKPD                                          |
| `include` | `string[]` | query |    No    | Optional relations to include (e.g., `include=subSkpd`) |

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `query` → invalid or missing query parameters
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
	"skpdId": "uuid | null",
	"nama": "string",
	"singkatan": "string | null",
	"isSkpd": 1,
	"status": 1,
	"isDefault": 0,
	"sipdDaerahId": 0,
	"sipdKecamatanId": null,
	"sipdSkpdId": null,
	"sipdId": null,
	"sipdBidurIds": [0],
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-03-27T10:00:00.000Z",
	"updatedAt": "2026-03-27T10:00:00.000Z",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"skpd": null,
	"subSkpd": [{ "id": "uuid", "nama": "Sub Unit Name", "kode": "string" }]
}
```

- Error response (404 Not Found)
```json
{ "error": "DATA_NOT_FOUND", "message": "SKPD tidak ditemukan." }
```

---

## 3. Create SKPD

**Endpoint**: `POST /umum/skpd`
**Description**: Create a new SKPD record.
**Auth**: Requires `skpd: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields (including attempts to pass `isDefault`) will cause a `400 Bad Request`.

| Field       | Type             | Required | Description                         |
| :---------- | :--------------- | :------: | :---------------------------------- |
| `kode`      | `string`         | **Yes**  | Unique SKPD code                    |
| `nama`      | `string`         | **Yes**  | Full name of SKPD                   |
| `skpdId`    | `uuid \| null`   |    No    | Parent SKPD ID if applicable        |
| `singkatan` | `string \| null` |    No    | Abbreviation                        |
| `isSkpd`    | `number`         |    No    | 1 for SKPD, 0 for Unit (default: 0) |
| `status`    | `number`         |    No    | Status code (default: 0)            |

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
	"skpdId": "uuid | null",
	"nama": "string",
	"singkatan": "string | null",
	"isSkpd": 1,
	"status": 1,
	"isDefault": 0,
	"sipdDaerahId": null,
	"sipdKecamatanId": null,
	"sipdSkpdId": null,
	"sipdId": null,
	"sipdBidurIds": [],
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-03-27T10:00:00.000Z",
	"updatedAt": "2026-03-27T10:00:00.000Z"
}
```

---

## 4. Update SKPD

**Endpoint**: `PATCH /umum/skpd/:id`
**Description**: Update existing SKPD record.
**Auth**: Requires `skpd: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`. Passing `isDefault` is **not allowed** here.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from Create are optional. At least one must be provided. `status` and `isDefault` cannot be included in this object.

### Errors

- `400 Bad Request`: Validation error on request input:
- `body` → invalid JSON or missing/invalid fields (including unknown fields like `isDefault`)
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
	"skpdId": "uuid | null",
	"nama": "string",
	"singkatan": "string | null",
	"isSkpd": 1,
	"status": 1,
	"isDefault": 0,
	"sipdDaerahId": null,
	"sipdKecamatanId": null,
	"sipdSkpdId": null,
	"sipdId": null,
	"sipdBidurIds": [],
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "ISO-TIMESTAMP",
	"updatedAt": "ISO-TIMESTAMP"
}
```

---

## 5. Delete SKPD

**Endpoint**: `DELETE /umum/skpd/:id`
**Description**: Permanently delete an SKPD record.
**Auth**: Requires `skpd: delete` permission.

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
{ "error": "DATA_NOT_FOUND", "message": "SKPD tidak ditemukan." }
```

---

## 6. Get Default SKPD

**Endpoint**: `GET /umum/skpd/default`
**Description**: Get the SKPD currently set as default.
**Auth**: Requires active session.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Default SKPD not found
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"kode": "string",
	"skpdId": "uuid | null",
	"nama": "string",
	"singkatan": "string | null",
	"isSkpd": 1,
	"status": 10,
	"isDefault": 1,
	"sipdDaerahId": null,
	"sipdKecamatanId": null,
	"sipdSkpdId": null,
	"sipdId": null,
	"sipdBidurIds": [],
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "ISO-TIMESTAMP",
	"updatedAt": "ISO-TIMESTAMP",
	"skpd": { "nama": "string", "kode": "string" }
}
```

- Error response (404 Not Found)
```json
{ "error": "DATA_NOT_FOUND", "message": "SKPD tidak ditemukan." }
```

---

## 7. Update Default SKPD

**Endpoint**: `PATCH /umum/skpd/:id/default`
**Description**: Set a specific SKPD as the default. This will unset the previous default SKPD.
**Auth**: Requires `skpd: update` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: SKPD not found
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"kode": "string",
	"skpdId": "uuid | null",
	"nama": "string",
	"singkatan": "string | null",
	"isSkpd": 1,
	"status": 10,
	"isDefault": 1,
	"sipdDaerahId": null,
	"sipdKecamatanId": null,
	"sipdSkpdId": null,
	"sipdId": null,
	"sipdBidurIds": [],
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "ISO-TIMESTAMP",
	"updatedAt": "ISO-TIMESTAMP"
}
```

---

## 8. Count SKPD

**Endpoint**: `GET /umum/skpd/count`
**Description**: Get the total number of SKPD matching the filters.
**Auth**: Requires `skpd: list` permission.

### Query Parameters

| Field       | Type               | Required | Description                                                 |
| :---------- | :----------------- | :------: | :---------------------------------------------------------- |
| `search`    | `string`           |    No    | Search by name or abbreviation                              |
| `skpdId`    | `uuid`             |    No    | Filter by parent SKPD ID                                    |
| `isDefault` | `integer`          |    No    | Filter by default status (1 for default, 0 for non-default) |
| `status`    | `integer \| array` |    No    | Filter by status code(s)                                    |
| `isSkpd`    | `integer`          |    No    | Filter by is_skpd (1 for SKPD, 0 for Unit)                  |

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
