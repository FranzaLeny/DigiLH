# Perencanaan Rka Jadwal

Dokumentasi API untuk mengelola jadwal RKA (Rencana Kerja dan Anggaran).

---

## 1. List Jadwal RKA

**Endpoint**: `GET /perencanaan/rka/jadwal`
**Description**: Mendapatkan daftar jadwal RKA dengan pagination dan filter.
**Auth**: Requires `prnc_rka_jadwal: list` permission.

### Query Parameters

| Field         | Type      | Required | Description                                        |
| :------------ | :-------- | :------: | :------------------------------------------------- |
| `page`        | `integer` |    No    | Current page number (default: 1)                   |
| `limit`       | `integer` |    No    | Items per page (default: 10)                       |
| `search`      | `string`  |    No    | Search by name                                     |
| `tahun`       | `integer` |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |
| `tahapId`     | `uuid`    |    No    | Filter by Tahapan ID                               |
| `isPerubahan` | `integer` |    No    | Filter by isPerubahan (1 or 0)                     |
| `status`      | `integer` |    No    | Filter by status                                   |

### Response

- `200 OK`: Berhasil mendapatkan daftar.
```json
{
	"items": [
		{
			"id": "uuid",
			"tahun": 2026,
			"isPerubahan": 0,
			"namaSubTahap": "Penyusunan RKA SKPD",
			"waktuMulai": "2026-01-01T08:00:00Z",
			"waktuSelesai": "2026-01-31T17:00:00Z",
			"status": 10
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

## 2. Get Detail Jadwal RKA

**Endpoint**: `GET /perencanaan/rka/jadwal/:id`
**Description**: Mendapatkan detail lengkap satu jadwal RKA.
**Auth**: Requires `prnc_rka_jadwal: get` permission.

### Response

- `200 OK`: Berhasil mendapatkan detail.
```json
{
	"id": "uuid",
	"tahun": 2026,
	"isPerubahan": 0,
	"namaSubTahap": "Penyusunan RKA SKPD",
	"waktuMulai": "2026-01-01T08:00:00Z",
	"waktuSelesai": "2026-01-31T17:00:00Z",
	"status": 10,
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" }
}
```

- `404 Not Found`: Data tidak ditemukan.

---

## 3. Create Jadwal RKA

**Endpoint**: `POST /perencanaan/rka/jadwal`
**Description**: Membuat jadwal RKA baru.
**Auth**: Requires `prnc_rka_jadwal: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field          | Type              | Required | Description                    |
| :------------- | :---------------- | :------: | :----------------------------- |
| `tahun`        | `integer`         | **Yes**  | Tahun anggaran                 |
| `tahapId`      | `uuid`            | **Yes**  | ID Tahapan perencanaan         |
| `isPerubahan`  | `integer`         | **Yes**  | 1 jika perubahan, 0 jika murni |
| `namaSubTahap` | `string`          | **Yes**  | Nama sub tahapan               |
| `waktuMulai`   | `date-time`       | **Yes**  | ISO 8601 timestamp             |
| `waktuSelesai` | `date-time`       | **Yes**  | ISO 8601 timestamp             |
| `geserKhusus`  | `integer`         | **Yes**  | Geser khusus flag              |
| `sipdId`       | `integer \| null` |    No    | ID Jadwal SIPD                 |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

---

## 4. Update Jadwal RKA

**Endpoint**: `PATCH /perencanaan/rka/jadwal/:id`
**Description**: Memperbarui data jadwal RKA.
**Auth**: Requires `prnc_rka_jadwal: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from Create are optional. At least one must be provided. `status` and `isSipd` cannot be included in this object.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat diubah karena status data sudah aktif atau lebih tinggi.
  - Response payload:

    ```json
    {
      "error": "JADWAL_LOCKED",
      "message": "Data dengan status Aktif tidak dapat diubah lagi"
    }
    ```

- `500 Internal Server Error`: Server-side failure

---

## 5. Delete Jadwal RKA

**Endpoint**: `DELETE /perencanaan/rka/jadwal/:id`
**Description**: Menghapus jadwal RKA.
**Auth**: Requires `prnc_rka_jadwal: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data tidak ditemukan
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena status data sudah aktif atau lebih tinggi.
  - Response payload:

    ```json
    {
      "error": "JADWAL_LOCKED",
      "message": "Data dengan status Aktif tidak dapat dihapus lagi"
    }
    ```

- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Berhasil dihapus (`{ "deleted": true }`).

---

## 6. Count Jadwal RKA

**Endpoint**: `GET /perencanaan/rka/jadwal/count`
**Description**: Mendapatkan total jumlah jadwal RKA matching the filters.
**Auth**: Requires `prnc_rka_jadwal: list` permission.

### Query Parameters

| Field     | Type      | Required | Description                                        |
| :-------- | :-------- | :------: | :------------------------------------------------- |
| `search`  | `string`  |    No    | Search by name                                     |
| `tahun`   | `integer` |    No    | Filter berdasarkan tahun (Default: Tahun berjalan) |
| `tahapId` | `uuid`    |    No    | Filter by Tahapan ID                               |
| `status`  | `integer` |    No    | Filter by status                                   |

### Response

- `200 OK`: Berhasil mendapatkan jumlah.
```json
{ "count": 5 }
```

---

## 7. Get Active Jadwal RKA

**Endpoint**: `GET /perencanaan/rka/jadwal/active`
**Description**: Mendapatkan jadwal RKA yang sedang aktif berdasarkan kriteria tahun dan tipe SIPD.
**Auth**: Requires `prnc_rka_jadwal: get` permission.

### Query Parameters

| Field | Type | Required | Description |
| :--- | :--- | : :---: | :--- |
| `tahun` | `integer` | No | Tahun anggaran (Default: Tahun berjalan) |
| `isSipd` | `integer` | No | 1 jika SIPD, 0 jika lokal (Default: 1) |

### Response

- `200 OK`: Berhasil mendapatkan jadwal aktif.
```json
{
	"id": "uuid",
	"tahun": 2026,
	"isPerubahan": 0,
	"namaSubTahap": "Penyusunan RKA SKPD",
	"waktuMulai": "2026-01-01T08:00:00Z",
	"waktuSelesai": "2026-01-31T17:00:00Z",
	"status": 10
}
```

- `404 Not Found`: Jadwal aktif tidak ditemukan untuk kriteria tersebut.
