# Perencanaan Akun

This module is used to manage Akun Perencanaan, including support for hierarchies (parent-child) and mapping to fiscal years.

---

## 1. List Akun Perencanaan

**Endpoint**: `GET /perencanaan/akun`
**Description**: Retrieve a list of Akun Perencanaan with support for search (by name, code, or description), filtering, and pagination.
**Auth**: Requires `prnc_akun: list` permission.

### Query Parameters

| Field      | Type      | Required | Description                                        |
| :--------- | :-------- | :------: | :------------------------------------------------- |
| `tahun`    | `integer` |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |
| `page`     | `integer` |    No    | Current page number (default: 1)                   |
| `limit`    | `integer` |    No    | Items per page (default: 10)                       |
| `search`   | `string`  |    No    | Search by name, code, or description               |
| `sort`     | `string`  |    No    | Sort field (e.g. `namaAkun`, `-kodeAkun`)          |
| `level`    | `integer` |    No    | Filter by specific hierarchy level (1-7)           |
| `minLevel` | `integer` |    No    | Minimum hierarchy level                            |
| `maxLevel` | `integer` |    No    | Maximum hierarchy level                            |
| `parentId` | `uuid`    |    No    | Filter by Parent ID                                |

#### Global Flags (Optional, can be combined)

| Field         | Type      | Description                       |
| :------------ | :-------- | :-------------------------------- |
| `isLocked`    | `integer` | Filter by locked status (1/0)     |
| `setInput`    | `integer` | Filter by input status (1/0)      |
| `setKabKota`  | `integer` | Filter for Kab/Kota (1/0)         |
| `setProv`     | `integer` | Filter for Province (1/0)         |
| `setPerjadin` | `integer` | Filter for Perjalanan Dinas (1/0) |

#### Categorical Filters (STRICT: Send only ONE of these fields)

> [!IMPORTANT]
> This endpoint uses **Union Validation**. Anda hanya boleh mengirimkan **salah satu** dari field di bawah ini dalam satu request. Mengirimkan lebih dari satu field kategori akan menyebabkan `400 Bad Request`.

| Group             | Fields                                                                                                                                                                                         |
| :---------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lokasi/Lokus**  | `setLokus` (string, e.g., `"blud"`)                                                                                                                                                            |
| **Jenis Utama**   | `isBl`, `isPembiayaan`, `isPendapatan`                                                                                                                                                         |
| **Jenis Belanja** | `isGajiAsn`, `isBarjas`, `isBunga`, `isSubsidi`, `isHibahBrg`, `isHibahUang`, `isSosialBrg`, `isSosialUang`, `isBagiHasil`, `isBankeuUmum`, `isBankeuKhusus`, `isBtt`, `isBos`, `isModalTanah` |

---

### Errors

- `400 Bad Request`: Validation error on query parameters:
- `query` → invalid parameters (e.g., `tahun`, `minLevel`, or `maxLevel` are not numbers)
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

**200 OK**

```json
{
	"items": [
		{
			"id": "uuid",
			"sipdId": 12345,
			"kodeAkun": "5.1.01.01.0001",
			"namaAkun": "Beban Gaji Pokok PNS",
			"level": 5,
			"parentId": "uuid",
			"setInput": 1,
			"setPerjadin": 0,
			"isPendapatan": 0,
			"isBl": 1,
			"isBtt": 0,
			"isPembiayaan": 0,
			"deskripsi": null,
			"createdBy": "uuid",
			"akun": null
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

## 2. Get Detail Akun Perencanaan

**Endpoint**: `GET /perencanaan/akun/:id`
**Description**: Get full detailed information of an Akun Perencanaan by ID.
**Auth**: Requires `prnc_akun: get` permission.

### Errors

- `400 Bad Request`: Invalid ID format (not a UUID)
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Akun Perencanaan not found
- `500 Internal Server Error`: Server-side failure

### Response

**200 OK**

```json
{
	"id": "0194d68e-9c5c-7d92-938a-12e846014e91",
	"parentId": "0194d68e-966a-74fc-892f-ea1575765668",
	"sipdId": 12345,
	"kodeAkun": "5.1.01.01.0001",
	"namaAkun": "Beban Gaji Pokok PNS",
	"sipdDaerahId": 123,
	"sipdJnsDanaId": 1,
	"isBagiHasil": 0,
	"isBankeuKhusus": 0,
	"isBankeuUmum": 0,
	"isBarjas": 0,
	"isBl": 1,
	"isBos": 0,
	"isBtt": 0,
	"isBunga": 0,
	"isGajiAsn": 1,
	"isHibahBrg": 0,
	"isHibahUang": 0,
	"isLocked": 0,
	"isModalTanah": 0,
	"isPembiayaan": 0,
	"isPendapatan": 0,
	"isSosialBrg": 0,
	"isSosialUang": 0,
	"isSubsidi": 0,
	"isTkdn": 0,
	"level": 5,
	"setInput": 1,
	"setKabKota": 1,
	"setLokus": 0,
	"setProv": 1,
	"setPerjadin": 0,
	"deskripsi": "Contoh deskripsi akun",
	"createdBy": "0194d68e-8a0a-7e6e-939e-2f1686940001",
	"updatedBy": "0194d68e-8a0a-7e6e-939e-2f1686940001",
	"createdAt": "2026-04-07T11:45:00.000Z",
	"updatedAt": "2026-04-07T11:45:00.000Z",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" },
	"akun": {
		"id": "0194d68e-966a-74fc-892f-ea1575765668",
		"kodeAkun": "5.1.01",
		"namaAkun": "Belanja Pegawai"
	},
	"subAkun": [],
	"tahun": [{ "tahun": 2024, "akunId": "0194d68e-9c5c-7d92-938a-12e846014e91" }]
}
```

---

## 3. Create Akun Perencanaan

**Endpoint**: `POST /perencanaan/akun`
**Description**: Create a new Akun Perencanaan record and its fiscal year mapping. The `tahun` field (array of integers) must be included.
**Auth**: Requires `prnc_akun: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

Includes all fields from the Akun schema (SIPD IDs, Boolean flags, Level, etc.). The `tahun` field (array of integers) is required.

### Errors

- `400 Bad Request`: Validation error on request body:
  - `body` → required fields are missing, invalid format, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

**201 Created**

```json
{
	"id": "0194d68e-9c5c-7d92-938a-12e846014e91",
	"parentId": "uuid | null",
	"sipdId": 12345,
	"kodeAkun": "5.1.01.01.0001",
	"namaAkun": "Beban Gaji Pokok PNS",
	"sipdDaerahId": null,
	"sipdJnsDanaId": null,
	"isBagiHasil": 0,
	"isBankeuKhusus": 0,
	"isBankeuUmum": 0,
	"isBarjas": 0,
	"isBl": 1,
	"isBos": 0,
	"isBtt": 0,
	"isBunga": 0,
	"isGajiAsn": 1,
	"isHibahBrg": 0,
	"isHibahUang": 0,
	"isLocked": 0,
	"isModalTanah": 0,
	"isPembiayaan": 0,
	"isPendapatan": 0,
	"isSosialBrg": 0,
	"isSosialUang": 0,
	"isSubsidi": 0,
	"isTkdn": 0,
	"level": 5,
	"setInput": 1,
	"setKabKota": 0,
	"setLokus": 0,
	"setProv": 0,
	"setPerjadin": 0,
	"deskripsi": null,
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T12:00:00.000Z",
	"updatedAt": "2026-04-07T12:00:00.000Z"
}
```

---

## 4. Update Akun Perencanaan

**Endpoint**: `PATCH /perencanaan/akun/:id`
**Description**: Update Akun Perencanaan data and synchronize fiscal year mappings.
**Auth**: Requires `prnc_akun: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

All fields from Create are optional. At least one must be provided.

### Errors

- `400 Bad Request`: Validation error on request body, invalid ID, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Akun Perencanaan not found
- `500 Internal Server Error`: Server-side failure

### Response

**200 OK**

```json
{
	"id": "0194d68e-9c5c-7d92-938a-12e846014e91",
	"parentId": "uuid | null",
	"sipdId": 12345,
	"kodeAkun": "5.1.01.01.0001",
	"namaAkun": "Beban Gaji Pokok PNS",
	"sipdDaerahId": null,
	"sipdJnsDanaId": null,
	"isBagiHasil": 0,
	"isBankeuKhusus": 0,
	"isBankeuUmum": 0,
	"isBarjas": 0,
	"isBl": 1,
	"isBos": 0,
	"isBtt": 0,
	"isBunga": 0,
	"isGajiAsn": 1,
	"isHibahBrg": 0,
	"isHibahUang": 0,
	"isLocked": 0,
	"isModalTanah": 0,
	"isPembiayaan": 0,
	"isPendapatan": 0,
	"isSosialBrg": 0,
	"isSosialUang": 0,
	"isSubsidi": 0,
	"isTkdn": 0,
	"level": 5,
	"setInput": 1,
	"setKabKota": 0,
	"setLokus": 0,
	"setProv": 0,
	"setPerjadin": 0,
	"deskripsi": null,
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdAt": "2026-04-07T12:00:00.000Z",
	"updatedAt": "2026-04-07T12:00:00.000Z"
}
```

---

## 5. Delete Akun Perencanaan

**Endpoint**: `DELETE /perencanaan/akun/:id`
**Description**: Permanently delete an Akun Perencanaan (including related fiscal year mappings).
**Auth**: Requires `prnc_akun: delete` permission.

### Errors

- `400 Bad Request`: Invalid ID format
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Akun Perencanaan not found
- `409 Conflict`: Data cannot be deleted because it is still linked to other data
- `500 Internal Server Error`: Server-side failure

### Response

**200 OK**

```json
{ "deleted": true }
```

---

## 6. Count Akun Perencanaan

**Endpoint**: `GET /perencanaan/akun/count`
**Description**: Get the total number of Akun Perencanaan matching the filters.
**Auth**: Requires `prnc_akun: list` permission.

### Query Parameters

| Field      | Type      | Required | Description                                        |
| :--------- | :-------- | :------: | :------------------------------------------------- |
| `tahun`    | `integer` |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |
| `search`   | `string`  |    No    | Search by name, code, or description               |
| `level`    | `integer` |    No    | Filter by specific hierarchy level (1-7)           |
| `minLevel` | `integer` |    No    | Minimum hierarchy level                            |
| `maxLevel` | `integer` |    No    | Maximum hierarchy level                            |
| `parentId` | `uuid`    |    No    | Filter by Parent ID                                |

#### Global Flags & Categorical Filters

> [!NOTE]
> Mendukung parameter yang sama dengan **List Akun Perencanaan** (Global Flags dan Categorical Filters dengan Union Validation).

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `500 Internal Server Error`: Server-side failure

### Response

**200 OK**

```json
{ "count": 10 }
```
