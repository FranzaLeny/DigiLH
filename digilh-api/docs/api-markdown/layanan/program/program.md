# Program Unggulan API Documentation

Endpoint base URL: `/layanan/program`

---

## 1. List Program Unggulan

Endpoint: `GET /layanan/program`  
Description: Retrieve paginated list of featured programs (e.g. Bank Sampah, Restorasi Mangrove, Sekolah Adiwiyata).  
Auth: Public (no authentication required).

### Query Parameters

| Parameter  | Type    | Required | Description                                                       |
| ---------- | ------- | -------- | ----------------------------------------------------------------- |
| `page`     | integer | No       | Page number (default: 1)                                          |
| `limit`    | integer | No       | Items per page (default: 10, max: 1000)                           |
| `search`   | string  | No       | Search keyword in judul, highlight, or ringkasan                  |
| `kategori` | string  | No       | Filter by kategori (e.g. 'Pengelolaan Sampah', 'Konservasi Alam') |
| `status`   | integer | No       | Status filter (admin only)                                        |

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
			"judul": "Program Bank Sampah & Sirkular 3R",
			"slug": "bank-sampah-dan-sirkular-3r",
			"kategori": "Pengelolaan Sampah",
			"highlight": "24 Titik Bank Sampah Aktif",
			"ringkasan": "Pemberdayaan komunitas dan bank sampah unit di kelurahan dan desa untuk reduksi sampah dari sumber.",
			"deskripsi": "Inisiatif sirkular ekonomi pengelolaan sampah anorganik terpilah.",
			"gambarSampul": "/images/program/bank-sampah.webp",
			"targetWilayah": "Kecamatan Nubatukan & Omesuri",
			"urutan": 1,
			"status": 10,
			"createdAt": "2026-01-01T00:00:00.000Z",
			"updatedAt": "2026-01-01T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null
		}
	],
	"meta": {
		"total": 3,
		"totalPages": 1,
		"currentPage": 1,
		"nextPage": null,
		"prevPage": null,
		"limit": 10
	}
}
```

---

## 2. Get Detail Program Unggulan by Slug

Endpoint: `GET /layanan/program/slug/{slug}`  
Description: Retrieve single featured program detail by human-readable slug.  
Auth: Public (no authentication required).

### Path Parameters

| Parameter | Type   | Required | Description         |
| --------- | ------ | -------- | ------------------- |
| `slug`    | string | Yes      | Unique program slug |

### Errors

- 400 Bad Request: Invalid slug parameter.
- 404 Not Found: Program unggulan tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
	"judul": "Program Bank Sampah & Sirkular 3R",
	"slug": "bank-sampah-dan-sirkular-3r",
	"kategori": "Pengelolaan Sampah",
	"highlight": "24 Titik Bank Sampah Aktif",
	"ringkasan": "Pemberdayaan komunitas dan bank sampah unit di kelurahan dan desa untuk reduksi sampah dari sumber.",
	"deskripsi": "Inisiatif sirkular ekonomi pengelolaan sampah anorganik terpilah.",
	"gambarSampul": "/images/program/bank-sampah.webp",
	"targetWilayah": "Kecamatan Nubatukan & Omesuri",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 3. Get Detail Program Unggulan by ID

Endpoint: `GET /layanan/program/{id}`  
Description: Retrieve single featured program detail by UUID.  
Auth: Public (no authentication required).

### Path Parameters

| Parameter | Type          | Required | Description         |
| --------- | ------------- | -------- | ------------------- |
| `id`      | string (uuid) | Yes      | Unique program UUID |

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 404 Not Found: Program unggulan tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
	"judul": "Program Bank Sampah & Sirkular 3R",
	"slug": "bank-sampah-dan-sirkular-3r",
	"kategori": "Pengelolaan Sampah",
	"highlight": "24 Titik Bank Sampah Aktif",
	"ringkasan": "Pemberdayaan komunitas dan bank sampah unit di kelurahan dan desa untuk reduksi sampah dari sumber.",
	"deskripsi": "Inisiatif sirkular ekonomi pengelolaan sampah anorganik terpilah.",
	"gambarSampul": "/images/program/bank-sampah.webp",
	"targetWilayah": "Kecamatan Nubatukan & Omesuri",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 4. Create Program Unggulan

Endpoint: `POST /layanan/program`  
Description: Create a new featured program item.  
Auth: Requires `program:create` permission.

### Request Body (`application/json`)

| Field           | Type    | Required | Description                                          |
| --------------- | ------- | -------- | ---------------------------------------------------- |
| `judul`         | string  | Yes      | Program title (max 255 chars)                        |
| `slug`          | string  | No       | Custom slug. Generated from judul if omitted         |
| `kategori`      | string  | Yes      | Program category (max 127 chars)                     |
| `highlight`     | string  | Yes      | Highlight metric/badge (e.g. '24 Titik Bank Sampah') |
| `ringkasan`     | string  | Yes      | Brief description                                    |
| `deskripsi`     | string  | No       | Full narrative description                           |
| `gambarSampul`  | string  | No       | Cover image URL                                      |
| `targetWilayah` | string  | No       | Target region/locations                              |
| `urutan`        | integer | No       | Display sorting order (default: 0)                   |
| `status`        | integer | No       | Status code (default: 10 - ACTIVE)                   |

### Errors

- 400 Bad Request: Validation error on input fields.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks `program:create` permission.

### Response

#### 201 Created

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
	"judul": "Program Bank Sampah & Sirkular 3R",
	"slug": "bank-sampah-dan-sirkular-3r",
	"kategori": "Pengelolaan Sampah",
	"highlight": "24 Titik Bank Sampah Aktif",
	"ringkasan": "Pemberdayaan komunitas dan bank sampah unit di kelurahan dan desa untuk reduksi sampah dari sumber.",
	"deskripsi": "Inisiatif sirkular ekonomi pengelolaan sampah anorganik terpilah.",
	"gambarSampul": "/images/program/bank-sampah.webp",
	"targetWilayah": "Kecamatan Nubatukan & Omesuri",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-000000000001",
	"updatedBy": "018f3a55-89b1-7a2e-000000000001"
}
```

---

## 5. Update Program Unggulan

Endpoint: `PATCH /layanan/program/{id}`  
Description: Update existing featured program item.  
Auth: Requires `program:update` permission.

### Path Parameters

| Parameter | Type          | Required | Description         |
| --------- | ------------- | -------- | ------------------- |
| `id`      | string (uuid) | Yes      | Target program UUID |

### Request Body (`application/json`)

All fields from Create Program Unggulan are optional.

### Errors

- 400 Bad Request: Validation error on input fields.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks `program:update` permission.
- 404 Not Found: Program unggulan tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
	"judul": "Program Bank Sampah & Sirkular 3R",
	"slug": "bank-sampah-dan-sirkular-3r",
	"kategori": "Pengelolaan Sampah",
	"highlight": "24 Titik Bank Sampah Aktif",
	"ringkasan": "Pemberdayaan komunitas dan bank sampah unit di kelurahan dan desa untuk reduksi sampah dari sumber.",
	"deskripsi": "Inisiatif sirkular ekonomi pengelolaan sampah anorganik terpilah.",
	"gambarSampul": "/images/program/bank-sampah.webp",
	"targetWilayah": "Kecamatan Nubatukan & Omesuri",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-000000000001",
	"updatedBy": "018f3a55-89b1-7a2e-000000000001"
}
```

---

## 6. Delete Program Unggulan

Endpoint: `DELETE /layanan/program/{id}`  
Description: Delete existing featured program item.  
Auth: Requires `program:delete` permission.

### Path Parameters

| Parameter | Type          | Required | Description         |
| --------- | ------------- | -------- | ------------------- |
| `id`      | string (uuid) | Yes      | Target program UUID |

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks `program:delete` permission.
- 404 Not Found: Program unggulan tidak ditemukan.

### Response

#### 200 OK

```json
{ "deleted": true }
```
