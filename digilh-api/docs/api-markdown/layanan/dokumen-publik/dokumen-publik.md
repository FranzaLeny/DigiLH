# Dokumen Publik API Documentation

Endpoint base URL: `/layanan/dokumen`

---

## 1. List Dokumen Publik

Endpoint: `GET /layanan/dokumen`  
Description: Retrieve paginated list of public documents. Unauthenticated public requests only return documents with published status (STATUS.PUBLISHED / 50). Authenticated users with permission can filter by any status.  
Auth: Public (no authentication required).

### Query Parameters

| Parameter        | Type    | Required | Description                                         |
| ---------------- | ------- | -------- | --------------------------------------------------- |
| `page`           | integer | No       | Page number (default: 1)                            |
| `limit`          | integer | No       | Items per page (default: 10, max: 1000)             |
| `search`         | string  | No       | Search keyword in judul, nomorDokumen, or deskripsi |
| `kategoriId`     | uuid    | No       | Filter by category ID                               |
| `tahun`          | string  | No       | Filter by year                                      |
| `apakahUnggulan` | boolean | No       | Filter featured documents                           |
| `status`         | integer | No       | Status filter (admin only)                          |

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e1",
			"kategoriId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
			"judul": "Perda No. 4 Tahun 2021 tentang Pengelolaan Sampah",
			"slug": "perda-no-4-tahun-2021-tentang-pengelolaan-sampah",
			"nomorDokumen": "Perda No. 4 Tahun 2021",
			"tahun": "2021",
			"deskripsi": "Peraturan Daerah Kabupaten Lembata tentang Penyelenggaraan Pengelolaan Sampah Rumah Tangga.",
			"fileUrl": "https://storage.lembata.go.id/dokumen-publik/regulasi/perda-4-2021.pdf",
			"fileTipe": "pdf",
			"fileUkuran": "2.4 MB",
			"fileSizeBytes": 2516582,
			"apakahUnggulan": true,
			"status": 50,
			"publishedAt": "2021-06-15T00:00:00.000Z",
			"createdAt": "2026-01-01T00:00:00.000Z",
			"updatedAt": "2026-01-01T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null,
			"kategori": {
				"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
				"nama": "Regulasi & Hukum",
				"slug": "regulasi-hukum"
			}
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

## 2. Get Detail Dokumen Publik

Endpoint: `GET /layanan/dokumen/{id}`  
Description: Retrieve single public document detail by UUID. Public/unauthenticated access is only permitted for published documents (STATUS.PUBLISHED / 50). Client accesses the document directly via `fileUrl`.  
Auth: Public (no authentication required).

### Errors

- 400 Bad Request: Validation error on request input.
- 404 Not Found: Dokumen publik tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e1",
	"kategoriId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
	"judul": "Perda No. 4 Tahun 2021 tentang Pengelolaan Sampah",
	"slug": "perda-no-4-tahun-2021-tentang-pengelolaan-sampah",
	"nomorDokumen": "Perda No. 4 Tahun 2021",
	"tahun": "2021",
	"deskripsi": "Peraturan Daerah Kabupaten Lembata tentang Penyelenggaraan Pengelolaan Sampah Rumah Tangga.",
	"fileUrl": "https://storage.lembata.go.id/dokumen-publik/regulasi/perda-4-2021.pdf",
	"fileTipe": "pdf",
	"fileUkuran": "2.4 MB",
	"fileSizeBytes": 2516582,
	"apakahUnggulan": true,
	"status": 50,
	"publishedAt": "2021-06-15T00:00:00.000Z",
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null,
	"kategori": {
		"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
		"nama": "Regulasi & Hukum",
		"slug": "regulasi-hukum"
	}
}
```

---

## 3. Create Dokumen Publik

Endpoint: `POST /layanan/dokumen`  
Description: Upload and register a new document. Status is not accepted in request payload and is automatically set to Draft (STATUS.DRAFT / 0).  
Auth: Requires `dokumen_publik:create` permission.

### Request Body

```json
{
	"kategoriId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
	"judul": "Laporan Kinerja Instansi Pemerintah (LAKIP) 2025",
	"nomorDokumen": "LAKIP-DLH-2025",
	"tahun": "2025",
	"deskripsi": "Akuntabilitas kinerja dan capaian target IKLH tahun anggaran 2025.",
	"fileUrl": "https://storage.lembata.go.id/dokumen-publik/akuntabilitas/lakip-2025.pdf",
	"fileTipe": "pdf",
	"fileUkuran": "3.8 MB",
	"fileSizeBytes": 3984588,
	"apakahUnggulan": true
}
```

### Errors

- 400 Bad Request: Validation error on input.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Kategori dokumen tidak ditemukan.

### Response

#### 201 Created

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e2",
	"kategoriId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
	"judul": "Laporan Kinerja Instansi Pemerintah (LAKIP) 2025",
	"slug": "laporan-kinerja-instansi-pemerintah-lakip-2025",
	"nomorDokumen": "LAKIP-DLH-2025",
	"tahun": "2025",
	"deskripsi": "Akuntabilitas kinerja dan capaian target IKLH tahun anggaran 2025.",
	"fileUrl": "https://storage.lembata.go.id/dokumen-publik/akuntabilitas/lakip-2025.pdf",
	"fileTipe": "pdf",
	"fileUkuran": "3.8 MB",
	"fileSizeBytes": 3984588,
	"apakahUnggulan": true,
	"status": 0,
	"publishedAt": "2026-01-01T00:00:00.000Z",
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d401",
	"updatedBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d401"
}
```

---

## 4. Update Dokumen Publik

Endpoint: `PATCH /layanan/dokumen/{id}`  
Description: Update public document. Metadata fields can only be modified when document is in Draft status. Status updates must be submitted independently.  
Auth: Requires `dokumen_publik:update` permission.

### Errors

- 400 Bad Request: Validation error or combining status update with other fields.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Dokumen publik tidak ditemukan.
- 422 Unprocessable Entity: Dokumen dengan status non-draft tidak dapat diubah.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e2",
	"judul": "Laporan Kinerja Instansi Pemerintah (LAKIP) 2025 Revisi",
	"updatedAt": "2026-01-02T00:00:00.000Z"
}
```

---

## 5. Delete Dokumen Publik

Endpoint: `DELETE /layanan/dokumen/{id}`  
Description: Delete public document. Only documents in Draft status can be deleted.  
Auth: Requires `dokumen_publik:delete` permission.

### Errors

- 400 Bad Request: Invalid UUID param.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Dokumen publik tidak ditemukan.
- 422 Unprocessable Entity: Dokumen dengan status non-draft tidak dapat dihapus.

### Response

#### 200 OK

```json
{ "deleted": true }
```

---

## 6. List Kategori Dokumen

Endpoint: `GET /layanan/dokumen/kategori`  
Description: Retrieve active categories of public documents.  
Auth: Public (no authentication required).

### Request Query

| Parameter | Type      | Required | Description                                      |
| :-------- | :-------- | :------- | :----------------------------------------------- |
| `page`    | `integer` | No       | Nomor halaman (default: 1)                       |
| `limit`   | `integer` | No       | Jumlah item per halaman (default: 10, max: 1000) |
| `search`  | `string`  | No       | Kata kunci pencarian nama kategori               |
| `status`  | `integer` | No       | Filter status kategori                           |

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
			"nama": "Regulasi & Hukum",
			"slug": "regulasi-hukum",
			"deskripsi": "Kumpulan Peraturan Daerah, Perbup, dan Surat Edaran Lingkungan Hidup.",
			"urutan": 1,
			"status": 10,
			"createdAt": "2026-01-01T00:00:00.000Z",
			"updatedAt": "2026-01-01T00:00:00.000Z"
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

## 7. Create Kategori Dokumen

Endpoint: `POST /layanan/dokumen/kategori`  
Description: Create new document category.  
Auth: Requires `kategori_dokumen:create` permission.

### Response

#### 201 Created

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e3",
	"nama": "Formulir Permohonan Layanan",
	"slug": "formulir-permohonan-layanan",
	"urutan": 4,
	"status": 10
}
```

---

## 8. Update Kategori Dokumen

Endpoint: `PATCH /layanan/dokumen/kategori/{id}`  
Description: Update existing document category.  
Auth: Requires `kategori_dokumen:update` permission.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e3",
	"nama": "Formulir Pelayanan Masyarakat",
	"urutan": 5
}
```

---

## 9. Delete Kategori Dokumen

Endpoint: `DELETE /layanan/dokumen/kategori/{id}`  
Description: Delete document category.  
Auth: Requires `kategori_dokumen:delete` permission.

### Response

#### 200 OK

```json
{ "deleted": true }
```
