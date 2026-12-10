# Kelompok Rincian RKA Sub Kegiatan

**Base URL**: /perencanaan/rka/sub-kegiatan/kelompok

---

## 1. List Kelompok Rincian RKA Sub Kegiatan

**Endpoint**: `GET /perencanaan/rka/sub-kegiatan/kelompok`  
**Description**: Get a list of Kelompok Rincian RKA Sub Kegiatan items filtered by RKA Sub Kegiatan Aktif ID.  
**Auth**: Requires `prnc_rka_sub_giat: list` permission.

### Query Parameters

| Field               | Type      | Required | Description                         |
| :------------------ | :-------- | :------: | :---------------------------------- |
| `rkaSubGiatAktifId` | `uuid`    |   Yes    | Filter by RKA Sub Kegiatan Aktif ID |
| `page`              | `integer` |    No    | Current page number                 |
| `limit`             | `integer` |    No    | Items per page (1..100)             |
| `search`            | `string`  |    No    | Search query                        |
| `sort`              | `string`  |    No    | Sort field and order                |

### Errors

- `400 Bad Request`: Validation error on query parameter
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission

### Response

- `200 OK`: Success response (`meta` included only when `limit` is provided)
```json
{
	"items": [
		{
			"id": "uuid",
			"nama": "string",
			"isPaket": 0,
			"namaJenisBarjas": "string",
			"namaMetodeBarjas": "string",
			"rkaSubGiatAktifId": "uuid",
			"sipdKodeSbl": "string",
			"sipdId": 1,
			"sipdDaerahId": 1,
			"sipdBlId": 1,
			"sipdDanaId": 1,
			"sipdJenisBarjasId": 1,
			"sipdMetodeBarjasId": 1,
			"createdAt": "ISO8601",
			"createdBy": "uuid",
			"updatedAt": "ISO8601",
			"updatedBy": "uuid"
		}
	]
}
```

---

## 2. Get Detail Kelompok Rincian RKA Sub Kegiatan

**Endpoint**: `GET /perencanaan/rka/sub-kegiatan/kelompok/:id`  
**Description**: Get detail of Kelompok Rincian RKA Sub Kegiatan by ID.  
**Auth**: Requires `prnc_rka_sub_giat: get` permission.

### Errors

- `400 Bad Request`: Validation error on path parameter
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Kelompok Rincian RKA Sub Kegiatan tidak ditemukan

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"nama": "string",
	"isPaket": 0,
	"namaJenisBarjas": "string",
	"namaMetodeBarjas": "string",
	"rkaSubGiatAktifId": "uuid",
	"sipdKodeSbl": "string",
	"sipdId": 1,
	"sipdDaerahId": 1,
	"sipdBlId": 1,
	"sipdDanaId": 1,
	"sipdJenisBarjasId": 1,
	"sipdMetodeBarjasId": 1,
	"createdAt": "ISO8601",
	"createdBy": "uuid",
	"updatedAt": "ISO8601",
	"updatedBy": "uuid"
}
```

---

## 3. Create Kelompok Rincian RKA Sub Kegiatan

**Endpoint**: `POST /perencanaan/rka/sub-kegiatan/kelompok`  
**Description**: Create a new Kelompok Rincian RKA Sub Kegiatan item.  
**Auth**: Requires `prnc_rka_sub_giat: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

```json
{
	"nama": "string",
	"isPaket": 0,
	"namaJenisBarjas": null,
	"namaMetodeBarjas": null,
	"rkaSubGiatId": "uuid",
	"sipdId": null,
	"sipdDanaId": null,
	"sipdJenisBarjasId": null,
	"sipdMetodeBarjasId": null
}
```

### Errors

- `400 Bad Request`: Validation error on JSON body
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: RKA Sub Kegiatan tidak ditemukan
- `422 Unprocessable Entity`: `JADWAL_LOCKED`, `JADWAL_NOT_ACTIVE`, `JADWAL_EXPIRED`, `RKA_SUB_KEGIATAN_LOCKED`, `RKA_SUB_KEGIATAN_RINCI_LOCKED`

### Response

- `201 Created`: Success response
```json
{ "id": "uuid", "nama": "string", "rkaSubGiatAktifId": "uuid", "...": "..." }
```

---

## 4. Update Kelompok Rincian RKA Sub Kegiatan

**Endpoint**: `PATCH /perencanaan/rka/sub-kegiatan/kelompok/:id`  
**Description**: Update Kelompok Rincian RKA Sub Kegiatan by ID.  
**Auth**: Requires `prnc_rka_sub_giat: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

All updatable fields from Create (`nama`, `isPaket`, `namaJenisBarjas`, `namaMetodeBarjas`, `sipdId`, `sipdDanaId`, `sipdJenisBarjasId`, `sipdMetodeBarjasId`) are optional. At least one must be provided.

### Errors

- `400 Bad Request`: Validation error on JSON body or path parameter
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Kelompok Rincian Sub Kegiatan tidak ditemukan
- `422 Unprocessable Entity`: `JADWAL_LOCKED`, `JADWAL_NOT_ACTIVE`, `JADWAL_EXPIRED`, `RKA_SUB_KEGIATAN_LOCKED`, `RKA_SUB_KEGIATAN_RINCI_LOCKED`

### Response

- `200 OK`: Success response
```json
{ "id": "uuid", "nama": "string (updated)", "...": "..." }
```

---

## 5. Delete Kelompok Rincian RKA Sub Kegiatan

**Endpoint**: `DELETE /perencanaan/rka/sub-kegiatan/kelompok/:id`  
**Description**: Delete Kelompok Rincian RKA Sub Kegiatan by ID.  
**Auth**: Requires `prnc_rka_sub_giat: delete` permission.

### Errors

- `400 Bad Request`: Validation error on path parameter
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Kelompok Rincian Sub Kegiatan tidak ditemukan
- `409 Conflict`: `DATA_IN_USE` (Kelompok masih digunakan pada rincian belanja)
- `422 Unprocessable Entity`: `JADWAL_LOCKED`, `JADWAL_NOT_ACTIVE`, `JADWAL_EXPIRED`, `RKA_SUB_KEGIATAN_LOCKED`, `RKA_SUB_KEGIATAN_RINCI_LOCKED`

### Response

- `200 OK`: Success response
```json
{ "deleted": true }
```
