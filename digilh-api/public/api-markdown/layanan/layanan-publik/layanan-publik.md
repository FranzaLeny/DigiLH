# Layanan Publik API Documentation

Endpoint base URL: `/layanan/publik`

---

## 1. List Layanan Publik

Endpoint: `GET /layanan/publik`  
Description: Retrieve list of active public services directory displayed on the landing page.  
Auth: Public (no authentication required).

### Request Query

| Parameter | Type      | Required | Description                                      |
| :-------- | :-------- | :------- | :----------------------------------------------- |
| `page`    | `integer` | No       | Nomor halaman (default: 1)                       |
| `limit`   | `integer` | No       | Jumlah item per halaman (default: 10, max: 1000) |
| `search`  | `string`  | No       | Kata kunci pencarian nama atau deskripsi layanan |
| `status`  | `integer` | No       | Filter status layanan publik                     |

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4a1",
			"nama": "Persetujuan Lingkungan (AMDAL & UKL-UPL)",
			"deskripsi": "Layanan penerbitan persetujuan teknis dan dokumen kelayakan lingkungan bagi rencana usaha dan kegiatan di Kabupaten Lembata.",
			"url": "https://amdalnet.menlhk.go.id",
			"sasaran": "Pelaku Usaha, Instansi Pemerintah, Pemrakarsa Kegiatan",
			"waktuProses": "14 – 60 Hari Kerja",
			"persyaratan": [
				"Surat Permohonan Persetujuan Lingkungan",
				"Dokumen AMDAL / Formulir UKL-UPL",
				"Kesesuaian Kegiatan Pemanfaatan Ruang (KKPR)",
				"NIB dan Identitas Pemrakarsa"
			],
			"prosedur": [
				"Pendaftaran permohonan melalui sistem AMDALnet / Loket DLH",
				"Verifikasi kelengkapan berkas administrasi",
				"Penilaian teknis dan uji kelayakan dokumen lingkungan",
				"Penerbitan Surat Keputusan Kelayakan Lingkungan Hidup (SKKL/PKPLH)"
			],
			"actionLabel": "Ajukan Dokumen AMDALnet",
			"kontak": "081234567890",
			"urutan": 1,
			"status": 10,
			"createdAt": "2026-01-01T00:00:00.000Z",
			"updatedAt": "2026-01-01T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null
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

## 2. Get Detail Layanan Publik

Endpoint: `GET /layanan/publik/:id`  
Description: Retrieve detail of a single public service.  
Auth: Public (no authentication required).

### Parameters

- Path: `id` (string, UUID v7 format)

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 404 Not Found: Data layanan publik tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4a1",
	"nama": "Persetujuan Lingkungan (AMDAL & UKL-UPL)",
	"deskripsi": "Layanan penerbitan persetujuan teknis dan dokumen kelayakan lingkungan bagi rencana usaha dan kegiatan di Kabupaten Lembata.",
	"url": "https://amdalnet.menlhk.go.id",
	"sasaran": "Pelaku Usaha, Instansi Pemerintah, Pemrakarsa Kegiatan",
	"waktuProses": "14 – 60 Hari Kerja",
	"persyaratan": [
		"Surat Permohonan Persetujuan Lingkungan",
		"Dokumen AMDAL / Formulir UKL-UPL",
		"Kesesuaian Kegiatan Pemanfaatan Ruang (KKPR)",
		"NIB dan Identitas Pemrakarsa"
	],
	"prosedur": [
		"Pendaftaran permohonan melalui sistem AMDALnet / Loket DLH",
		"Verifikasi kelengkapan berkas administrasi",
		"Penilaian teknis dan uji kelayakan dokumen lingkungan",
		"Penerbitan Surat Keputusan Kelayakan Lingkungan Hidup (SKKL/PKPLH)"
	],
	"actionLabel": "Ajukan Dokumen AMDALnet",
	"kontak": "081234567890",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 3. Create Layanan Publik

Endpoint: `POST /layanan/publik`  
Description: Create a new public service entry.  
Auth: Requires `layanan_publik:create` permission.

### Request Body

```json
{
	"nama": "Pengawasan Limbah B3",
	"deskripsi": "Verifikasi teknis tempat penyimpanan sementara (TPS) limbah B3 serta rekomendasi pengelolaan limbah bahan berbahaya dan beracun.",
	"url": "/layanan/limbah-b3",
	"sasaran": "Fasilitas Pelayanan Kesehatan, Bengkel, Industri, Usaha Komersial",
	"waktuProses": "7 – 14 Hari Kerja",
	"persyaratan": [
		"Surat permohonan verifikasi TPS Limbah B3",
		"Logbook pencatatan dan neraca limbah B3"
	],
	"prosedur": [
		"Pengajuan permohonan verifikasi teknis TPS Limbah B3",
		"Verifikasi dokumen administrasi dan pemeriksaan lapangan"
	],
	"actionLabel": "Panduan & Syarat TPS B3",
	"kontak": "08113829002",
	"urutan": 4,
	"status": 10
}
```

### Errors

- 400 Bad Request: Validation error on request body.
- 401 Unauthorized: Harap login terlebih dahulu.
- 403 Forbidden: Anda tidak memiliki akses untuk operasi ini.

### Response

#### 201 Created

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4a3",
	"nama": "Pengawasan Limbah B3",
	"deskripsi": "Verifikasi teknis tempat penyimpanan sementara (TPS) limbah B3 serta rekomendasi pengelolaan limbah bahan berbahaya dan beracun.",
	"url": "/layanan/limbah-b3",
	"sasaran": "Fasilitas Pelayanan Kesehatan, Bengkel, Industri, Usaha Komersial",
	"waktuProses": "7 – 14 Hari Kerja",
	"persyaratan": [
		"Surat permohonan verifikasi TPS Limbah B3",
		"Logbook pencatatan dan neraca limbah B3"
	],
	"prosedur": [
		"Pengajuan permohonan verifikasi teknis TPS Limbah B3",
		"Verifikasi dokumen administrasi dan pemeriksaan lapangan"
	],
	"actionLabel": "Panduan & Syarat TPS B3",
	"kontak": "08113829002",
	"urutan": 4,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
	"updatedBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0"
}
```

---

## 4. Update Layanan Publik

Endpoint: `PATCH /layanan/publik/:id`  
Description: Update public service information.  
Auth: Requires `layanan_publik:update` permission.

### Parameters

- Path: `id` (string, UUID v7 format)

### Request Body

```json
{
	"sasaran": "Pelaku Usaha, Instansi, Yayasan",
	"waktuProses": "5 – 14 Hari Kerja",
	"persyaratan": ["Surat permohonan resmi", "NIB dan KTP"],
	"prosedur": ["Pengajuan berkas ke loket", "Verifikasi administrasi"],
	"actionLabel": "Lihat Syarat & Alur Pengajuan"
}
```

### Errors

- 400 Bad Request: Validation error on request body or parameters.
- 401 Unauthorized: Harap login terlebih dahulu.
- 403 Forbidden: Anda tidak memiliki akses untuk operasi ini.
- 404 Not Found: Data layanan publik tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4a3",
	"nama": "Persetujuan Lingkungan (AMDAL & UKL-UPL) Revisi",
	"deskripsi": "Layanan penerbitan persetujuan teknis dan dokumen kelayakan lingkungan bagi rencana usaha dan kegiatan di Kabupaten Lembata.",
	"url": "https://amdalnet.menlhk.go.id",
	"sasaran": "Pelaku Usaha, Instansi, Yayasan",
	"waktuProses": "5 – 14 Hari Kerja",
	"persyaratan": ["Surat permohonan resmi", "NIB dan KTP"],
	"prosedur": ["Pengajuan berkas ke loket", "Verifikasi administrasi"],
	"actionLabel": "Lihat Syarat & Alur Pengajuan",
	"kontak": "081234567890",
	"urutan": 2,
	"status": 10,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-02T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
	"updatedBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0"
}
```

---

## 5. Delete Layanan Publik

Endpoint: `DELETE /layanan/publik/:id`  
Description: Delete a public service entry.  
Auth: Requires `layanan_publik:delete` permission.

### Parameters

- Path: `id` (string, UUID v7 format)

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 401 Unauthorized: Harap login terlebih dahulu.
- 403 Forbidden: Anda tidak memiliki akses untuk operasi ini.
- 404 Not Found: Data layanan publik tidak ditemukan.

### Response

#### 200 OK

```json
{ "deleted": true }
```
