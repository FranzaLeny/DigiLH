# Sumber Dana Perencanaan

---

## 1. List Sumber Dana Perencanaan

**Endpoint**: `GET /perencanaan/sumber-dana`
**Description**: Mendapatkan daftar sumber dana perencanaan dengan paginasi dan filter.
**Auth**: Requires `prnc_sumber_dana: list` permission.

### Query Parameters

| Field        | Type      | Required | Description                            |
| :----------- | :-------- | :------: | :------------------------------------- |
| `page`       | `integer` |    No    | Current page number (default: 1)       |
| `limit`      | `integer` |    No    | Items per page (default: 10)           |
| `search`     | `string`  |    No    | Search by name or code                 |
| `tahun`      | `integer` |    No    | Filter by year (default: current year) |
| `level`      | `integer` |    No    | Filter by level                        |
| `kodeDana`   | `string`  |    No    | Filter by specific fund code           |
| `status`     | `integer` |    No    | Filter by status code                  |
| `setInput`   | `integer` |    No    | Filter by setInput flag                |
| `setKabKota` | `integer` |    No    | Filter by setKabKota flag              |
| `setProv`    | `integer` |    No    | Filter by setProv flag                 |

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"items": [
		{
			"id": "0194ff75-901d-7975-9856-11f810167d4b",
			"kodeDana": "DAU-001",
			"namaDana": "Dana Alokasi Umum",
			"level": 1,
			"status": 0,
			"setInput": 1,
			"setKabKota": 1,
			"setProv": 0,
			"sipdId": null,
			"sipdDaerahId": null,
			"sipdJnsDanaId": null,
			"sipdTypeDanaId": null,
			"updatedAt": "2026-04-15T15:30:00.000Z",
			"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
			"createdAt": "2026-04-15T15:30:00.000Z",
			"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6"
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

## 2. Get Detail Sumber Dana Perencanaan

**Endpoint**: `GET /perencanaan/sumber-dana/{id}`
**Description**: Mendapatkan detail satu sumber dana perencanaan berdasarkan ID beserta daftar tahun anggaran yang dipetakan dan info pembuat/pembaru.
**Auth**: Requires `prnc_sumber_dana: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Sumber Dana Perencanaan tidak ditemukan.
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"kodeDana": "DAU-001",
	"namaDana": "Dana Alokasi Umum",
	"level": 1,
	"status": 0,
	"setInput": 1,
	"setKabKota": 1,
	"setProv": 0,
	"sipdId": null,
	"sipdDaerahId": null,
	"sipdJnsDanaId": null,
	"sipdTypeDanaId": null,
	"updatedAt": "2026-04-15T15:30:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" },
	"tahun": [
		{ "tahun": 2025, "sumberDanaId": "0194ff75-901d-7975-9856-11f810167d4b" },
		{ "tahun": 2026, "sumberDanaId": "0194ff75-901d-7975-9856-11f810167d4b" }
	]
}
```

---

## 3. Create Sumber Dana Perencanaan

**Endpoint**: `POST /perencanaan/sumber-dana`
**Description**: Membuat sumber dana perencanaan baru beserta pemetaan tahun anggaran.
**Auth**: Requires `prnc_sumber_dana: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field        | Type              | Required | Description                               |
| :----------- | :---------------- | :------: | :---------------------------------------- |
| `kodeDana`   | `string`          | **Yes**  | Kode dana (max: 63)                       |
| `namaDana`   | `string`          | **Yes**  | Nama sumber dana (max: 511)               |
| `level`      | `integer`         |    No    | Tingkat level sumber dana (default: 1)    |
| `setInput`   | `integer`         |    No    | Flag set input (default: 1)               |
| `setKabKota` | `integer`         |    No    | Flag set Kabupaten/Kota (default: 1)      |
| `setProv`    | `integer`         |    No    | Flag set Provinsi (default: 0)            |
| `tahun`      | `array`           |    No    | Array integer dari tahun anggaran terkait |
| `sipdId`     | `integer \| null` |    No    | ID dari SIPD                              |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"kodeDana": "DAU-001",
	"namaDana": "Dana Alokasi Umum",
	"level": 1,
	"status": 0,
	"setInput": 1,
	"setKabKota": 1,
	"setProv": 0,
	"sipdId": null,
	"sipdDaerahId": null,
	"sipdJnsDanaId": null,
	"sipdTypeDanaId": null,
	"updatedAt": "2026-04-15T15:30:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" },
	"tahun": [
		{ "tahun": 2025, "sumberDanaId": "0194ff75-901d-7975-9856-11f810167d4b" },
		{ "tahun": 2026, "sumberDanaId": "0194ff75-901d-7975-9856-11f810167d4b" }
	]
}
```

---

## 4. Update Sumber Dana Perencanaan

**Endpoint**: `PATCH /perencanaan/sumber-dana/{id}`
**Description**: Memperbarui data sumber dana perencanaan beserta relasi pemetaan tahun anggarannya.
**Auth**: Requires `prnc_sumber_dana: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from Create (termasuk `tahun: int[]`) are optional. At least one must be provided. `status` cannot be included in this object.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Sumber Dana Perencanaan tidak ditemukan.
- `422 Unprocessable Entity`: Data tidak dapat diubah karena status data sudah aktif atau lebih tinggi.
  - Response payload:

    ```json
    {
      "error": "DATA_LOCKED",
      "message": "Data dengan status Aktif tidak dapat diubah lagi"
    }
    ```

- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"kodeDana": "DAU-001",
	"namaDana": "Dana Alokasi Umum (Diperbarui)",
	"level": 1,
	"status": 0,
	"setInput": 1,
	"setKabKota": 1,
	"setProv": 0,
	"sipdId": null,
	"sipdDaerahId": null,
	"sipdJnsDanaId": null,
	"sipdTypeDanaId": null,
	"updatedAt": "2026-04-15T15:35:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" },
	"tahun": [
		{ "tahun": 2026, "sumberDanaId": "0194ff75-901d-7975-9856-11f810167d4b" },
		{ "tahun": 2027, "sumberDanaId": "0194ff75-901d-7975-9856-11f810167d4b" }
	]
}
```

---

## 5. Delete Sumber Dana Perencanaan

**Endpoint**: `DELETE /perencanaan/sumber-dana/{id}`
**Description**: Menghapus sumber dana perencanaan beserta relasi pemetaan tahunnya (relasi cascade).
**Auth**: Requires `prnc_sumber_dana: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Sumber Dana Perencanaan tidak ditemukan.
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena status data sudah aktif atau lebih tinggi.
  - Response payload:

    ```json
    {
      "error": "DATA_LOCKED",
      "message": "Data dengan status Aktif tidak dapat dihapus lagi"
    }
    ```

- `500 Internal Server Error`: Server-side failure

### Response

```json
{ "deleted": true }
```

---

## 6. Count Sumber Dana Perencanaan

**Endpoint**: `GET /perencanaan/sumber-dana/count`
**Description**: Mendapatkan total jumlah sumber dana perencanaan yang cocok dengan filter.
**Auth**: Requires `prnc_sumber_dana: list` permission.

### Query Parameters

| Field        | Type      | Required | Description               |
| :----------- | :-------- | :------: | :------------------------ |
| `search`     | `string`  |    No    | Search by name or code    |
| `tahun`      | `integer` |    No    | Filter by year            |
| `level`      | `integer` |    No    | Filter by level           |
| `kodeDana`   | `string`  |    No    | Filter by fund code       |
| `status`     | `integer` |    No    | Filter by status code     |
| `setInput`   | `integer` |    No    | Filter by setInput flag   |
| `setKabKota` | `integer` |    No    | Filter by setKabKota flag |
| `setProv`    | `integer` |    No    | Filter by setProv flag    |

### Response

- `200 OK`: Berhasil mendapatkan jumlah.
```json
{ "count": 15 }
```
