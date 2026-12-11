# Satuan Perencanaan

---

## 1. List Satuan Perencanaan

**Endpoint**: `GET /perencanaan/satuan`
**Description**: Mendapatkan daftar satuan perencanaan dengan paginasi dan filter.
**Auth**: Requires `prnc_satuan: list` permission.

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
			"sipdId": null,
			"namaSatuan": "Kilogram",
			"status": 0,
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

## 2. Get Detail Satuan Perencanaan

**Endpoint**: `GET /perencanaan/satuan/{id}`
**Description**: Mendapatkan detail satu satuan perencanaan berdasarkan ID beserta info pembuat dan pembaru.
**Auth**: Requires `prnc_satuan: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Satuan Perencanaan tidak ditemukan.
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"sipdId": null,
	"namaSatuan": "Kilogram",
	"status": 0,
	"updatedAt": "2026-04-15T15:30:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" }
}
```

---

## 3. Create Satuan Perencanaan

**Endpoint**: `POST /perencanaan/satuan`
**Description**: Membuat satuan perencanaan baru.
**Auth**: Requires `prnc_satuan: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field        | Type              | Required | Description  |
| :----------- | :---------------- | :------: | :----------- |
| `namaSatuan` | `string`          | **Yes**  | Nama satuan  |
| `sipdId`     | `integer \| null` |    No    | ID dari SIPD |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"sipdId": null,
	"namaSatuan": "Kilogram",
	"status": 0,
	"updatedAt": "2026-04-15T15:30:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6"
}
```

---

## 4. Update Satuan Perencanaan

**Endpoint**: `PATCH /perencanaan/satuan/{id}`
**Description**: Memperbarui data satuan perencanaan.
**Auth**: Requires `prnc_satuan: update` permission.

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
- `404 Not Found`: Satuan Perencanaan tidak ditemukan.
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
	"sipdId": null,
	"namaSatuan": "Kilogram (Diperbarui)",
	"status": 0,
	"updatedAt": "2026-04-15T15:35:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6"
}
```

---

## 5. Delete Satuan Perencanaan

**Endpoint**: `DELETE /perencanaan/satuan/{id}`
**Description**: Menghapus satuan perencanaan.
**Auth**: Requires `prnc_satuan: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Satuan Perencanaan tidak ditemukan.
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

## 6. Count Satuan Perencanaan

**Endpoint**: `GET /perencanaan/satuan/count`
**Description**: Mendapatkan total jumlah satuan perencanaan yang cocok dengan filter.
**Auth**: Requires `prnc_satuan: list` permission.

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
