# Indikator Kinerja API Documentation

Endpoint base URL: `/layanan/kinerja`

---

## 1. List Indikator Kinerja

Endpoint: `GET /layanan/kinerja`  
Description: Retrieve paginated list of active environmental performance indicators (IKLH, IKU, IKA, persentase sampah terkelola).  
Auth: Public (no authentication required).

### Query Parameters

| Parameter | Type    | Required | Description                             |
| --------- | ------- | -------- | --------------------------------------- |
| `page`    | integer | No       | Page number (default: 1)                |
| `limit`   | integer | No       | Items per page (default: 10, max: 1000) |
| `search`  | string  | No       | Search keyword in judul or kode         |
| `status`  | integer | No       | Status filter (admin only)              |

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
			"kode": "iklh",
			"judul": "Indeks Kualitas Lingkungan Hidup (IKLH)",
			"deskripsi": "Indeks komposit pemantauan kualitas lingkungan hidup di seluruh kecamatan Kabupaten Lembata.",
			"nilai": "72.45",
			"nilaiNumerik": "72.45",
			"satuan": "Poin",
			"statusLabel": "Baik",
			"statusColor": "emerald",
			"targetNilai": "Target 2025: 70.00",
			"periode": "Tahun 2025",
			"sumberData": "Bidang Pengendalian Pencemaran & Kerusakan Lingkungan",
			"urutan": 1,
			"status": 10,
			"createdAt": "2026-01-01T00:00:00.000Z",
			"updatedAt": "2026-01-01T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null
		}
	],
	"meta": {
		"total": 4,
		"totalPages": 1,
		"currentPage": 1,
		"nextPage": null,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Detail Indikator Kinerja

Endpoint: `GET /layanan/kinerja/{id}`  
Description: Retrieve single environmental performance indicator detail.  
Auth: Public (no authentication required).

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 404 Not Found: Indikator kinerja tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
	"kode": "iklh",
	"judul": "Indeks Kualitas Lingkungan Hidup (IKLH)",
	"deskripsi": "Indeks komposit pemantauan kualitas lingkungan hidup di seluruh kecamatan Kabupaten Lembata.",
	"nilai": "72.45",
	"nilaiNumerik": "72.45",
	"satuan": "Poin",
	"statusLabel": "Baik",
	"statusColor": "emerald",
	"targetNilai": "Target 2025: 70.00",
	"periode": "Tahun 2025",
	"sumberData": "Bidang Pengendalian Pencemaran & Kerusakan Lingkungan",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 3. Create Indikator Kinerja

Endpoint: `POST /layanan/kinerja`  
Description: Create a new performance indicator.  
Auth: Requires `kinerja:create` permission.

### Request Body

```json
{
	"kode": "tutupan-mangrove",
	"judul": "Luas Tutupan Hutan Mangrove",
	"deskripsi": "Monitoring area konservasi dan restorasi vegetasi mangrove pesisir Lembata.",
	"nilai": "1,420 Ha",
	"nilaiNumerik": "1420.00",
	"satuan": "Ha",
	"statusLabel": "Meningkat",
	"statusColor": "emerald",
	"targetNilai": "Target 2026: 1,500 Ha",
	"periode": "Tahun 2025",
	"sumberData": "Bidang Tata Lingkungan DLH",
	"urutan": 5,
	"status": 10
}
```

### Errors

- 400 Bad Request: Validation error on input or duplicate code.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.

### Response

#### 201 Created

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f5",
	"kode": "tutupan-mangrove",
	"judul": "Luas Tutupan Hutan Mangrove",
	"deskripsi": "Monitoring area konservasi dan restorasi vegetasi mangrove pesisir Lembata.",
	"nilai": "1,420 Ha",
	"nilaiNumerik": "1420.00",
	"satuan": "Ha",
	"statusLabel": "Meningkat",
	"statusColor": "emerald",
	"targetNilai": "Target 2026: 1,500 Ha",
	"periode": "Tahun 2025",
	"sumberData": "Bidang Tata Lingkungan DLH",
	"urutan": 5,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d401",
	"updatedBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d401"
}
```

---

## 4. Update Indikator Kinerja

Endpoint: `PATCH /layanan/kinerja/{id}`  
Description: Update performance indicator data, scores, or evaluations.  
Auth: Requires `kinerja:update` permission.

### Errors

- 400 Bad Request: Validation error on input or duplicate code.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Indikator kinerja tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f5",
	"nilai": "1,450 Ha",
	"nilaiNumerik": "1450.00",
	"updatedAt": "2026-01-02T00:00:00.000Z"
}
```

---

## 5. Delete Indikator Kinerja

Endpoint: `DELETE /layanan/kinerja/{id}`  
Description: Delete performance indicator.  
Auth: Requires `kinerja:delete` permission.

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Indikator kinerja tidak ditemukan.

### Response

#### 200 OK

```json
{ "deleted": true }
```
