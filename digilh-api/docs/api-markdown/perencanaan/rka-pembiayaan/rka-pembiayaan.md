# Perencanaan RKA Pembiayaan

**Base URL**: `/perencanaan/rka/pembiayaan`

---

## 1. List RKA Pembiayaan

**Endpoint**: `GET /perencanaan/rka/pembiayaan`  
**Description**: Get a list of RKA Pembiayaan entries for a specific RKA Jadwal.  
**Auth**: Requires `prnc_rka_pembiayaan: list` permission.

### Query Parameters

| Field      | Type      | Required | Description                            |
| :--------- | :-------- | :------: | :------------------------------------- |
| `page`     | `integer` |    No    | Current page number (default: 1)       |
| `limit`    | `integer` |    No    | Items per page (default: 50, max: 100) |
| `jadwalId` | `uuid`    |   Yes    | Filter by RKA Jadwal ID                |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"items": [
		{
			"id": "uuid",
			"tahun": 2026,
			"akunId": "uuid",
			"kodeAkun": "string",
			"namaAkun": "string",
			"uraian": "string",
			"keterangan": "string",
			"volume": "2.00",
			"satuan": "Unit",
			"koefisien": "2 Unit",
			"nilai": 500000,
			"total": 1000000,
			"unitId": "uuid",
			"skpdId": "uuid",
			"kodeSkpd": "string",
			"namaSkpd": "string",
			"rkaSkpdId": "uuid",
			"jadwalId": "uuid"
		}
	],
	"meta": {
		"total": 1,
		"totalPages": 1,
		"currentPage": 1,
		"nextPage": null,
		"prevPage": null,
		"limit": 50
	}
}
```

---

## 2. Get Detail RKA Pembiayaan

**Endpoint**: `GET /perencanaan/rka/pembiayaan/:id`  
**Description**: Get detailed information about a specific RKA Pembiayaan entry by ID.  
**Auth**: Requires `prnc_rka_pembiayaan: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data RKA Pembiayaan tidak ditemukan
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"tahun": 2026,
	"akunId": "uuid",
	"kodeAkun": "string",
	"namaAkun": "string",
	"uraian": "string",
	"keterangan": "string",
	"volume": "2.00",
	"satuan": "Unit",
	"koefisien": "2 Unit",
	"nilai": 500000,
	"total": 1000000,
	"unitId": "uuid",
	"skpdId": "uuid",
	"kodeSkpd": "string",
	"namaSkpd": "string",
	"rkaSkpdId": "uuid",
	"jadwalId": "uuid"
}
```

---

## 3. Create RKA Pembiayaan

**Endpoint**: `POST /perencanaan/rka/pembiayaan`  
**Description**: Create a new RKA Pembiayaan entry. The system will automatically calculate `koefisien` (from `volume` and `satuan`) and `total` (from `volume` * `nilai`). Can only be done if the target RKA Jadwal is active and not expired.  
**Auth**: Requires `prnc_rka_pembiayaan: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field        | Type      | Required | Description                                  |
| :----------- | :-------- | :------: | :------------------------------------------- |
| `tahun`      | `integer` |   Yes    | Budget year (min: 2000)                      |
| `daerahId`   | `uuid`    |   Yes    | Daerah ID                                    |
| `akunId`     | `uuid`    |   Yes    | Akun ID                                      |
| `unitId`     | `uuid`    |   Yes    | Unit ID (Sub SKPD)                           |
| `skpdId`     | `uuid`    |   Yes    | SKPD ID                                      |
| `rkaSkpdId`  | `uuid`    |   Yes    | RKA SKPD ID                                  |
| `uraian`     | `string`  |   Yes    | Description (min length: 3, max length: 500) |
| `keterangan` | `string`  |    No    | Additional remarks (max length: 500)         |
| `jadwalId`   | `uuid`    |   Yes    | RKA Jadwal ID                                |
| `volume`     | `string`  |   Yes    | Positive integer (must be > 0)               |
| `satuan`     | `string`  |   Yes    | Unit descriptor (min length: 1)              |
| nilai        | integer   |   Yes    | Non-negative integer representing unit price |

### Errors

- `400 Bad Request`: Validation error on request body (missing fields, invalid values, unknown fields)
- `401 Unauthorized`: Session expired or invalid token
- `422 Unprocessable Entity`: Data tidak dapat diubah karena jadwal anggaran sudah dikunci (`JADWAL_LOCKED`) atau sudah melewati batas waktu (`JADWAL_EXPIRED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `201 Created`: Success response
```json
{
	"id": "uuid",
	"tahun": 2026,
	"daerahId": "uuid",
	"akunId": "uuid",
	"uraian": "string",
	"keterangan": "string",
	"volume": "2.00",
	"satuan": "Unit",
	"koefisien": "2 Unit",
	"nilai": 500000,
	"total": 1000000,
	"unitId": "uuid",
	"skpdId": "uuid",
	"rkaSkpdId": "uuid",
	"jadwalId": "uuid",
	"createdAt": "ISO8601",
	"createdBy": "uuid",
	"updatedAt": "ISO8601",
	"updatedBy": "uuid"
}
```

---

## 4. Update RKA Pembiayaan

**Endpoint**: `PATCH /perencanaan/rka/pembiayaan/:id`  
**Description**: Update an existing RKA Pembiayaan entry. If volume/nilai/satuan are updated, they MUST all be provided together to recalculate koefisien and total. Can only be updated if the associated RKA Jadwal is active and not expired.  
**Auth**: Requires `prnc_rka_pembiayaan: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

All business fields from Create are optional. If updating calculation fields (`volume`, `nilai`, `satuan`), all three must be provided.

### Errors

- `400 Bad Request`: Validation error on request body
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data RKA Pembiayaan tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat diubah karena jadwal anggaran sudah dikunci (`JADWAL_LOCKED`) atau sudah melewati batas waktu (`JADWAL_EXPIRED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"tahun": 2026,
	"daerahId": "uuid",
	"akunId": "uuid",
	"uraian": "string (updated)",
	"keterangan": "string",
	"volume": "3.00",
	"satuan": "Unit",
	"koefisien": "3 Unit",
	"nilai": 500000,
	"total": 1500000,
	"unitId": "uuid",
	"skpdId": "uuid",
	"rkaSkpdId": "uuid",
	"jadwalId": "uuid",
	"createdAt": "ISO8601",
	"createdBy": "uuid",
	"updatedAt": "ISO8601",
	"updatedBy": "uuid"
}
```

---

## 5. Delete RKA Pembiayaan

**Endpoint**: `DELETE /perencanaan/rka/pembiayaan/:id`  
**Description**: Delete an RKA Pembiayaan entry. Can only be done if the associated RKA Jadwal is active and not expired.  
**Auth**: Requires `prnc_rka_pembiayaan: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data RKA Pembiayaan tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena jadwal anggaran sudah dikunci (`JADWAL_LOCKED`) atau sudah melewati batas waktu (`JADWAL_EXPIRED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{ "deleted": true }
```
