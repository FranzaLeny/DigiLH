# Umum Penomoran

**Base URL**: /umum/penomoran

## 1. List Penomoran

**Endpoint**: `GET /umum/penomoran`
**Description**: Retrieve a paginated list of Penomoran.
**Auth**: Requires `penomoran: list` permission.

### Query Parameters

| Field           | Type               | Required | Description                                                                 |
| :-------------- | :----------------- | :------: | :-------------------------------------------------------------------------- |
| `page`          | `integer`          |    No    | Current page number (default: 1)                                            |
| `limit`         | `integer`          |    No    | Items per page (default: 10)                                                |
| `search`        | `string`           |    No    | Search by name                                                              |
| `skpdId`        | `uuid \| array`    |    No    | Filter by SKPD ID(s)                                                        |
| `status`        | `integer \| array` |    No    | Filter by status code(s)                                                    |
| `tahun`         | `integer`          |    No    | Filter berdasarkan tahun (Default: Tahun berjalan)                          |
| `jenisNaskahId` | `uuid \| array`    |    No    | Filter by Jenis Naskah ID(s)                                                |
| `kategori`      | `string \| array`  |    No    | Filter by kategori (`SURAT-KELUAR`, `SPD`, `SPT`, `SURAT-KEPUTUSAN`, `LHU`) |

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
			"status": 10,
			"nama": "Surat Dinas OPD 2026",
			"updatedBy": "uuid",
			"deskripsi": "Penomoran untuk surat dinas OPD tahun 2026",
			"jenisNaskahId": "uuid",
			"kategori": "SURAT-KELUAR",
			"nomorUrut": 42,
			"tahun": 2026,
			"tanggalTerakhir": "2026-04-07",
			"keterangan": null,
			"skpdId": "uuid",
			"kode": "SD",
			"template": "{klasifikasi}/{nomor}/{kodeSkpd}/{bulanRomawi}/{tahun}",
			"kodeSkpd": "DLH"
		}
	],
	"meta": {
		"total": 100,
		"totalPages": 10,
		"currentPage": 1,
		"nextPage": 2,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Penomoran Detail

**Endpoint**: `GET /umum/penomoran/:id`
**Description**: Get full detailed object of a Penomoran including relations.
**Auth**: Requires `penomoran: get` permission.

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
	"id": "uuid",
	"jenisNaskahId": "uuid",
	"kategori": "SURAT-KELUAR",
	"jenisNaskah": {
		"id": "uuid",
		"nama": "Surat Dinas OPD",
		"kode": "SD",
		"isTerpusat": false,
		"status": 10
	},
	"tahun": 2026,
	"skpdId": "uuid",
	"nama": "Surat Dinas OPD 2026",
	"nomorUrut": 42,
	"tanggalTerakhir": "2026-04-07",
	"deskripsi": "string",
	"keterangan": "string",
	"status": 10,
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"skpd": {
		"status": 10,
		"skpdId": null,
		"nama": "Dinas Lingkungan Hidup",
		"kode": "DLH",
		"singkatan": "DLH"
	},
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"kode": "SD",
	"template": "{klasifikasi}/{nomor}/{kodeSkpd}/{bulanRomawi}/{tahun}",
	"kodeSkpd": "DLH"
}
```

---

## 3. Create Penomoran

**Endpoint**: `POST /umum/penomoran`
**Description**: Create a new Penomoran.
**Auth**: Requires `penomoran: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field           | Type     | Required | Description                                                                                |
| :-------------- | :------- | :------: | :----------------------------------------------------------------------------------------- |
| `nama`          | `string` | **Yes**  | Identity name of the penomoran                                                             |
| `jenisNaskahId` | `uuid`   | **Yes**  | Jenis Naskah ID                                                                            |
| `tahun`         | `number` | **Yes**  | Fiscal year                                                                                |
| `skpdId`        | `uuid`   | **Yes**  | Owner SKPD ID                                                                              |
| `kategori`      | `string` |    No    | Kategori (`SURAT-KELUAR`, `SPD`, `SPT`, `SURAT-KEPUTUSAN`, `LHU`; default: `SURAT-KELUAR`) |
| `nomorUrut`     | `number` |    No    | Initial number (default: 0)                                                                |
| `deskripsi`     | `string` |    No    | Long description                                                                           |
| `keterangan`    | `string` |    No    | Additional notes                                                                           |
| `kode`          | `string` |    No    | Short code                                                                                 |
| `template`      | `string` |    No    | Default numbering template                                                                 |
| `kodeSkpd`      | `string` |    No    | SKPD code                                                                                  |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Jenis Naskah tidak ditemukan
- `409 Conflict`: Penomoran untuk Jenis Naskah, SKPD, dan tahun tersebut sudah ada (`DUPLICATE_DATA`)
- `422 Unprocessable Entity`: Jenis Naskah tidak aktif (`JENIS_NASKAH_INACTIVE`)
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (201 Created)
```json
{
	"id": "uuid",
	"jenisNaskahId": "uuid",
	"kategori": "SURAT-KELUAR",
	"tahun": 2026,
	"skpdId": "uuid",
	"nama": "Surat Dinas OPD 2026",
	"nomorUrut": 0,
	"kode": "SD",
	"template": "{klasifikasi}/{nomor}/{kodeSkpd}/{bulanRomawi}/{tahun}",
	"kodeSkpd": "DLH",
	"status": 0
}
```

---

## 4. Update Penomoran

**Endpoint**: `PATCH /umum/penomoran/:id`
**Description**: Update existing Penomoran.
**Auth**: Requires `penomoran: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from Create are optional (`tanggalTerakhir` also allowed). At least one must be provided. `status` cannot be included in this object.

### Errors

- `400 Bad Request`: Validation error on request input
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `409 Conflict`: Penomoran untuk Jenis Naskah, SKPD, dan tahun tersebut sudah ada (`DUPLICATE_DATA`)
- `422 Unprocessable Entity`: Data tidak dapat diubah karena batasan status atau Jenis Naskah tidak aktif
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"jenisNaskahId": "uuid",
	"tahun": 2026,
	"skpdId": "uuid",
	"nama": "Surat Dinas OPD 2026",
	"nomorUrut": 42,
	"kode": "SD",
	"template": "{klasifikasi}/{nomor}/{kodeSkpd}/{bulanRomawi}/{tahun}",
	"kodeSkpd": "DLH",
	"status": 10
}
```

---

## 5. Delete Penomoran

**Endpoint**: `DELETE /umum/penomoran/:id`
**Description**: Permanently delete a Penomoran record.
**Auth**: Requires `penomoran: delete` permission.

### Errors

- `400 Bad Request`: Validation error on request input
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data dengan status Aktif tidak dapat dihapus lagi
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "deleted": true }
```

---

## 6. Copy Penomoran to Next Year (Custom)

**Endpoint**: `POST /umum/penomoran/salin-tahun`
**Description**: Copy active Penomoran counters from `tahunSumber` to `tahunTujuan` with `nomorUrut` reset to 0 and `status` set to DRAFT.
**Auth**: Requires `penomoran: create` permission.

### Request Body (JSON)

| Field         | Type      | Required | Description                   |
| :------------ | :-------- | :------: | :---------------------------- |
| `tahunSumber` | `integer` | **Yes**  | Source fiscal year            |
| `tahunTujuan` | `integer` | **Yes**  | Target year (`> tahunSumber`) |
| `skpdId`      | `uuid`    |    No    | Optional filter by SKPD ID    |

### Response

- Success response (201 Created)
```json
{ "items": [] }
```

---

## 7. List Jenis Naskah

**Endpoint**: `GET /umum/penomoran/jenis-naskah`
**Description**: Retrieve a paginated list of Jenis Naskah.
**Auth**: Requires `penomoran: list` permission.

### Query Parameters

| Field        | Type               | Required | Description                      |
| :----------- | :----------------- | :------: | :------------------------------- |
| `page`       | `integer`          |    No    | Current page number (default: 1) |
| `limit`      | `integer`          |    No    | Items per page (default: 10)     |
| `search`     | `string`           |    No    | Search by name or code           |
| `status`     | `integer \| array` |    No    | Filter by status code(s)         |
| `isTerpusat` | `boolean`          |    No    | Filter centralized Jenis Naskah  |

### Response

- Success response (200 OK)
```json
{
	"items": [
		{
			"id": "uuid",
			"nama": "Surat Dinas OPD",
			"kode": "SD",
			"isTerpusat": false,
			"deskripsi": null,
			"status": 10,
			"updatedAt": "2026-04-07T10:00:00.000Z"
		}
	],
	"meta": {
		"total": 58,
		"totalPages": 6,
		"currentPage": 1,
		"nextPage": 2,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 8. Get Jenis Naskah Detail

**Endpoint**: `GET /umum/penomoran/jenis-naskah/:id`
**Description**: Get detailed information of a Jenis Naskah.
**Auth**: Requires `penomoran: get` permission.

---

## 9. Create Jenis Naskah

**Endpoint**: `POST /umum/penomoran/jenis-naskah`
**Description**: Create a new Jenis Naskah.
**Auth**: Requires `penomoran: create` permission.

| Field        | Type      | Required | Description                           |
| :----------- | :-------- | :------: | :------------------------------------ |
| `nama`       | `string`  | **Yes**  | Jenis Naskah name                     |
| `kode`       | `string`  |    No    | Short code (e.g. `ST`, `SPPD`, `LHU`) |
| `isTerpusat` | `boolean` |    No    | Centralized flag (default: false)     |
| `deskripsi`  | `string`  |    No    | Optional description                  |

---

## 10. Update Jenis Naskah

**Endpoint**: `PATCH /umum/penomoran/jenis-naskah/:id`
**Description**: Update a Jenis Naskah.
**Auth**: Requires `penomoran: update` permission.

---

## 11. Delete Jenis Naskah

**Endpoint**: `DELETE /umum/penomoran/jenis-naskah/:id`
**Description**: Delete a Jenis Naskah (returns `409 DATA_IN_USE` if referenced).
**Auth**: Requires `penomoran: delete` permission.

---

## 12. Count Records (Custom)

**Endpoint**: `GET /umum/penomoran/count`
**Description**: Get total count for Penomoran based on criteria.
**Auth**: Requires `penomoran: list` permission.

| Field           | Type               | Required | Description                                                                 |
| :-------------- | :----------------- | :------: | :-------------------------------------------------------------------------- |
| `skpdId`        | `uuid \| array`    |    No    | Filter by SKPD ID(s)                                                        |
| `tahun`         | `integer`          |    No    | Filter berdasarkan tahun (Default: Tahun berjalan)                          |
| `jenisNaskahId` | `uuid \| array`    |    No    | Filter by Jenis Naskah ID(s)                                                |
| `kategori`      | `string \| array`  |    No    | Filter by kategori (`SURAT-KELUAR`, `SPD`, `SPT`, `SURAT-KEPUTUSAN`, `LHU`) |
| `status`        | `integer \| array` |    No    | Filter by status code(s)                                                    |
| `search`        | `string`           |    No    | Search by name                                                              |
