# Perencanaan Rka Kegiatan

Dokumentasi API untuk mengelola perencanaan RKA Kegiatan.

---

## 1. List Perencanaan RKA Kegiatan

**Endpoint**: `GET /perencanaan/rka/kegiatan`
**Description**: Mendapatkan daftar perencanaan RKA Kegiatan dengan pagination dan filter.
**Auth**: Requires `prnc_rka_giat: list` permission.

### Query Parameters

| Field      | Type      | Required | Description                      |
| :--------- | :-------- | :------: | :------------------------------- |
| `page`     | `integer` |    No    | Current page number (default: 1) |
| `limit`    | `integer` |    No    | Items per page (default: 10)     |
| `search`   | `string`  |    No    | Search by name                   |
| `jadwalId` | `uuid`    |    No    | Filter by Jadwal RKA ID          |

### Response

- `200 OK`: Berhasil mendapatkan daftar.
```json
{
	"items": [
		{
			"id": "uuid",
			"sipdBlId": 123,
			"giatId": "uuid",
			"kodeBl": "5.1.01...",
			"sasaran": "Sasaran Kegiatan",
			"jadwalId": "uuid",
			"updatedAt": "2026-04-15T00:00:00Z",
			"updatedBy": "uuid",
			"createdAt": "2026-04-15T00:00:00Z",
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

## 2. Get Detail Perencanaan RKA Kegiatan

**Endpoint**: `GET /perencanaan/rka/kegiatan/:id`
**Description**: Mendapatkan detail lengkap satu perencanaan RKA Kegiatan.
**Auth**: Requires `prnc_rka_giat: get` permission.

### Response

- `200 OK`: Berhasil mendapatkan detail.
```json
{
	"id": "uuid",
	"sipdBlId": 123,
	"giatId": "uuid",
	"kodeBl": "5.1.01...",
	"sasaran": "Sasaran Kegiatan",
	"jadwalId": "uuid",
	"updatedAt": "2026-04-15T00:00:00Z",
	"updatedBy": "uuid",
	"createdAt": "2026-04-15T00:00:00Z",
	"createdBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" }
}
```

- `404 Not Found`: Data tidak ditemukan.

---

## 3. Create Perencanaan RKA Kegiatan

**Endpoint**: `POST /perencanaan/rka/kegiatan`
**Description**: Membuat perencanaan RKA Kegiatan baru.
**Auth**: Requires `prnc_rka_giat: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field      | Type              | Required | Description          |
| :--------- | :---------------- | :------: | :------------------- |
| `sipdBlId` | `integer \| null` |    No    | ID Belanja dari SIPD |
| `giatId`   | `uuid`            | **Yes**  | ID Kegiatan          |
| `kodeBl`   | `string \| null`  |    No    | Kode Belanja         |
| `sasaran`  | `string`          | **Yes**  | Sasaran kegiatan     |
| `jadwalId` | `uuid`            | **Yes**  | ID Jadwal RKA        |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

---

## 4. Update Perencanaan RKA Kegiatan

**Endpoint**: `PATCH /perencanaan/rka/kegiatan/:id`
**Description**: Memperbarui data perencanaan RKA Kegiatan.
**Auth**: Requires `prnc_rka_giat: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

All fields from Create are optional. At least one must be provided.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data tidak ditemukan
- `500 Internal Server Error`: Server-side failure

---

## 5. Delete Perencanaan RKA Kegiatan

**Endpoint**: `DELETE /perencanaan/rka/kegiatan/:id`
**Description**: Menghapus perencanaan RKA Kegiatan.
**Auth**: Requires `prnc_rka_giat: delete` permission.

### Response

- `200 OK`: Berhasil dihapus (`{ "deleted": true }`).
- `404 Not Found`: Data tidak ditemukan.

---

## 6. Count Perencanaan RKA Kegiatan

**Endpoint**: `GET /perencanaan/rka/kegiatan/count`
**Description**: Mendapatkan total jumlah perencanaan RKA Kegiatan matching the filters.
**Auth**: Requires `prnc_rka_giat: list` permission.

### Query Parameters

| Field      | Type     | Required | Description             |
| :--------- | :------- | :------: | :---------------------- |
| `search`   | `string` |    No    | Search by name          |
| `jadwalId` | `uuid`   |    No    | Filter by Jadwal RKA ID |

### Response

- `200 OK`: Berhasil mendapatkan jumlah.
```json
{ "count": 10 }
```
