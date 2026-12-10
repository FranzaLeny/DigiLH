# Perencanaan Rka Sub Kegiatan

**Base URL**: /perencanaan/rka/sub-kegiatan

---

## 1. List Perencanaan RKA Sub Kegiatan

**Endpoint**: `GET /perencanaan/rka/sub-kegiatan`
**Description**: Mendapatkan daftar perencanaan RKA Sub Kegiatan (Sub Belanja Langsung). Jika `jadwalId` tidak disertakan, sistem akan mengembalikan data yang bersifat aktif (`rkaSubGiatAktifId` bernilai NULL).
**Auth**: Requires `prnc_rka_sub_giat: list` permission.

### Query Parameters

| Field       | Type      | Required | Description                                        |
| :---------- | :-------- | :------: | :------------------------------------------------- |
| `page`      | `integer` |    No    | Current page number (default: 1)                   |
| `limit`     | `integer` |    No    | Items per page (default: 10)                       |
| `search`    | `string`  |    No    | Search query                                       |
| `jadwalId`  | `uuid`    |    No    | Filter by Jadwal RKA ID                            |
| `rkaGiatId` | `uuid`    |    No    | Filter by RKA Kegiatan ID                          |
| `skpdId`    | `uuid`    |    No    | Filter by SKPD ID                                  |
| `subSkpdId` | `uuid`    |    No    | Filter by Sub SKPD (Unit) ID                       |
| `tahun`     | `integer` |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |

### Errors

- `400 Bad Request`: Validation error on request input:
- `query` → invalid or missing query parameters (page, limit, search, jadwalId, rkaGiatId)
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"items": [
		{
			"id": "uuid",
			"sipdDaerahId": 1,
			"sipdBidurId": 1,
			"sipdSubSkpdId": 1,
			"sipdProgramId": 1,
			"sipdSkpdId": 1,
			"sipdBlId": 1,
			"sipdGiatId": 1,
			"sipdSubGiatId": 1,
			"sipdSubBlId": null,
			"daerahId": "uuid",
			"bidurId": "uuid",
			"subGiatId": "uuid",
			"giatId": "uuid",
			"programId": "uuid",
			"skpdId": "uuid",
			"subSkpdId": "uuid",
			"rkaGiatId": "uuid",
			"rkaGiatMurniId": null,
			"rkaSubGiatMurniId": null,
			"rkaSubGiatAktifId": "uuid",
			"waktuAwal": 0,
			"waktuAkhir": 0,
			"kodeSbl": "string",
			"kodeSubGiat": "string",
			"namaSubGiat": "string",
			"kodeBidur": "string",
			"namaBidur": "string",
			"kodeGiat": "string",
			"namaGiat": "string",
			"kodeProgram": "string",
			"namaProgram": "string",
			"kodeSkpd": "string",
			"namaSkpd": "string",
			"kodeSubSkpd": "string",
			"namaSubSkpd": "string",
			"pagu": 0,
			"paguMurni": 0,
			"paguIndikatif": 0,
			"paguNDepan": 0,
			"paguNLalu": 0,
			"paguN2Depan": 0,
			"paguN2Lalu": 0,
			"rkpdMurni": 0,
			"rkpdPak": 0,
			"kuaMurni": 0,
			"kuaPak": 0,
			"jadwalId": "uuid",
			"jadwalMurniId": null,
			"kunciBl": 0,
			"kunciBlRinci": 0,
			"outputTeks": null,
			"updatedAt": "ISO8601",
			"updatedBy": "uuid",
			"createdAt": "ISO8601",
			"createdBy": "uuid"
		}
	],
	"meta": {
		"total": 0,
		"totalPages": 0,
		"currentPage": 0,
		"nextPage": null,
		"prevPage": null,
		"limit": 0
	}
}
```

---

## 2. Get Detail Perencanaan RKA Sub Kegiatan

**Endpoint**: `GET /perencanaan/rka/sub-kegiatan/:id`
**Description**: Mendapatkan detail perencanaan RKA Sub Kegiatan berdasarkan ID.
**Auth**: Requires `prnc_rka_sub_giat: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data tidak ditemukan
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response (Full object with relations)
```json
{
	"id": "uuid",
	"...": "...",
	"rkaGiat": { "id": "uuid", "giatId": "uuid", "kodeBl": "string", "sasaran": "string" },
	"rkaGiatMurni": null,
	"rkaSubGiatMurni": null,
	"rkaJadwal": { "id": "uuid", "tahun": 2026, "namaSubTahap": "string" },
	"rkaJadwalMurni": null,
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" }
}
```

---

## 3. Create Perencanaan RKA Sub Kegiatan

**Endpoint**: `POST /perencanaan/rka/sub-kegiatan`
**Description**: Membuat data baru perencanaan RKA Sub Kegiatan.
**Auth**: Requires `prnc_rka_sub_giat: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

Includes all fields from the RKA Sub Kegiatan schema (SIPD IDs, Pagus, Jadwal IDs, etc.).

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `422 Unprocessable Entity`: Jadwal anggaran sudah dikunci (`JADWAL_LOCKED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `201 Created`: Success response
```json
{ "id": "uuid", "namaSubGiat": "string", "...": "..." }
```

---

## 4. Update Perencanaan RKA Sub Kegiatan

**Endpoint**: `PATCH /perencanaan/rka/sub-kegiatan/:id`
**Description**: Memperbarui data perencanaan RKA Sub Kegiatan berdasarkan ID.
**Auth**: Requires `prnc_rka_sub_giat: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

All business fields from Create are optional. At least one must be provided.

#### Special: Lock Update

You can update `kunciBl` or `kunciBlRinci`. However, you can only provide **exactly one** of these fields in a single request. Mixing these lock fields with other business fields is allowed as long as only one lock field is present.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, **unknown fields**, or empty data
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data tidak ditemukan
- `422 Unprocessable Entity`: Jadwal anggaran sudah dikunci (`JADWAL_LOCKED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{ "id": "uuid", "namaSubGiat": "string (updated)", "...": "..." }
```

---

## 5. Delete Perencanaan RKA Sub Kegiatan

**Endpoint**: `DELETE /perencanaan/rka/sub-kegiatan/:id`
**Description**: Menghapus data perencanaan RKA Sub Kegiatan berdasarkan ID.
**Auth**: Requires `prnc_rka_sub_giat: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data tidak ditemukan
- `422 Unprocessable Entity`: Jadwal anggaran sudah dikunci (`JADWAL_LOCKED`)
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{ "deleted": true }
```

---

## 6. Count Perencanaan RKA Sub Kegiatan

**Endpoint**: `GET /perencanaan/rka/sub-kegiatan/count`
**Description**: Mendapatkan total jumlah perencanaan RKA Sub Kegiatan matching the filters.
**Auth**: Requires `prnc_rka_sub_giat: list` permission.

### Query Parameters

| Field       | Type      | Required | Description                                        |
| :---------- | :-------- | :------: | :------------------------------------------------- |
| `search`    | `string`  |    No    | Search query                                       |
| `jadwalId`  | `uuid`    |    No    | Filter by Jadwal RKA ID                            |
| `rkaGiatId` | `uuid`    |    No    | Filter by RKA Kegiatan ID                          |
| `skpdId`    | `uuid`    |    No    | Filter by SKPD ID                                  |
| `subSkpdId` | `uuid`    |    No    | Filter by Sub SKPD (Unit) ID                       |
| `tahun`     | `integer` |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |

### Response

- `200 OK`: Berhasil mendapatkan jumlah.
```json
{ "count": 15 }
```
