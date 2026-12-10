# Perencanaan TAPD

**Base URL**: `/perencanaan/tapd`

---

## 1. List TAPD

**Endpoint**: `GET /perencanaan/tapd`  
**Description**: Get a list of TAPD (Tim Anggaran Pemerintah Daerah) configurations.  
**Auth**: Requires `prnc_tapd: list` permission.

### Query Parameters

| Field    | Type      | Required | Description                            |
| :------- | :-------- | :------: | :------------------------------------- |
| `page`   | `integer` |    No    | Current page number (default: 1)       |
| `limit`  | `integer` |    No    | Items per page (default: 10, max: 100) |
| `tahun`  | `integer` |    No    | Filter by budget year                  |
| `search` | `string`  |    No    | Search query (matches name)            |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"items": [
		{ "id": "uuid", "nama": "string", "status": 0, "isDefault": 0, "tahun": 2026, "totalAnggota": 5 }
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

## 2. Get Detail TAPD

**Endpoint**: `GET /perencanaan/tapd/:id`  
**Description**: Get detailed information about a specific TAPD configuration by ID, including its members.  
**Auth**: Requires `prnc_tapd: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data TAPD tidak ditemukan
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"nama": "string",
	"status": 0,
	"isDefault": 0,
	"tahun": 2026,
	"updatedAt": "ISO8601",
	"updatedBy": "uuid",
	"createdAt": "ISO8601",
	"createdBy": "uuid",
	"anggota": [
		{ "id": "uuid", "tapdId": "uuid", "nip": "string", "nama": "string", "jabatan": "string" }
	]
}
```

---

## 3. Create TAPD

**Endpoint**: `POST /perencanaan/tapd`  
**Description**: Create a new TAPD configuration and assign its initial members.  
**Auth**: Requires `prnc_tapd: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field               | Type      | Required | Description                                   |
| :------------------ | :-------- | :------: | :-------------------------------------------- |
| `nama`              | `string`  |   Yes    | Name of TAPD (min length: 3, max length: 255) |
| `tahun`             | `integer` |    No    | Budget year                                   |
| `anggota`           | `array`   |   Yes    | Array of members (minimum 1 member)           |
| `anggota[].nip`     | `string`  |   Yes    | NIP (length: 9 - 30)                          |
| `anggota[].nama`    | `string`  |   Yes    | Name of member (min length: 3)                |
| `anggota[].jabatan` | `string`  |   Yes    | Position/role (min length: 1)                 |

### Errors

- `400 Bad Request`: Validation error on request body (missing fields, invalid lengths, unknown fields)
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

- `201 Created`: Success response
```json
{
	"id": "uuid",
	"nama": "string",
	"status": 0,
	"isDefault": 0,
	"tahun": 2026,
	"createdAt": "ISO8601",
	"createdBy": "uuid",
	"updatedAt": "ISO8601",
	"updatedBy": "uuid",
	"anggota": [
		{ "id": "uuid", "tapdId": "uuid", "nip": "string", "nama": "string", "jabatan": "string" }
	]
}
```

---

## 4. Update TAPD

**Endpoint**: `PATCH /perencanaan/tapd/:id`  
**Description**: Update a TAPD configuration and its members. If `anggota` is provided, all existing members will be replaced. Only editable when status is Draft (`status` = 0).  
**Auth**: Requires `prnc_tapd: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

All business fields from Create are optional. At least one must be provided.

### Errors

- `400 Bad Request`: Validation error on request body
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data TAPD tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat diubah karena status TAPD bukan Draft (`TAPD_LOCKED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"nama": "string (updated)",
	"status": 0,
	"isDefault": 0,
	"tahun": 2026,
	"createdAt": "ISO8601",
	"createdBy": "uuid",
	"updatedAt": "ISO8601",
	"updatedBy": "uuid",
	"anggota": [
		{ "id": "uuid", "tapdId": "uuid", "nip": "string", "nama": "string", "jabatan": "string" }
	]
}
```

---

## 5. Delete TAPD

**Endpoint**: `DELETE /perencanaan/tapd/:id`  
**Description**: Delete a TAPD configuration and its members. Only editable when status is Draft (`status` = 0).  
**Auth**: Requires `prnc_tapd: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data TAPD tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena status TAPD bukan Draft (`TAPD_LOCKED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{ "deleted": true }
```

---

## 6. List Anggota TAPD

**Endpoint**: `GET /perencanaan/tapd/anggota`  
**Description**: Get a list of TAPD members across configurations.  
**Auth**: Requires `prnc_tapd: list` permission.

### Query Parameters

| Field    | Type      | Required | Description                               |
| :------- | :-------- | :------: | :---------------------------------------- |
| `page`   | `integer` |    No    | Current page number (default: 1)          |
| `limit`  | `integer` |    No    | Items per page (default: 10, max: 100)    |
| `tapdId` | `uuid`    |    No    | Filter members by TAPD ID                 |
| `search` | `string`  |    No    | Search query (matches member name or NIP) |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"items": [
		{ "id": "uuid", "tapdId": "uuid", "nip": "string", "nama": "string", "jabatan": "string" }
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

## 7. Assign TAPD to RKA SKPD

**Endpoint**: `POST /perencanaan/tapd/assign-rka-skpd`  
**Description**: Map a TAPD configuration to one or more RKA SKPD entities for a specific RKA Jadwal. Can only be done when the target RKA Jadwal is active and not expired.  
**Auth**: Requires `prnc_tapd: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field      | Type    | Required | Description                               |
| :--------- | :------ | :------: | :---------------------------------------- |
| `tapdId`   | `uuid`  |   Yes    | TAPD configuration ID                     |
| `jadwalId` | `uuid`  |   Yes    | RKA Jadwal ID                             |
| `skpdIds`  | `array` |   Yes    | Array of SKPD IDs to map (minimum 1 SKPD) |

### Errors

- `400 Bad Request`: Validation error on request body
- `401 Unauthorized`: Session expired or invalid token
- `422 Unprocessable Entity`: Data tidak dapat diubah karena jadwal anggaran sudah dikunci (`JADWAL_LOCKED`) atau sudah melewati batas waktu (`JADWAL_EXPIRED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{ "success": true }
```
