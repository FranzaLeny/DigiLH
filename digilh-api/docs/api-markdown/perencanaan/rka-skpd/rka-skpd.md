# Perencanaan RKA SKPD

**Base URL**: `/perencanaan/rka/skpd`

---

## 1. List RKA SKPD

**Endpoint**: `GET /perencanaan/rka/skpd`  
**Description**: Get a list of RKA SKPD entries for a specific RKA Jadwal or year.  
**Auth**: Requires `prnc_rka_skpd: list` permission.

### Query Parameters

| Field      | Type      | Required | Description                                                |
| :--------- | :-------- | :------: | :--------------------------------------------------------- |
| `page`     | `integer` |    No    | Current page number (default: 1)                           |
| `limit`    | `integer` |    No    | Items per page (default: 10, max: 100)                     |
| `search`   | `string`  |    No    | Search query (matches SKPD code or name)                   |
| `tahun`    | `integer` |    No    | Filter by fiscal year (default: Current Year)              |
| `jadwalId` | `uuid`    |    No    | Filter by RKA Jadwal ID (required if `tahun` not provided) |

### Errors

- `400 Bad Request`: Validation error on query parameters (e.g., neither `tahun` nor `jadwalId` provided)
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
			"skpdId": "uuid",
			"kodeSkpd": "string",
			"namaSkpd": "string",
			"batasanPagu": 1000000000,
			"setPaguGiat": "500000000.00",
			"rinciGiat": "450000000.00",
			"totalGiat": 5,
			"jadwalId": "uuid",
			"tapdId": "uuid"
		}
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

## 2. Get Detail RKA SKPD

**Endpoint**: `GET /perencanaan/rka/skpd/:id`  
**Description**: Get detailed information about a specific RKA SKPD entry by ID.  
**Auth**: Requires `prnc_rka_skpd: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data RKA SKPD tidak ditemukan
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"tahun": 2026,
	"skpdId": "uuid",
	"kodeSkpd": "string",
	"namaSkpd": "string",
	"batasanPagu": 1000000000,
	"setPaguGiat": "500000000.00",
	"rinciGiat": "450000000.00",
	"totalGiat": 5,
	"jadwalId": "uuid",
	"tapdId": "uuid"
}
```

---

## 3. Update RKA SKPD

**Endpoint**: `PATCH /perencanaan/rka/skpd/:id`  
**Description**: Update RKA SKPD configuration fields (e.g., set boundaries/limits). Only editable when the associated RKA Jadwal is active and not expired.  
**Auth**: Requires `prnc_rka_skpd: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

At least one field must be provided.

| Field         | Type      | Required | Description                            |
| :------------ | :-------- | :------: | :------------------------------------- |
| `tapdId`      | `uuid`    |    No    | TAPD configuration ID                  |
| `batasanPagu` | `integer` |    No    | Pagu limit for SKPD (positive integer) |

### Errors

- `400 Bad Request`: Validation error on request body (missing fields, invalid values, unknown fields)
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data RKA SKPD tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat diubah karena jadwal anggaran sudah dikunci (`JADWAL_LOCKED`) atau sudah melewati batas waktu (`JADWAL_EXPIRED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"tahun": 2026,
	"daerahId": "uuid",
	"skpdId": "uuid",
	"unitId": "uuid",
	"tapdId": "uuid",
	"batasanPagu": 1000000000,
	"jadwalId": "uuid",
	"updatedAt": "ISO8601",
	"updatedBy": "uuid",
	"createdAt": "ISO8601",
	"createdBy": "uuid"
}
```

---

## 4. Create Kepala SKPD

**Endpoint**: `POST /perencanaan/rka/skpd/:id/kepala`  
**Description**: Add kepala SKPD data to an RKA SKPD entry.  
**Auth**: Requires `prnc_rka_skpd: update` permission.

### Request Body (JSON)

| Field                 | Type           | Required | Description                                          |
| :-------------------- | :------------- | :------: | :--------------------------------------------------- |
| `skpdId`              | `uuid`         |    No    | SKPD ID (either `skpdId` or `subSkpdId` is required) |
| `subSkpdId`           | `uuid`         |    No    | Sub SKPD ID                                          |
| `namaKepalaSkpd`      | `string`       | **Yes**  | Full name of Head of SKPD (max 127 chars)            |
| `nipKepalaSkpd`       | `string`       | **Yes**  | NIP of Head of SKPD (max 63 chars)                   |
| `jabatanKepalaSkpd`   | `string`       | **Yes**  | Position name (max 127 chars)                        |
| `pangkatKepalaSkpd`   | `string`       | **Yes**  | Rank title (max 127 chars)                           |
| `kepalaSkpdPegawaiId` | `uuid \| null` |    No    | Associated Employee ID                               |

### Errors

- `400 Bad Request`: Validation error on request body
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `422 Unprocessable Entity`: Jadwal anggaran sudah dikunci atau melewati batas waktu
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"rkaSkpdId": "uuid",
	"skpdId": "uuid",
	"namaKepalaSkpd": "string",
	"nipKepalaSkpd": "string",
	"jabatanKepalaSkpd": "string",
	"pangkatKepalaSkpd": "string",
	"kepalaSkpdPegawaiId": "uuid | null"
}
```

---

## 5. Update Kepala SKPD

**Endpoint**: `PATCH /perencanaan/rka/skpd/:id/kepala`  
**Description**: Update kepala SKPD information by Kepala SKPD ID.  
**Auth**: Requires `prnc_rka_skpd: update` permission.

### Request Body (JSON)

| Field                 | Type           | Required | Description               |
| :-------------------- | :------------- | :------: | :------------------------ |
| `namaKepalaSkpd`      | `string`       |    No    | Full name of Head of SKPD |
| `nipKepalaSkpd`       | `string`       |    No    | NIP of Head of SKPD       |
| `jabatanKepalaSkpd`   | `string`       |    No    | Position name             |
| `pangkatKepalaSkpd`   | `string`       |    No    | Rank title                |
| `kepalaSkpdPegawaiId` | `uuid \| null` |    No    | Associated Employee ID    |

### Errors

- `400 Bad Request`: Validation error on request body
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Kepala SKPD tidak ditemukan
- `422 Unprocessable Entity`: Jadwal anggaran sudah dikunci atau melewati batas waktu
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"rkaSkpdId": "uuid",
	"namaKepalaSkpd": "string",
	"nipKepalaSkpd": "string",
	"jabatanKepalaSkpd": "string",
	"pangkatKepalaSkpd": "string",
	"kepalaSkpdPegawaiId": "uuid | null"
}
```

---

## 6. Get Kepala SKPD Detail / List

**Endpoint**: `GET /perencanaan/rka/skpd/:id/kepala`  
**Description**: Get kepala SKPD details or list for an RKA SKPD entry.  
**Auth**: Requires `prnc_rka_skpd: get` permission.

### Query Parameters

| Field       | Type   | Required | Description           |
| :---------- | :----- | :------: | :-------------------- |
| `skpdId`    | `uuid` |    No    | Filter by SKPD ID     |
| `subSkpdId` | `uuid` |    No    | Filter by Sub SKPD ID |

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
[
	{
		"id": "uuid",
		"rkaSkpdId": "uuid",
		"skpdId": "uuid",
		"namaKepalaSkpd": "string",
		"nipKepalaSkpd": "string",
		"jabatanKepalaSkpd": "string",
		"pangkatKepalaSkpd": "string",
		"kepalaSkpdPegawaiId": "uuid | null"
	}
]
```
