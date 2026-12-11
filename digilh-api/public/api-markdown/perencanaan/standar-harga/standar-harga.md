# Standar Harga Perencanaan

---

## 1. List Standar Harga Perencanaan

**Endpoint**: `GET /perencanaan/standar-harga`
**Description**: Mendapatkan daftar standar harga perencanaan dengan paginasi dan filter.
**Auth**: Requires `prnc_standar_harga: list` permission.

### Query Parameters

| Field                 | Type      | Required | Description                                |
| :-------------------- | :-------- | :------: | :----------------------------------------- |
| `page`                | `integer` |    No    | Current page number (default: 1)           |
| `limit`               | `integer` |    No    | Items per page (default: 10)               |
| `search`              | `string`  |    No    | Search by name or description              |
| `tahun`               | `integer` |    No    | Filter by year (default: current year)     |
| `kelompok`            | `integer` |    No    | Filter by kelompok (1-4)                   |
| `tipeStandarHarga`    | `string`  |    No    | Filter by tipe (e.g., SSH, SBU, ASB, HSPK) |
| `kodeKelStandarHarga` | `string`  |    No    | Filter by kelompok code                    |
| `kodeStandarHarga`    | `string`  |    No    | Filter by code                             |
| `akunId`              | `string`  |    No    | Filter by mapped account ID (UUID v7)      |
| `status`              | `integer` |    No    | Filter by status code                      |
| `isSipd`              | `integer` |    No    | Filter by SIPD sync flag (0 or 1)          |

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"items": [
		{
			"id": "0194ff75-901d-7975-9856-11f810167d4b",
			"harga": 150000,
			"kelompok": 1,
			"kodeKelStandarHarga": "SSH-01",
			"kodeStandarHarga": "SSH-01-001",
			"namaKelStandarHarga": "Belanja ATK",
			"namaStandarHarga": "Kertas A4 70gsm",
			"nilaiTkdn": 80,
			"satuan": "Rim",
			"tahun": 2026,
			"tipeStandarHarga": "SSH",
			"status": 0,
			"isPdn": 1,
			"isSipd": 0,
			"spek": "70 gsm",
			"sipdId": null,
			"sipdDaerahId": null,
			"sipdKelStandarHargaId": null,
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

## 2. Get Detail Standar Harga Perencanaan

**Endpoint**: `GET /perencanaan/standar-harga/{id}`
**Description**: Mendapatkan detail satu standar harga perencanaan berdasarkan ID beserta relasi akun dan info pembuat/pembaru.
**Auth**: Requires `prnc_standar_harga: get` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Standar Harga Perencanaan tidak ditemukan.
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"harga": 150000,
	"kelompok": 1,
	"kodeKelStandarHarga": "SSH-01",
	"kodeStandarHarga": "SSH-01-001",
	"namaKelStandarHarga": "Belanja ATK",
	"namaStandarHarga": "Kertas A4 70gsm",
	"nilaiTkdn": 80,
	"satuan": "Rim",
	"tahun": 2026,
	"tipeStandarHarga": "SSH",
	"status": 0,
	"isPdn": 1,
	"isSipd": 0,
	"spek": "70 gsm",
	"sipdId": null,
	"sipdDaerahId": null,
	"sipdKelStandarHargaId": null,
	"updatedAt": "2026-04-15T15:30:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" },
	"akun": [
		{
			"standarHargaId": "0194ff75-901d-7975-9856-11f810167d4b",
			"akunId": "0194ff8a-211f-7a54-b523-22cf1017efaa",
			"akun": {
				"id": "0194ff8a-211f-7a54-b523-22cf1017efaa",
				"kodeAkun": "5.1.02.01.0001",
				"namaAkun": "Belanja Alat Tulis Kantor",
				"level": 5
			}
		}
	]
}
```

---

## 3. Create Standar Harga Perencanaan

**Endpoint**: `POST /perencanaan/standar-harga`
**Description**: Membuat standar harga perencanaan baru beserta relasi akun.
**Auth**: Requires `prnc_standar_harga: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field                 | Type              | Required | Description                            |
| :-------------------- | :---------------- | :------: | :------------------------------------- |
| harga                 | integer           |    No    | Nilai harga (default: 0)               |
| `kelompok`            | `integer`         | **Yes**  | Kode kelompok (1-4)                    |
| `kodeKelStandarHarga` | `string`          | **Yes**  | Kode kelompok standar harga (max: 63)  |
| `kodeStandarHarga`    | `string`          | **Yes**  | Kode standar harga (max: 63)           |
| `namaKelStandarHarga` | `string`          | **Yes**  | Nama kelompok standar harga (max: 511) |
| `namaStandarHarga`    | `string`          | **Yes**  | Nama standar harga (max: 511)          |
| `nilaiTkdn`           | `number`          |    No    | Nilai TKDN (default: 0)                |
| `satuan`              | `string`          | **Yes**  | Satuan (max: 63)                       |
| `tahun`               | `integer`         | **Yes**  | Tahun anggaran (positive)              |
| `tipeStandarHarga`    | `string`          | **Yes**  | Tipe standar harga (max: 31)           |
| `isPdn`               | `integer`         |    No    | Flag Produk Dalam Negeri (default: 1)  |
| `isSipd`              | `integer`         |    No    | Flag sinkronisasi SIPD (default: 0)    |
| `spek`                | `string \| null`  |    No    | Spesifikasi (max: 511)                 |
| `akunId`              | `array`           |    No    | Array UUID v7 dari akun terkait        |
| `sipdId`              | `integer \| null` |    No    | ID dari SIPD                           |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

```json
{
	"id": "0194ff75-901d-7975-9856-11f810167d4b",
	"harga": 150000,
	"kelompok": 1,
	"kodeKelStandarHarga": "SSH-01",
	"kodeStandarHarga": "SSH-01-001",
	"namaKelStandarHarga": "Belanja ATK",
	"namaStandarHarga": "Kertas A4 70gsm",
	"nilaiTkdn": 80,
	"satuan": "Rim",
	"tahun": 2026,
	"tipeStandarHarga": "SSH",
	"status": 0,
	"isPdn": 1,
	"isSipd": 0,
	"spek": "70 gsm",
	"sipdId": null,
	"sipdDaerahId": null,
	"sipdKelStandarHargaId": null,
	"updatedAt": "2026-04-15T15:30:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" },
	"akun": [
		{
			"standarHargaId": "0194ff75-901d-7975-9856-11f810167d4b",
			"akunId": "0194ff8a-211f-7a54-b523-22cf1017efaa",
			"akun": {
				"id": "0194ff8a-211f-7a54-b523-22cf1017efaa",
				"kodeAkun": "5.1.02.01.0001",
				"namaAkun": "Belanja Alat Tulis Kantor",
				"level": 5
			}
		}
	]
}
```

---

## 4. Update Standar Harga Perencanaan

**Endpoint**: `PATCH /perencanaan/standar-harga/{id}`
**Description**: Memperbarui data standar harga perencanaan beserta relasi pemetaan akun.
**Auth**: Requires `prnc_standar_harga: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from Create (termasuk `akunId: string[]`) are optional. At least one must be provided. `status` cannot be included in this object.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Standar Harga Perencanaan tidak ditemukan.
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
	"harga": 150000,
	"kelompok": 1,
	"kodeKelStandarHarga": "SSH-01",
	"kodeStandarHarga": "SSH-01-001",
	"namaKelStandarHarga": "Belanja ATK",
	"namaStandarHarga": "Kertas A4 80gsm",
	"nilaiTkdn": 80,
	"satuan": "Rim",
	"tahun": 2026,
	"tipeStandarHarga": "SSH",
	"status": 0,
	"isPdn": 1,
	"isSipd": 0,
	"spek": "80 gsm",
	"sipdId": null,
	"sipdDaerahId": null,
	"sipdKelStandarHargaId": null,
	"updatedAt": "2026-04-15T15:35:00.000Z",
	"updatedBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdAt": "2026-04-15T15:30:00.000Z",
	"createdBy": "0190a6e4-44b4-7f8e-bd32-8df7d9d0e1b6",
	"createdByUser": { "name": "Admin", "username": "admin" },
	"updatedByUser": { "name": "Admin", "username": "admin" },
	"akun": [
		{
			"standarHargaId": "0194ff75-901d-7975-9856-11f810167d4b",
			"akunId": "0194ff8b-5544-77aa-bb88-33df4018fbaa",
			"akun": {
				"id": "0194ff8b-5544-77aa-bb88-33df4018fbaa",
				"kodeAkun": "5.1.02.01.0002",
				"namaAkun": "Belanja Bahan Habis Pakai",
				"level": 5
			}
		}
	]
}
```

---

## 5. Delete Standar Harga Perencanaan

**Endpoint**: `DELETE /perencanaan/standar-harga/{id}`
**Description**: Menghapus standar harga perencanaan beserta relasi pemetaan akunnya (relasi cascade).
**Auth**: Requires `prnc_standar_harga: delete` permission.

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Standar Harga Perencanaan tidak ditemukan.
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

## 6. Count Standar Harga Perencanaan

**Endpoint**: `GET /perencanaan/standar-harga/count`
**Description**: Mendapatkan total jumlah standar harga perencanaan yang cocok dengan filter.
**Auth**: Requires `prnc_standar_harga: list` permission.

### Query Parameters

| Field                 | Type      | Required | Description                   |
| :-------------------- | :-------- | :------: | :---------------------------- |
| `search`              | `string`  |    No    | Search by name or description |
| `tahun`               | `integer` |    No    | Filter by year                |
| `kelompok`            | `integer` |    No    | Filter by kelompok            |
| `tipeStandarHarga`    | `string`  |    No    | Filter by tipe                |
| `kodeKelStandarHarga` | `string`  |    No    | Filter by kelompok code       |
| `kodeStandarHarga`    | `string`  |    No    | Filter by code                |
| `akunId`              | `string`  |    No    | Filter by mapped account ID   |
| `status`              | `integer` |    No    | Filter by status code         |
| `isSipd`              | `integer` |    No    | Filter by SIPD sync flag      |

### Response

- `200 OK`: Berhasil mendapatkan jumlah.
```json
{ "count": 250 }
```
