# Perencanaan Tahapan

---

## 1. List Tahapan Perencanaan

**Endpoint**: `GET /perencanaan/tahapan`
**Description**: Mendapatkan daftar tahapan perencanaan dengan paginasi dan filter.
**Auth**: Requires `prnc_tahapan: list` permission.

### Query Parameters

| Field    | Type      | Required | Description                      |
| :------- | :-------- | :------: | :------------------------------- |
| `page`   | `integer` |    No    | Current page number (default: 1) |
| `limit`  | `integer` |    No    | Items per page (default: 10)     |
| `search` | `string`  |    No    | Search by name                   |
| `status` | `integer` |    No    | Filter by status code            |

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"items": [
		{
			"id": "0194ff75-901d-7975-9856-11f810167d4b",
			"namaTahap": "Penyusunan RKPD",
			"statusTahap": "Aktif",
			"tipeTahap": "Murni",
			"status": 1,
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

## 2. Get Detail Tahapan Perencanaan

**Endpoint**: `GET /perencanaan/tahapan/{id}`
**Description**: Mendapatkan detail satu tahapan perencanaan berdasarkan ID.
**Auth**: Requires `prnc_tahapan: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data tidak ditemukan
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"namaTahap": "Penyusunan RKPD",
	"statusTahap": "Aktif",
	"tipeTahap": "Murni",
	"status": 1,
	"updatedAt": "2026-04-15T15:30:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" }
}
```

---

## 3. Create Tahapan Perencanaan

**Endpoint**: `POST /perencanaan/tahapan`
**Description**: Membuat tahapan perencanaan baru.
**Auth**: Requires `prnc_tahapan: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field         | Type             | Required | Description                           |
| :------------ | :--------------- | :------: | :------------------------------------ |
| `namaTahap`   | `string`         | **Yes**  | Nama tahapan                          |
| `statusTahap` | `string \| null` |    No    | Status operasional tahapan            |
| `tipeTahap`   | `string \| null` |    No    | Tipe tahapan (e.g., Murni, Perubahan) |
| `status`      | `integer`        |    No    | Status record                         |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"namaTahap": "Penyusunan RKPD",
	"statusTahap": "Aktif",
	"tipeTahap": "Murni",
	"status": 1,
	"updatedAt": "2026-04-15T15:30:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6"
}
```

---

## 4. Update Tahapan Perencanaan

**Endpoint**: `PATCH /perencanaan/tahapan/{id}`
**Description**: Memperbarui data tahapan perencanaan.
**Auth**: Requires `prnc_tahapan: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from Create are optional. At least one must be provided. `status` cannot be included in this object.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data tidak ditemukan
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
	"namaTahap": "Penyusunan RKPD (Diperbarui)",
	"statusTahap": "Aktif",
	"tipeTahap": "Murni",
	"status": 1,
	"updatedAt": "2026-04-15T15:35:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6"
}
```

---

## 5. Delete Tahapan Perencanaan

**Endpoint**: `DELETE /perencanaan/tahapan/{id}`
**Description**: Menghapus tahapan perencanaan.
**Auth**: Requires `prnc_tahapan: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data tidak ditemukan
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

## 6. Count Tahapan Perencanaan

**Endpoint**: `GET /perencanaan/tahapan/count`
**Description**: Mendapatkan total jumlah tahapan perencanaan matching the filters.
**Auth**: Requires `prnc_tahapan: list` permission.

### Query Parameters

| Field    | Type      | Required | Description           |
| :------- | :-------- | :------: | :-------------------- |
| `search` | `string`  |    No    | Search by name        |
| `status` | `integer` |    No    | Filter by status code |

### Response

- `200 OK`: Berhasil mendapatkan jumlah.
```json
{ "count": 10 }
```
