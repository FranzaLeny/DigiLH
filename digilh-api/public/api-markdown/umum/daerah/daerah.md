# Umum Daerah

**Base URL**: `/umum/daerah`

---

## 1. List Daerah

**Endpoint**: `GET /umum/daerah`  
**Description**: Retrieve a paginated list of regional administrative areas (Daerah) filtered by hierarchy level and parent identifiers.  
**Auth**: Requires `daerah: list` permission.

### Query Parameters

| Field       | Type               |  Required   | Description                                                                                     |
| :---------- | :----------------- | :---------: | :---------------------------------------------------------------------------------------------- |
| `page`      | `integer`          |     No      | Current page number (default: 1)                                                                |
| `limit`     | `integer`          |     No      | Items per page (default: 10)                                                                    |
| `search`    | `string`           |     No      | Search by regional area name (`namaDaerah`)                                                     |
| `level`     | `integer`          |     No      | Hierarchy level: `2` (Provinsi), `3` (Kab/Kota), `4` (Kecamatan), `5` (Kel/Desa). Default: `2`. |
| `propId`    | `uuid`             | Conditional | Required when `level` is 3, 4, or 5. Forbidden when `level` is 2.                               |
| `kabKotaId` | `uuid`             | Conditional | Required when `level` is 4 or 5.                                                                |
| `camatId`   | `uuid`             | Conditional | Required when `level` is 5.                                                                     |
| `status`    | `integer \| array` |     No      | Filter by status code(s)                                                                        |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `query` → invalid or missing query parameters (e.g. level hierarchy validation failure)
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"items": [
		{
			"id": "uuid",
			"namaDaerah": "Sulawesi Tenggara",
			"level": 2,
			"propId": null,
			"kabKotaId": null,
			"camatId": null,
			"lurahId": null,
			"sipdIdProp": 12,
			"sipdIdKabKota": null,
			"sipdIdCamat": null,
			"sipdIdLurah": null,
			"isDesa": 0,
			"status": 1,
			"createdBy": "uuid"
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

## 2. Get Detail Daerah

**Endpoint**: `GET /umum/daerah/:id`  
**Description**: Get detailed information about a specific regional administrative area.  
**Auth**: Requires `daerah: get` permission.

### Errors

- `400 Bad Request`: Validation error on request parameters:
  - `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data Daerah tidak ditemukan.
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"namaDaerah": "Sulawesi Tenggara",
	"level": 2,
	"propId": null,
	"kabKotaId": null,
	"camatId": null,
	"lurahId": null,
	"sipdIdProp": 12,
	"sipdIdKabKota": null,
	"sipdIdCamat": null,
	"sipdIdLurah": null,
	"isDesa": 0,
	"status": 1,
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" },
	"provinsi": null,
	"kabKota": null,
	"kecamatan": null,
	"desaKel": null
}
```

---

## 3. Create Daerah

**Endpoint**: `POST /umum/daerah`  
**Description**: Create a new regional administrative area record.  
**Auth**: Requires `daerah: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field           | Type              | Required | Description                                    |
| :-------------- | :---------------- | :------: | :--------------------------------------------- |
| `namaDaerah`    | `string`          | **Yes**  | Name of the regional area                      |
| `level`         | `integer`         | **Yes**  | Level (`2`, `3`, `4`, `5`)                     |
| `propId`        | `uuid \| null`    |    No    | Province ID                                    |
| `kabKotaId`     | `uuid \| null`    |    No    | Regency/City ID                                |
| `camatId`       | `uuid \| null`    |    No    | District ID                                    |
| `lurahId`       | `uuid \| null`    |    No    | Village ID                                     |
| `sipdIdProp`    | `integer \| null` |    No    | SIPD Province ID                               |
| `sipdIdKabKota` | `integer \| null` |    No    | SIPD Regency/City ID                           |
| `sipdIdCamat`   | `integer \| null` |    No    | SIPD District ID                               |
| `sipdIdLurah`   | `integer \| null` |    No    | SIPD Village ID                                |
| `isDesa`        | `integer`         |    No    | `1` for Desa, `0` for Kelurahan (default: `0`) |

### Errors

- `400 Bad Request`: Validation error on request body:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- `201 Created`: Success response
```json
{
	"id": "uuid",
	"namaDaerah": "Sulawesi Tenggara",
	"level": 2,
	"propId": null,
	"kabKotaId": null,
	"camatId": null,
	"lurahId": null,
	"sipdIdProp": 12,
	"sipdIdKabKota": null,
	"sipdIdCamat": null,
	"sipdIdLurah": null,
	"isDesa": 0,
	"status": 0,
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 4. Update Daerah

**Endpoint**: `PATCH /umum/daerah/:id`  
**Description**: Update an existing regional administrative area.  
**Auth**: Requires `daerah: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other fields will cause a `400 Bad Request`.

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
- `404 Not Found`: Data Daerah tidak ditemukan.
- `422 Unprocessable Entity`: Data dengan status Aktif tidak dapat diubah lagi.
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"id": "uuid",
	"namaDaerah": "Sulawesi Tenggara",
	"level": 2,
	"propId": null,
	"kabKotaId": null,
	"camatId": null,
	"lurahId": null,
	"sipdIdProp": 12,
	"sipdIdKabKota": null,
	"sipdIdCamat": null,
	"sipdIdLurah": null,
	"isDesa": 0,
	"status": 1,
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z"
}
```

---

## 5. Delete Daerah

**Endpoint**: `DELETE /umum/daerah/:id`  
**Description**: Permanently delete a regional administrative area record.  
**Auth**: Requires `daerah: delete` permission.

### Errors

- `400 Bad Request`: Validation error on request parameters:
  - `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data Daerah tidak ditemukan.
- `422 Unprocessable Entity`: Data dengan status Aktif tidak dapat dihapus lagi.
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{ "deleted": true }
```

---

## 6. Count Daerah

**Endpoint**: `GET /umum/daerah/count`  
**Description**: Get total count of regional administrative areas matching filter criteria.  
**Auth**: Requires `daerah: list` permission.

### Query Parameters

| Field       | Type               |  Required   | Description                          |
| :---------- | :----------------- | :---------: | :----------------------------------- |
| `search`    | `string`           |     No      | Search by name                       |
| `level`     | `integer`          |     No      | Hierarchy level (`2`, `3`, `4`, `5`) |
| `propId`    | `uuid`             | Conditional | Required when `level` is 3, 4, or 5  |
| `kabKotaId` | `uuid`             | Conditional | Required when `level` is 4 or 5      |
| `camatId`   | `uuid`             | Conditional | Required when `level` is 5           |
| `status`    | `integer \| array` |     No      | Filter by status code(s)             |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{ "count": 1 }
```
