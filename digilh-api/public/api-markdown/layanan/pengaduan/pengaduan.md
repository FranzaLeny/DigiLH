# Layanan Pengaduan

**Base URL**: /layanan/pengaduan

## Public Privacy & Censorship

- **Public Users**: Can only see complaints with `status: 3` (Published). Personal details (Name, Phone, Email, Address) will be censored.
- **Complaint Owner**: Can see full details of their own complaint by providing the registered `email` as a query parameter.
- **Staff/Admin**: Can see full details and manage all complaints.

---

## 1. List Pengaduan

**Endpoint**: `GET /layanan/pengaduan`
**Description**: Retrieve a paginated list of Pengaduan.
**Auth**: Optional (Public access supported).

### Query Parameters

| Field    | Type               | Required | Description                             |
| :------- | :----------------- | :------: | :-------------------------------------- |
| `page`   | `integer`          |    No    | Current page number (default: 1)        |
| `limit`  | `integer`          |    No    | Items per page (default: 10)            |
| `search` | `string`           |    No    | Search by name or complaint description |
| `status` | `integer \| array` |    No    | Filter by status code(s)                |

### Errors

- `400 Bad Request`: Validation error on request input:
- `query` → invalid or missing query parameters
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"items": [
		{
			"id": "uuid",
			"namaPelapor": "*a****",
			"teleponPelapor": "*8**********",
			"status": 3,
			"createdAt": "2026-04-07T10:00:00.000Z",
			"lokasi": "string",
			"waktuKejadian": "14:00",
			"tanggalKejadian": "2026-04-07",
			"dampak": "string"
		}
	],
	"meta": {
		"total": 50,
		"totalPages": 5,
		"currentPage": 1,
		"nextPage": 2,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Pengaduan Detail

**Endpoint**: `GET /layanan/pengaduan/:id`
**Description**: Get full detailed object of a Pengaduan. Use `email` query parameter to unlock full details if you are the reporter.
**Auth**: Optional.

### Errors

- `400 Bad Request`: Validation error on request input:
- `params` → invalid route parameters
- `query` → invalid email format (if provided)
- `404 Not Found`: Data not found (if applicable)
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"status": 3,
	"namaPelapor": "string",
	"emailPelapor": "string",
	"teleponPelapor": "string",
	"noWaPelapor": "string",
	"alamatPelapor": "string",
	"desaPelapor": "string",
	"kecamatanPelapor": "string",
	"kabupatenPelapor": "string",
	"provinsiPelapor": "string",
	"namaPenerima": "string",
	"jabatanPenerima": "string",
	"nipPenerima": "string",
	"sumberPencemaran": "string",
	"jenisKegiatan": "string",
	"alamatTerlapor": "string",
	"teleponTerlapor": "string",
	"desaPencemaran": "string",
	"kecamatanPencemaran": "string",
	"kabupatenPencemaran": "string",
	"provinsiPencemaran": "string",
	"mediaLingkungan": "string",
	"keteranganPengaduanSebelumnya": "string",
	"lokasi": "string",
	"waktuKejadian": "string",
	"tanggalKejadian": "string",
	"buktiKejadian": "string",
	"dampak": "string",
	"hubunganPelapor": "string",
	"latitude": "string",
	"longitude": "string",
	"harapanTindakan": "string",
	"jenisTindakan": "string",
	"waktuTindakan": "string",
	"tanggalTindakan": "string",
	"uraianTindakan": "string",
	"buktiTindakan": "string",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" }
}
```

---

## 3. Create Pengaduan

**Endpoint**: `POST /layanan/pengaduan`
**Description**: Create a new Pengaduan.
**Auth**: Optional (Public can submit).

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

| Field              | Type             | Required | Description                       |
| :----------------- | :--------------- | :------: | :-------------------------------- |
| `namaPelapor`      | `string`         | **Yes**  | Reporter name                     |
| `emailPelapor`     | `string`         | **Yes**  | Valid email address               |
| `teleponPelapor`   | `string`         | **Yes**  | Phone number                      |
| `noWaPelapor`      | `string`         | **Yes**  | WhatsApp number                   |
| `alamatPelapor`    | `string`         | **Yes**  | Full address                      |
| `desaPelapor`      | `string`         | **Yes**  | Village name                      |
| `kecamatanPelapor` | `string`         | **Yes**  | Sub-district                      |
| `kabupatenPelapor` | `string`         | **Yes**  | Regency                           |
| `provinsiPelapor`  | `string`         | **Yes**  | Province                          |
| `waktuKejadian`    | `string`         | **Yes**  | Time (Format: `HH:mm`)            |
| `tanggalKejadian`  | `date`           | **Yes**  | Date (Format: `YYYY-MM-DD`)       |
| `lokasi`           | `string`         | **Yes**  | Description of location           |
| `latitude`         | `string`         | **Yes**  | Coordinate                        |
| `longitude`        | `string`         | **Yes**  | Coordinate                        |
| `mediaLingkungan`  | `string`         | **Yes**  | Affected media (Air, Water, etc.) |
| `dampak`           | `string`         | **Yes**  | Described impact                  |
| `harapanTindakan`  | `string \| null` |    No    | Reporter's expectation            |
| `status`           | `number`         |    No    | Default: 1 (Lapor)                |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (201 Created)
```json
{
	"id": "uuid",
	"status": 1,
	"namaPelapor": "string",
	"emailPelapor": "string",
	"teleponPelapor": "string",
	"noWaPelapor": "string",
	"alamatPelapor": "string",
	"desaPelapor": "string",
	"kecamatanPelapor": "string",
	"kabupatenPelapor": "string",
	"provinsiPelapor": "string",
	"namaPenerima": null,
	"jabatanPenerima": null,
	"nipPenerima": null,
	"sumberPencemaran": null,
	"jenisKegiatan": null,
	"alamatTerlapor": null,
	"teleponTerlapor": null,
	"desaPencemaran": null,
	"kecamatanPencemaran": null,
	"kabupatenPencemaran": null,
	"provinsiPencemaran": null,
	"mediaLingkungan": "string",
	"keteranganPengaduanSebelumnya": null,
	"lokasi": "string",
	"waktuKejadian": "string",
	"tanggalKejadian": "string",
	"buktiKejadian": null,
	"dampak": "string",
	"hubunganPelapor": null,
	"latitude": "-1.2345",
	"longitude": "116.8312",
	"harapanTindakan": null,
	"jenisTindakan": null,
	"waktuTindakan": null,
	"tanggalTindakan": null,
	"uraianTindakan": null,
	"buktiTindakan": null,
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 4. Update Pengaduan (Staff Only)

**Endpoint**: `PATCH /layanan/pengaduan/:id`
**Description**: Update Pengaduan status or details.
**Auth**: Requires `pengaduan: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. You must provide **EITHER** a status update **OR** a partial data update. Mixing status with other business fields will cause a `400 Bad Request`.

#### Option A: Status Update

| Field    | Type      | Required | Description     |
| :------- | :-------- | :------: | :-------------- |
| `status` | `integer` | **Yes**  | New status code |

#### Option B: Data Update

All business fields from the full schema are optional. At least one must be provided. `status` cannot be included in this object.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `body` → invalid JSON, missing/invalid fields, or **unknown fields**
  - `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat diubah karena sudah dalam status final (status final/finalized atau lebih tinggi).
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"status": 1,
	"namaPelapor": "string",
	"emailPelapor": "string",
	"teleponPelapor": "string",
	"noWaPelapor": "string",
	"alamatPelapor": "string",
	"desaPelapor": "string",
	"kecamatanPelapor": "string",
	"kabupatenPelapor": "string",
	"provinsiPelapor": "string",
	"namaPenerima": "string",
	"jabatanPenerima": "string",
	"nipPenerima": "string",
	"sumberPencemaran": "string",
	"jenisKegiatan": "string",
	"alamatTerlapor": "string",
	"teleponTerlapor": "string",
	"desaPencemaran": "string",
	"kecamatanPencemaran": "string",
	"kabupatenPencemaran": "string",
	"provinsiPencemaran": "string",
	"mediaLingkungan": "string",
	"keteranganPengaduanSebelumnya": "string",
	"lokasi": "string",
	"waktuKejadian": "string",
	"tanggalKejadian": "string",
	"buktiKejadian": "string",
	"dampak": "string",
	"hubunganPelapor": "string",
	"latitude": "string",
	"longitude": "string",
	"harapanTindakan": "string",
	"jenisTindakan": "string",
	"waktuTindakan": "string",
	"tanggalTindakan": "string",
	"uraianTindakan": "string",
	"buktiTindakan": "string",
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid"
}
```

---

## 5. Delete Pengaduan

**Endpoint**: `DELETE /layanan/pengaduan/:id`
**Description**: Permanently delete a Pengaduan.
**Auth**: Requires `pengaduan: delete` permission.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `params` → invalid route parameters
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Data not found (if applicable)
- `422 Unprocessable Entity`: Data tidak dapat dihapus karena sudah dalam status final (status final/finalized atau lebih tinggi).
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "deleted": true }
```

---

## 6. Count Pengaduan

**Endpoint**: `GET /layanan/pengaduan/count`
**Description**: Get the total number of Pengaduan matching the filters.
**Auth**: Optional (Public access supported).

### Query Parameters

| Field    | Type               | Required | Description                             |
| :------- | :----------------- | :------: | :-------------------------------------- |
| `search` | `string`           |    No    | Search by name or complaint description |
| `status` | `integer \| array` |    No    | Filter by status code(s)                |

### Errors

- `400 Bad Request`: Validation error on query parameters
- `401 Unauthorized`: Session expired or invalid token
- `500 Internal Server Error`: Server-side failure

### Response

- Success response (200 OK)
```json
{ "count": 50 }
```
