# FAQ (Tanya Jawab Umum) API Documentation

Endpoint base URL: `/layanan/faq`

---

## 1. List FAQ

Endpoint: `GET /layanan/faq`  
Description: Retrieve paginated list of active frequently asked questions (FAQs) for public portal landing page.  
Auth: Public (no authentication required).

### Query Parameters

| Parameter  | Type    | Required | Description                                                                    |
| ---------- | ------- | -------- | ------------------------------------------------------------------------------ |
| `page`     | integer | No       | Page number (default: 1)                                                       |
| `limit`    | integer | No       | Items per page (default: 10, max: 1000)                                        |
| `search`   | string  | No       | Search keyword in pertanyaan or jawaban                                        |
| `kategori` | string  | No       | Filter by category (e.g. 'Pengelolaan Sampah', 'Perizinan Lingkungan', 'Umum') |
| `status`   | integer | No       | Status filter (admin only)                                                     |

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
			"kategori": "Pengelolaan Sampah",
			"pertanyaan": "Bagaimana cara mengajukan permohonan pengangkutan sampah untuk kegiatan usaha?",
			"jawaban": "Permohonan dapat diajukan secara langsung ke Kantor Dinas Lingkungan Hidup Kabupaten Lembata atau melalui kontak layanan resmi dengan melampirkan identitas pemohon dan estimasi volume timbulan sampah harian.",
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

## 2. Get Detail FAQ

Endpoint: `GET /layanan/faq/{id}`  
Description: Retrieve single FAQ detail by UUID.  
Auth: Public (no authentication required).

### Path Parameters

| Parameter | Type          | Required | Description     |
| --------- | ------------- | -------- | --------------- |
| `id`      | string (uuid) | Yes      | Unique FAQ UUID |

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 404 Not Found: FAQ tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
	"kategori": "Pengelolaan Sampah",
	"pertanyaan": "Bagaimana cara mengajukan permohonan pengangkutan sampah untuk kegiatan usaha?",
	"jawaban": "Permohonan dapat diajukan secara langsung ke Kantor Dinas Lingkungan Hidup Kabupaten Lembata atau melalui kontak layanan resmi dengan melampirkan identitas pemohon dan estimasi volume timbulan sampah harian.",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 3. Create FAQ

Endpoint: `POST /layanan/faq`  
Description: Create a new FAQ entry.  
Auth: Requires `faq:create` permission.

### Request Body (`application/json`)

| Field        | Type    | Required | Description                        |
| ------------ | ------- | -------- | ---------------------------------- |
| `kategori`   | string  | No       | Topic category (default: 'Umum')   |
| `pertanyaan` | string  | Yes      | Question text                      |
| `jawaban`    | string  | Yes      | Official answer text               |
| `urutan`     | integer | No       | Display order (default: 0)         |
| `status`     | integer | No       | Status code (default: 10 - ACTIVE) |

### Errors

- 400 Bad Request: Validation error on input fields.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks `faq:create` permission.

### Response

#### 201 Created

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
	"kategori": "Pengelolaan Sampah",
	"pertanyaan": "Bagaimana cara mengajukan permohonan pengangkutan sampah untuk kegiatan usaha?",
	"jawaban": "Permohonan dapat diajukan secara langsung ke Kantor Dinas Lingkungan Hidup Kabupaten Lembata atau melalui kontak layanan resmi dengan melampirkan identitas pemohon dan estimasi volume timbulan sampah harian.",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-000000000001",
	"updatedBy": "018f3a55-89b1-7a2e-000000000001"
}
```

---

## 4. Update FAQ

Endpoint: `PATCH /layanan/faq/{id}`  
Description: Update existing FAQ entry.  
Auth: Requires `faq:update` permission.

### Path Parameters

| Parameter | Type          | Required | Description     |
| --------- | ------------- | -------- | --------------- |
| `id`      | string (uuid) | Yes      | Target FAQ UUID |

### Request Body (`application/json`)

All fields from Create FAQ are optional.

### Errors

- 400 Bad Request: Validation error on input fields.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks `faq:update` permission.
- 404 Not Found: FAQ tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4f1",
	"kategori": "Pengelolaan Sampah",
	"pertanyaan": "Bagaimana cara mengajukan permohonan pengangkutan sampah untuk kegiatan usaha?",
	"jawaban": "Permohonan dapat diajukan secara langsung ke Kantor Dinas Lingkungan Hidup Kabupaten Lembata atau melalui kontak layanan resmi dengan melampirkan identitas pemohon dan estimasi volume timbulan sampah harian.",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-000000000001",
	"updatedBy": "018f3a55-89b1-7a2e-000000000001"
}
```

---

## 5. Delete FAQ

Endpoint: `DELETE /layanan/faq/{id}`  
Description: Delete existing FAQ entry.  
Auth: Requires `faq:delete` permission.

### Path Parameters

| Parameter | Type          | Required | Description     |
| --------- | ------------- | -------- | --------------- |
| `id`      | string (uuid) | Yes      | Target FAQ UUID |

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks `faq:delete` permission.
- 404 Not Found: FAQ tidak ditemukan.

### Response

#### 200 OK

```json
{ "deleted": true }
```
