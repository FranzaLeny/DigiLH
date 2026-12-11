# Perencanaan RKA Pendapatan

**Base URL**: `/perencanaan/rka/pendapatan`

---

## 1. List RKA Pendapatan

**Endpoint**: `GET /perencanaan/rka/pendapatan`  
**Description**: Get a list of RKA Pendapatan entries for a specific SKPD and RKA Jadwal.  
**Auth**: Requires `prnc_rka_pendapatan: list` permission.

### Query Parameters

| Field      | Type      | Required | Description                            |
| :--------- | :-------- | :------: | :------------------------------------- |
| `page`     | `integer` |    No    | Current page number (default: 1)       |
| `limit`    | `integer` |    No    | Items per page (default: 50, max: 100) |
| `skpdId`   | `uuid`    |   Yes    | Filter by SKPD ID                      |
| `jadwalId` | `uuid`    |   Yes    | Filter by RKA Jadwal ID                |
| `unitId`   | `uuid`    |    No    | Filter by Sub SKPD (Unit) ID           |

### Errors

- `400 Bad Request`: Validation error on query parameters (e.g. missing `skpdId` or `jadwalId`)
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
			"daerahId": "uuid",
			"unitId": "uuid",
			"skpdId": "uuid",
			"rkaSkpdId": "uuid",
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
			"volumeMurni": "2.00",
			"satuanMurni": "Unit",
			"koefisienMurni": "2 Unit",
			"nilaiMurni": 500000,
			"totalMurni": 1000000,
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

## 2. Get Detail RKA Pendapatan

**Endpoint**: `GET /perencanaan/rka/pendapatan/:id`  
**Description**: Get detailed information about a specific RKA Pendapatan entry by ID.  
**Auth**: Requires `prnc_rka_pendapatan: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data RKA Pendapatan tidak ditemukan
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"tahun": 2026,
	"daerahId": "uuid",
	"unitId": "uuid",
	"skpdId": "uuid",
	"rkaSkpdId": "uuid",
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
	"volumeMurni": "2.00",
	"satuanMurni": "Unit",
	"koefisienMurni": "2 Unit",
	"nilaiMurni": 500000,
	"totalMurni": 1000000,
	"jadwalId": "uuid"
}
```

---

## 3. Create RKA Pendapatan

**Endpoint**: `POST /perencanaan/rka/pendapatan`  
**Description**: Create a new RKA Pendapatan entry. Volume/nilai/satuan are required. Optionally, murni values (`volumeMurni`, `nilaiMurni`, `satuanMurni`) can be provided together for a perubahan (amendment) schedule. The system will automatically calculate koefisien and total values. Can only be done if the target RKA Jadwal is active and not expired.  
**Auth**: Requires `prnc_rka_pendapatan: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field         | Type      | Required | Description                                                                                            |
| :------------ | :-------- | :------: | :----------------------------------------------------------------------------------------------------- |
| `tahun`       | `integer` |   Yes    | Budget year (min: 2000)                                                                                |
| `daerahId`    | `uuid`    |   Yes    | Daerah ID                                                                                              |
| `unitId`      | `uuid`    |   Yes    | Unit ID (Sub SKPD)                                                                                     |
| `skpdId`      | `uuid`    |   Yes    | SKPD ID                                                                                                |
| `rkaSkpdId`   | `uuid`    |   Yes    | RKA SKPD ID                                                                                            |
| `akunId`      | `uuid`    |   Yes    | Akun ID                                                                                                |
| `uraian`      | `string`  |   Yes    | Description (min length: 3, max length: 500)                                                           |
| `keterangan`  | `string`  |    No    | Additional remarks (max length: 500)                                                                   |
| `jadwalId`    | `uuid`    |   Yes    | RKA Jadwal ID                                                                                          |
| `volume`      | `string`  |   Yes    | Positive integer (must be > 0)                                                                         |
| `satuan`      | `string`  |   Yes    | Unit descriptor (min length: 1)                                                                        |
| nilai         | integer   |   Yes    | Non-negative integer representing unit price                                                           |
| `volumeMurni` | `string`  |    No    | Positive integer for murni stage (> 0). Must be supplied together with `satuanMurni` and `nilaiMurni`. |
| `satuanMurni` | `string`  |    No    | Unit descriptor for murni stage. Must be supplied together with `volumeMurni` and `nilaiMurni`.        |
| nilaiMurni    | integer   |    No    | Non-negative integer for murni stage. Must be supplied together with `volumeMurni` and `satuanMurni`.  |

### Errors

- `400 Bad Request`: Validation error on request body (missing fields, incomplete calculation groups, invalid values, unknown fields)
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
	"unitId": "uuid",
	"skpdId": "uuid",
	"rkaSkpdId": "uuid",
	"akunId": "uuid",
	"uraian": "string",
	"keterangan": "string",
	"volume": "2.00",
	"satuan": "Unit",
	"koefisien": "2 Unit",
	"nilai": 500000,
	"total": 1000000,
	"volumeMurni": "2.00",
	"satuanMurni": "Unit",
	"koefisienMurni": "2 Unit",
	"nilaiMurni": 500000,
	"totalMurni": 1000000,
	"jadwalId": "uuid",
	"createdAt": "ISO8601",
	"createdBy": "uuid",
	"updatedAt": "ISO8601",
	"updatedBy": "uuid"
}
```

---

## 4. Update RKA Pendapatan

**Endpoint**: `PATCH /perencanaan/rka/pendapatan/:id`  
**Description**: Update an existing RKA Pendapatan entry. If calculating fields are updated, they must be supplied together in complete groups (either `volume`, `nilai`, `satuan` or `volumeMurni`, `nilaiMurni`, `satuanMurni`). Can only be updated if the associated RKA Jadwal is active and not expired.  
**Auth**: Requires `prnc_rka_pendapatan: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

All business fields from Create are optional. If updating calculation fields, they must be supplied as complete groups.

### Errors

- `400 Bad Request`: Validation error on request body
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data RKA Pendapatan tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat diubah karena jadwal anggaran sudah dikunci (`JADWAL_LOCKED`) atau sudah melewati batas waktu (`JADWAL_EXPIRED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"tahun": 2026,
	"daerahId": "uuid",
	"unitId": "uuid",
	"skpdId": "uuid",
	"rkaSkpdId": "uuid",
	"akunId": "uuid",
	"uraian": "string (updated)",
	"keterangan": "string",
	"volume": "3.00",
	"satuan": "Unit",
	"koefisien": "3 Unit",
	"nilai": 500000,
	"total": 1500000,
	"volumeMurni": "2.00",
	"satuanMurni": "Unit",
	"koefisienMurni": "2 Unit",
	"nilaiMurni": 500000,
	"totalMurni": 1000000,
	"jadwalId": "uuid",
	"createdAt": "ISO8601",
	"createdBy": "uuid",
	"updatedAt": "ISO8601",
	"updatedBy": "uuid"
}
```

---

## 5. Delete RKA Pendapatan

**Endpoint**: `DELETE /perencanaan/rka/pendapatan/:id`  
**Description**: Delete an RKA Pendapatan entry. Can only be done if the associated RKA Jadwal is active and not expired.  
**Auth**: Requires `prnc_rka_pendapatan: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data RKA Pendapatan tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena jadwal anggaran sudah dikunci (`JADWAL_LOCKED`) atau sudah melewati batas waktu (`JADWAL_EXPIRED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{ "deleted": true }
```
