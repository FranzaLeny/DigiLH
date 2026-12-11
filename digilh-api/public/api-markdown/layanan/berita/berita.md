# Layanan Berita

**Base URL**: `/layanan/berita`

Layanan Berita dan Kategori Berita menyediakan portal informasi publik serta manajemen konten artikel/berita lingkungan hidup oleh pengelola DLH.

---

## 1. List Berita

Endpoint: `GET /layanan/berita`  
Description: Mengambil daftar berita terpaginasi. Pengguna publik hanya dapat melihat berita dengan status Dipublikasi (50).  
Auth: Opsional (Publik dapat mengakses tanpa token). Pengguna dengan izin `berita:list` dapat melihat seluruh status artikel.

### Query Parameters

| Field            | Type      | Required | Description                                                           |
| :--------------- | :-------- | :------: | :-------------------------------------------------------------------- |
| `page`           | `integer` |    No    | Halaman saat ini (default: 1)                                         |
| `limit`          | `integer` |    No    | Jumlah data per halaman (default: 10, max: 1000)                      |
| `search`         | `string`  |    No    | Kata kunci pencarian judul, ringkasan, atau tags berita               |
| `kategoriId`     | `string`  |    No    | Filter berdasarkan UUID kategori berita                               |
| `tag`            | `string`  |    No    | Filter berdasarkan label/tag spesifik artikel                         |
| `status`         | `integer` |    No    | Filter status berita (hanya berlaku jika memiliki izin `berita:list`) |
| `apakahHeadline` | `boolean` |    No    | Filter berita sorotan/headline                                        |
| `sort`           | `string`  |    No    | Pengurutan data (misal: `-views`, `-publishedAt`, `createdAt`)        |

### Errors

- 400 Bad Request: Parameter query tidak valid.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{
	"items": [
		{
			"id": "0191e48f-3760-7000-8000-000000000001",
			"kategoriId": "0191e48f-3760-7000-8000-000000000002",
			"judul": "DLH Luncurkan Program Bank Sampah Digital",
			"slug": "dlh-luncurkan-program-bank-sampah-digital",
			"ringkasan": "Inovasi penimbangan sampah anorganik berbasis aplikasi mobile.",
			"tags": ["sampah", "3r", "bank-sampah"],
			"gambarSampul": "https://storage.example.com/berita/cover/sampah.jpg",
			"captionGambar": "Peluncuran Bank Sampah Digital",
			"penulis": "Tim Publikasi DLH",
			"apakahHeadline": true,
			"views": 120,
			"status": 50,
			"publishedAt": "2026-10-01T08:00:00.000Z",
			"createdAt": "2026-10-01T07:30:00.000Z",
			"updatedAt": "2026-10-01T08:00:00.000Z",
			"kategori": {
				"id": "0191e48f-3760-7000-8000-000000000002",
				"nama": "Pengelolaan Sampah & 3R",
				"slug": "pengelolaan-sampah-3r"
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

## 2. Get Detail Berita

Endpoint: `GET /layanan/berita/:id`  
Description: Mengambil detail berita lengkap berdasarkan UUID.  
Auth: Opsional (Publik hanya dapat mengakses berita yang berstatus Dipublikasi).

### Path Parameters

| Field | Type            | Required | Description    |
| :---- | :-------------- | :------: | :------------- |
| `id`  | `string (uuid)` |   Yes    | UUID v7 berita |

### Errors

- 400 Bad Request: Format parameter ID tidak valid.
- 404 Not Found: Berita tidak ditemukan.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{
	"id": "0191e48f-3760-7000-8000-000000000001",
	"kategoriId": "0191e48f-3760-7000-8000-000000000002",
	"judul": "DLH Luncurkan Program Bank Sampah Digital",
	"slug": "dlh-luncurkan-program-bank-sampah-digital",
	"ringkasan": "Inovasi penimbangan sampah anorganik berbasis aplikasi mobile.",
	"tags": ["sampah", "3r", "bank-sampah"],
	"konten": {
		"type": "doc",
		"content": [
			{
				"type": "paragraph",
				"content": [
					{ "type": "text", "text": "DLH resmi mengoperasikan sistem bank sampah terintegrasi..." }
				]
			}
		]
	},
	"gambarSampul": "https://storage.example.com/berita/cover/sampah.jpg",
	"captionGambar": "Peluncuran Bank Sampah Digital",
	"lampiran": null,
	"penulis": "Tim Publikasi DLH",
	"apakahHeadline": true,
	"views": 120,
	"status": 50,
	"publishedAt": "2026-10-01T08:00:00.000Z",
	"createdAt": "2026-10-01T07:30:00.000Z",
	"updatedAt": "2026-10-01T08:00:00.000Z",
	"createdBy": "0191e48f-3760-7000-8000-000000000099",
	"updatedBy": "0191e48f-3760-7000-8000-000000000099",
	"kategori": {
		"id": "0191e48f-3760-7000-8000-000000000002",
		"nama": "Pengelolaan Sampah & 3R",
		"slug": "pengelolaan-sampah-3r"
	},
	"createdByUser": { "name": "Admin DLH", "username": "admin" },
	"updatedByUser": { "name": "Admin DLH", "username": "admin" }
}
```

---

## 3. Create Berita

Endpoint: `POST /layanan/berita`  
Description: Membuat artikel atau berita baru.  
Auth: Membutuhkan izin `berita:create`.

### Request Body

| Field            | Type                | Required | Description                                                                  |
| :--------------- | :------------------ | :------: | :--------------------------------------------------------------------------- |
| `kategoriId`     | `string (uuid)`     |   Yes    | UUID v7 kategori berita                                                      |
| `judul`          | `string`            |   Yes    | Judul berita (1-255 karakter)                                                |
| `slug`           | `string`            |    No    | Slug URL unik (jika kosong digenerate otomatis dari judul)                   |
| `ringkasan`      | `string (text)`     |   Yes    | Cuplikan teks ringkasan artikel dari `editor.getText()`                      |
| `konten`         | `object (jsonb)`    |   Yes    | Output native dari editor Novel/TipTap yaitu JSON AST (`editor.getJSON()`)   |
| `tags`           | `array of string`   |    No    | Daftar kata kunci label/tag artikel untuk pengelompokan dan full-text search |
| `gambarSampul`   | `string`            |    No    | URL gambar sampul berita                                                     |
| `captionGambar`  | `string`            |    No    | Keterangan gambar sampul                                                     |
| `lampiran`       | `string`            |    No    | URL dokumen lampiran (PDF dsb)                                               |
| `penulis`        | `string`            |    No    | Nama penulis atau kontributor berita                                         |
| `apakahHeadline` | `boolean`           |    No    | Menandai sebagai berita sorotan (default: false)                             |
| `status`         | `integer`           |    No    | Status artikel: 0 (Draft), 50 (Dipublikasi), 100 (Arsip). Default: 0         |
| `publishedAt`    | `string (ISO 8601)` |    No    | Tanggal dan waktu publikasi                                                  |

### Errors

- 400 Bad Request: Input data tidak valid, kategori tidak ditemukan, atau slug sudah digunakan.
- 401 Unauthorized: Session tidak valid atau token kedaluwarsa.
- 403 Forbidden: User tidak memiliki izin `berita:create`.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `201 Created`

```json
{
	"id": "0191e48f-3760-7000-8000-000000000001",
	"kategoriId": "0191e48f-3760-7000-8000-000000000002",
	"judul": "Sosialisasi Program Adiwiyata Tingkat Sekolah Dasar",
	"slug": "sosialisasi-program-adiwiyata-tingkat-sekolah-dasar",
	"ringkasan": "Edukasi pemilahan sampah sejak dini di lingkungan sekolah.",
	"tags": ["adiwiyata", "sekolah-dasar", "edukasi"],
	"konten": {
		"type": "doc",
		"content": [
			{
				"type": "paragraph",
				"content": [{ "type": "text", "text": "DLH mengadakan kunjungan edukasi lingkungan hidup..." }]
			}
		]
	},
	"gambarSampul": null,
	"captionGambar": null,
	"lampiran": null,
	"penulis": "Staf Humas DLH",
	"apakahHeadline": false,
	"views": 0,
	"status": 50,
	"publishedAt": "2026-10-01T08:15:00.000Z",
	"createdAt": "2026-10-01T08:15:00.000Z",
	"updatedAt": "2026-10-01T08:15:00.000Z",
	"createdBy": "0191e48f-3760-7000-8000-000000000099",
	"updatedBy": "0191e48f-3760-7000-8000-000000000099"
}
```

---

## 4. Update Berita

Endpoint: `PATCH /layanan/berita/:id`  
Description: Memperbarui konten, status, atau metadata artikel berita.  
Auth: Membutuhkan izin `berita:update`.

### Path Parameters

| Field | Type            | Required | Description    |
| :---- | :-------------- | :------: | :------------- |
| `id`  | `string (uuid)` |   Yes    | UUID v7 berita |

### Request Body

Field bersifat parsial (hanya field yang ingin diubah):

| Field            | Type                | Required | Description                                                               |
| :--------------- | :------------------ | :------: | :------------------------------------------------------------------------ |
| `kategoriId`     | `string (uuid)`     |    No    | ID kategori baru                                                          |
| `judul`          | `string`            |    No    | Judul berita baru                                                         |
| `slug`           | `string`            |    No    | Slug berita baru                                                          |
| `ringkasan`      | `string (text)`     |    No    | Cuplikan teks ringkasan artikel baru dari `editor.getText()`              |
| `konten`         | `object (jsonb)`    |    No    | Output native JSON AST baru dari editor Novel/TipTap (`editor.getJSON()`) |
| `tags`           | `array of string`   |    No    | Daftar kata kunci label/tag baru                                          |
| `gambarSampul`   | `string`            |    No    | URL gambar sampul baru                                                    |
| `captionGambar`  | `string`            |    No    | Keterangan gambar sampul baru                                             |
| `lampiran`       | `string`            |    No    | URL dokumen lampiran baru                                                 |
| `penulis`        | `string`            |    No    | Nama penulis baru                                                         |
| `apakahHeadline` | `boolean`           |    No    | Status sorotan baru                                                       |
| `status`         | `integer`           |    No    | Status artikel baru (0: Draft, 50: Dipublikasi, 100: Arsip)               |
| `publishedAt`    | `string (ISO 8601)` |    No    | Tanggal terbit baru                                                       |

### Errors

- 400 Bad Request: Input data tidak valid atau slug duplikat.
- 401 Unauthorized: Session tidak valid atau token kedaluwarsa.
- 403 Forbidden: User tidak memiliki izin `berita:update`.
- 404 Not Found: Berita tidak ditemukan.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{
	"id": "0191e48f-3760-7000-8000-000000000001",
	"kategoriId": "0191e48f-3760-7000-8000-000000000002",
	"judul": "DLH Luncurkan Program Bank Sampah Digital",
	"slug": "dlh-luncurkan-program-bank-sampah-digital",
	"ringkasan": "Inovasi penimbangan sampah anorganik berbasis aplikasi mobile.",
	"tags": ["sampah", "3r", "bank-sampah"],
	"konten": {
		"type": "doc",
		"content": [
			{
				"type": "paragraph",
				"content": [
					{ "type": "text", "text": "DLH resmi mengoperasikan sistem bank sampah terintegrasi..." }
				]
			}
		]
	},
	"gambarSampul": null,
	"captionGambar": null,
	"lampiran": null,
	"penulis": null,
	"apakahHeadline": true,
	"views": 10,
	"status": 50,
	"publishedAt": "2026-10-01T08:00:00.000Z",
	"createdAt": "2026-10-01T07:30:00.000Z",
	"updatedAt": "2026-10-01T08:20:00.000Z",
	"createdBy": "0191e48f-3760-7000-8000-000000000099",
	"updatedBy": "0191e48f-3760-7000-8000-000000000099"
}
```

---

## 5. Delete Berita

Endpoint: `DELETE /layanan/berita/:id`  
Description: Menghapus data artikel berita.  
Auth: Membutuhkan izin `berita:delete`.

### Path Parameters

| Field | Type            | Required | Description    |
| :---- | :-------------- | :------: | :------------- |
| `id`  | `string (uuid)` |   Yes    | UUID v7 berita |

### Errors

- 400 Bad Request: Format parameter ID tidak valid.
- 401 Unauthorized: Session tidak valid atau token kedaluwarsa.
- 403 Forbidden: User tidak memiliki izin `berita:delete`.
- 404 Not Found: Berita tidak ditemukan.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{ "deleted": true }
```

---

## 6. Get Detail Berita by Slug

Endpoint: `GET /layanan/berita/slug/:slug`  
Description: Mengambil detail berita publik berdasarkan slug ramah SEO dan secara otomatis menambahkan jumlah pembaca (views counter) +1.  
Auth: Opsional (Publik).

### Path Parameters

| Field  | Type     | Required | Description      |
| :----- | :------- | :------: | :--------------- |
| `slug` | `string` |   Yes    | Slug URL artikel |

### Errors

- 400 Bad Request: Format slug tidak valid.
- 404 Not Found: Berita tidak ditemukan atau masih berstatus Draft.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{
	"id": "0191e48f-3760-7000-8000-000000000001",
	"kategoriId": "0191e48f-3760-7000-8000-000000000002",
	"judul": "DLH Luncurkan Program Bank Sampah Digital",
	"slug": "dlh-luncurkan-program-bank-sampah-digital",
	"ringkasan": "Inovasi penimbangan sampah anorganik berbasis aplikasi mobile.",
	"tags": ["sampah", "3r", "bank-sampah"],
	"konten": {
		"type": "doc",
		"content": [
			{
				"type": "paragraph",
				"content": [
					{ "type": "text", "text": "DLH resmi mengoperasikan sistem bank sampah terintegrasi..." }
				]
			}
		]
	},
	"gambarSampul": null,
	"captionGambar": null,
	"lampiran": null,
	"penulis": null,
	"apakahHeadline": true,
	"views": 11,
	"status": 50,
	"publishedAt": "2026-10-01T08:00:00.000Z",
	"createdAt": "2026-10-01T07:30:00.000Z",
	"updatedAt": "2026-10-01T08:00:00.000Z",
	"createdBy": null,
	"updatedBy": null,
	"kategori": {
		"id": "0191e48f-3760-7000-8000-000000000002",
		"nama": "Pengelolaan Sampah & 3R",
		"slug": "pengelolaan-sampah-3r"
	},
	"saranBerita": [
		{
			"id": "0191e48f-3760-7000-8000-000000000005",
			"kategoriId": "0191e48f-3760-7000-8000-000000000002",
			"judul": "Sosialisasi Pemilahan Sampah 3R",
			"slug": "sosialisasi-pemilahan-sampah-3r",
			"ringkasan": "Edukasi pemilahan sampah organik dan anorganik.",
			"tags": ["sampah", "3r"],
			"gambarSampul": null,
			"captionGambar": null,
			"penulis": "Staf DLH",
			"apakahHeadline": false,
			"views": 45,
			"status": 50,
			"publishedAt": "2026-10-01T07:00:00.000Z",
			"createdAt": "2026-10-01T06:30:00.000Z",
			"updatedAt": "2026-10-01T07:00:00.000Z",
			"kategori": {
				"id": "0191e48f-3760-7000-8000-000000000002",
				"nama": "Pengelolaan Sampah & 3R",
				"slug": "pengelolaan-sampah-3r"
			}
		}
	]
}
```

---

## 7. Get Headline Berita

Endpoint: `GET /layanan/berita/headline`  
Description: Mengambil daftar berita unggulan/sorotan (`apakahHeadline = true`) yang berstatus terbit.  
Auth: Publik.

### Errors

- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{
	"items": [
		{
			"id": "0191e48f-3760-7000-8000-000000000001",
			"kategoriId": "0191e48f-3760-7000-8000-000000000002",
			"judul": "DLH Luncurkan Program Bank Sampah Digital",
			"slug": "dlh-luncurkan-program-bank-sampah-digital",
			"ringkasan": "Inovasi penimbangan sampah anorganik berbasis aplikasi mobile.",
			"gambarSampul": null,
			"captionGambar": null,
			"penulis": null,
			"apakahHeadline": true,
			"views": 11,
			"status": 50,
			"publishedAt": "2026-10-01T08:00:00.000Z",
			"createdAt": "2026-10-01T07:30:00.000Z",
			"updatedAt": "2026-10-01T08:00:00.000Z",
			"kategori": {
				"id": "0191e48f-3760-7000-8000-000000000002",
				"nama": "Pengelolaan Sampah & 3R",
				"slug": "pengelolaan-sampah-3r"
			}
		}
	]
}
```

---

## 8. Get Popular Berita

Endpoint: `GET /layanan/berita/popular`  
Description: Mengambil daftar artikel berita terpopuler diurutkan berdasarkan views terbanyak.  
Auth: Publik.

### Errors

- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{
	"items": [
		{
			"id": "0191e48f-3760-7000-8000-000000000001",
			"kategoriId": "0191e48f-3760-7000-8000-000000000002",
			"judul": "DLH Luncurkan Program Bank Sampah Digital",
			"slug": "dlh-luncurkan-program-bank-sampah-digital",
			"ringkasan": "Inovasi penimbangan sampah anorganik berbasis aplikasi mobile.",
			"gambarSampul": null,
			"captionGambar": null,
			"penulis": null,
			"apakahHeadline": true,
			"views": 11,
			"status": 50,
			"publishedAt": "2026-10-01T08:00:00.000Z",
			"createdAt": "2026-10-01T07:30:00.000Z",
			"updatedAt": "2026-10-01T08:00:00.000Z",
			"kategori": {
				"id": "0191e48f-3760-7000-8000-000000000002",
				"nama": "Pengelolaan Sampah & 3R",
				"slug": "pengelolaan-sampah-3r"
			}
		}
	]
}
```

---

## 9. List Kategori Berita

Endpoint: `GET /layanan/berita/kategori`  
Description: Mengambil daftar seluruh kategori berita aktif.  
Auth: Opsional (Publik).

### Request Query

| Parameter | Type      | Required | Description                                      |
| :-------- | :-------- | :------- | :----------------------------------------------- |
| `page`    | `integer` | No       | Nomor halaman (default: 1)                       |
| `limit`   | `integer` | No       | Jumlah item per halaman (default: 10, max: 1000) |
| `search`  | `string`  | No       | Kata kunci pencarian nama kategori               |
| `status`  | `integer` | No       | Filter status kategori                           |

### Errors

- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{
	"items": [
		{
			"id": "0191e48f-3760-7000-8000-000000000002",
			"nama": "Pengelolaan Sampah & 3R",
			"slug": "pengelolaan-sampah-3r",
			"deskripsi": "Berita seputar program bank sampah dan pengurangan plastik",
			"urutan": 1,
			"status": 10,
			"createdAt": "2026-10-01T07:00:00.000Z",
			"updatedAt": "2026-10-01T07:00:00.000Z"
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

## 10. Create Kategori Berita

Endpoint: `POST /layanan/berita/kategori`  
Description: Membuat kategori topik berita baru.  
Auth: Membutuhkan izin `kategori_berita:create`.

### Request Body

| Field       | Type      | Required | Description                               |
| :---------- | :-------- | :------: | :---------------------------------------- |
| `nama`      | `string`  |   Yes    | Nama kategori berita (1-127 karakter)     |
| `slug`      | `string`  |    No    | Slug URL unik kategori                    |
| `deskripsi` | `string`  |    No    | Penjelasan singkat kategori               |
| `urutan`    | `integer` |    No    | Nomor urut tampilan kategori (default: 0) |
| `status`    | `integer` |    No    | Status kategori (default: 10 - Aktif)     |

### Errors

- 400 Bad Request: Input data tidak valid atau slug duplikat.
- 401 Unauthorized: Session tidak valid atau token kedaluwarsa.
- 403 Forbidden: User tidak memiliki izin `kategori_berita:create`.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `201 Created`

```json
{
	"id": "0191e48f-3760-7000-8000-000000000003",
	"nama": "Konservasi & Keanekaragaman Hayati",
	"slug": "konservasi-keanekaragaman-hayati",
	"deskripsi": "Program pelestarian alam dan satwa liar",
	"urutan": 2,
	"status": 10,
	"createdAt": "2026-10-01T08:30:00.000Z",
	"updatedAt": "2026-10-01T08:30:00.000Z",
	"createdBy": "0191e48f-3760-7000-8000-000000000099",
	"updatedBy": "0191e48f-3760-7000-8000-000000000099"
}
```

---

## 11. Update Kategori Berita

Endpoint: `PATCH /layanan/berita/kategori/:id`  
Description: Memperbarui data kategori berita.  
Auth: Membutuhkan izin `kategori_berita:update`.

### Path Parameters

| Field | Type            | Required | Description             |
| :---- | :-------------- | :------: | :---------------------- |
| `id`  | `string (uuid)` |   Yes    | UUID v7 kategori berita |

### Request Body

| Field       | Type      | Required | Description        |
| :---------- | :-------- | :------: | :----------------- |
| `nama`      | `string`  |    No    | Nama kategori baru |
| `slug`      | `string`  |    No    | Slug baru          |
| `deskripsi` | `string`  |    No    | Deskripsi baru     |
| `urutan`    | `integer` |    No    | Nomor urut baru    |
| `status`    | `integer` |    No    | Status baru        |

### Errors

- 400 Bad Request: Input data tidak valid atau slug duplikat.
- 401 Unauthorized: Session tidak valid atau token kedaluwarsa.
- 403 Forbidden: User tidak memiliki izin `kategori_berita:update`.
- 404 Not Found: Kategori tidak ditemukan.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{
	"id": "0191e48f-3760-7000-8000-000000000003",
	"nama": "Konservasi & Hayati",
	"slug": "konservasi-hayati",
	"deskripsi": "Deskripsi diperbarui",
	"urutan": 2,
	"status": 10,
	"createdAt": "2026-10-01T08:30:00.000Z",
	"updatedAt": "2026-10-01T08:40:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 12. Delete Kategori Berita

Endpoint: `DELETE /layanan/berita/kategori/:id`  
Description: Menghapus kategori berita jika tidak ada artikel berita yang menggunakan kategori ini.  
Auth: Membutuhkan izin `kategori_berita:delete`.

### Path Parameters

| Field | Type            | Required | Description             |
| :---- | :-------------- | :------: | :---------------------- |
| `id`  | `string (uuid)` |   Yes    | UUID v7 kategori berita |

### Errors

- 400 Bad Request: Kategori tidak dapat dihapus karena masih digunakan oleh berita.
- 401 Unauthorized: Session tidak valid atau token kedaluwarsa.
- 403 Forbidden: User tidak memiliki izin `kategori_berita:delete`.
- 404 Not Found: Kategori tidak ditemukan.
- 500 Internal Server Error: Terjadi kesalahan pada server.

### Response

Status: `200 OK`

```json
{ "deleted": true }
```

---

## 13. Generate Berita AI

Endpoint: `POST /layanan/berita/generate-ai`  
Description: Membuat draf artikel berita otomatis menggunakan AI generatif berdasarkan parameter kegiatan.  
Auth: Membutuhkan izin `berita:create`.

### Request Body

| Field             | Type     | Required | Description                                            |
| :---------------- | :------- | :------: | :----------------------------------------------------- |
| `namaKegiatan`    | `string` |   Yes    | Nama kegiatan atau agenda acara (min 3 karakter)       |
| `waktuTempat`     | `string` |    No    | Waktu dan tempat pelaksanaan kegiatan                  |
| `penyelenggara`   | `string` |    No    | Nama bidang atau penyelenggara kegiatan                |
| `pejabatTokoh`    | `string` |    No    | Pejabat, narasumber, atau tokoh kunci yang hadir       |
| `tujuanAcara`     | `string` |    No    | Tujuan atau urgensi diselenggarakannya acara           |
| `peserta`         | `string` |    No    | Informasi jumlah atau profil peserta yang hadir        |
| `kutipanPimpinan` | `string` |    No    | Poin arahan atau kutipan pimpinan/narasumber           |
| `tindakLanjut`    | `string` |    No    | Rencana tindak lanjut, bantuan, atau luaran konkret    |
| `catatanTambahan` | `string` |    No    | Catatan atau instruksi tambahan untuk penulisan berita |

### Errors

- 400 Bad Request: Parameter request tidak valid.
- 401 Unauthorized: Session tidak valid atau token kedaluwarsa.
- 403 Forbidden: User tidak memiliki izin `berita:create`.
- 500 Internal Server Error: Terjadi kesalahan pada server atau layanan AI.

### Response

Status: `200 OK`

```json
{
	"judul": "Tingkatkan Kapasitas Pengurus, DLH Gelar Bimtek Pengelolaan Sampah",
	"ringkasan": "DLH menggelar bimbingan teknis pengelolaan bank sampah di Aula DLH untuk memperkuat reduksi sampah dari sumber.",
	"tags": ["pengelolaan-sampah", "bank-sampah", "bimtek", "dlh", "lingkungan-hidup"],
	"captionGambar": "Suasana pembukaan Bimbingan Teknis Pengelolaan Sampah dan Bank Sampah di Aula Gedung Dinas Lingkungan Hidup.",
	"waktuBaca": "3 menit baca",
	"konten": {
		"type": "doc",
		"content": [
			{
				"type": "paragraph",
				"content": [
					{
						"type": "text",
						"text": "Dinas Lingkungan Hidup menyelenggarakan kegiatan Bimbingan Teknis Pengelolaan Sampah..."
					}
				]
			},
			{
				"type": "heading",
				"attrs": { "level": 2 },
				"content": [{ "type": "text", "text": "Urgensi dan Tujuan Pelaksanaan" }]
			},
			{
				"type": "paragraph",
				"content": [
					{ "type": "text", "text": "Kegiatan ini diinisiasi oleh Bidang Pengelolaan Sampah..." }
				]
			},
			{
				"type": "heading",
				"attrs": { "level": 2 },
				"content": [{ "type": "text", "text": "Arahan Pimpinan" }]
			},
			{
				"type": "blockquote",
				"content": [
					{
						"type": "paragraph",
						"content": [
							{
								"type": "text",
								"text": "\"Pengelolaan sampah bukan hanya urusan pemerintah, melainkan gerakan kebudayaan...\" tegas Kepala Dinas."
							}
						]
					}
				]
			},
			{
				"type": "heading",
				"attrs": { "level": 2 },
				"content": [{ "type": "text", "text": "Hasil dan Rencana Tindak Lanjut" }]
			},
			{
				"type": "paragraph",
				"content": [
					{
						"type": "text",
						"text": "Sebagai wujud nyata hasil kegiatan, disepakati pemberian stimulan alat timbang digital..."
					}
				]
			}
		]
	}
}
```
