# Organisasi API Documentation

Endpoint base URL: `/sistem/organisasi`

---

## 1. Get Organisasi Profile

Endpoint: `GET /sistem/organisasi`  
Description: Retrieve the active organizational profile including its list of sub-organizations (units/departments).  
Auth: Public (no authentication required).

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e5",
	"nama": "Dinas Lingkungan Hidup Kabupaten Lembata",
	"singkatan": "DLH Lembata",
	"deskripsi": "Dinas Lingkungan Hidup Kabupaten Lembata berkomitmen mewujudkan tata kelola lingkungan yang berkelanjutan, lestari, dan berkeadilan demi kesejahteraan masyarakat.",
	"visi": "Tata Kelola Lingkungan yang Berkelanjutan Menuju Lembata Maju dan Lestari",
	"misi": [
		"Meningkatkan kualitas lingkungan hidup dan pengendalian pencemaran.",
		"Mengoptimalkan tata kelola sampah mandiri berbasis 3R."
	],
	"pengumuman": "Selamat datang di portal resmi Dinas Lingkungan Hidup Kabupaten Lembata.",
	"alamatJalan": "Jl. Trans Lembata No. 01",
	"desaKel": "Lewoleba Tengah",
	"kecamatan": "Nubatukan",
	"kabupatenKota": "Lembata",
	"provinsi": "Nusa Tenggara Timur",
	"kodePos": "86611",
	"notelp": "(0383) 2343335",
	"whatsapp": "6281234567890",
	"email": "dinaslingkunganhidup2016@gmail.com",
	"logoUrl": "/images/logo/app-logo.webp",
	"facebookUrl": "https://facebook.com/dlhlembata",
	"instagramUrl": "https://instagram.com/dlhlembata",
	"youtubeUrl": "https://youtube.com/@dlhlembata",
	"twitterUrl": "https://twitter.com/dlhlembata",
	"heroBannerUrl": "/images/landing/hero-lembata.webp",
	"heroTitle": "Dinas Lingkungan Hidup Kabupaten Lembata",
	"heroDeskripsi": "Aksi Nyata untuk Lembata Lestari, Jaga Bumi Lomblen Hari Ini dan Nanti.",
	"latitude": "-8.392526772110958",
	"longitude": "123.41397774603502",
	"mapUrl": "https://maps.google.com/?q=-8.392526772110958,123.41397774603502",
	"subOrganisasi": [
		{
			"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e6",
			"organisasiId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e5",
			"nama": "Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup",
			"tugas": "Melaksanakan perumusan kebijakan dan pemantauan pencemaran lingkungan.",
			"fungsi": ["Pengawasan baku mutu air, udara, dan tanah."],
			"namaKepala": "Pius Manuk, S.T.",
			"imageUrl": "/images/pejabat/bidang-ppklh.webp",
			"urutan": 1,
			"createdAt": "2026-01-01T00:00:00.000Z",
			"updatedAt": "2026-01-01T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null
		}
	],
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 2. List Sub-Organisasi

Endpoint: `GET /sistem/organisasi/sub-organisasi`  
Description: Retrieve list of all sub-organizations (units/departments).  
Auth: Public (no authentication required).

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e6",
			"organisasiId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e5",
			"nama": "Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup",
			"tugas": "Melaksanakan perumusan kebijakan dan pemantauan pencemaran lingkungan.",
			"fungsi": ["Pengawasan baku mutu air, udara, dan tanah."],
			"namaKepala": "Pius Manuk, S.T.",
			"imageUrl": "/images/pejabat/bidang-ppklh.webp",
			"urutan": 1,
			"createdAt": "2026-01-01T00:00:00.000Z",
			"updatedAt": "2026-01-01T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null
		}
	]
}
```

---

## 3. Get Sub-Organisasi Detail

Endpoint: `GET /sistem/organisasi/sub-organisasi/:id`  
Description: Retrieve detail of a single sub-organization.  
Auth: Public (no authentication required).

### Parameters

- Path: `id` (string, UUID v7 format)

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 404 Not Found: Data sub-organisasi tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e6",
	"organisasiId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e5",
	"nama": "Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup",
	"tugas": "Melaksanakan perumusan kebijakan dan pemantauan pencemaran lingkungan.",
	"fungsi": ["Pengawasan baku mutu air, udara, dan tanah."],
	"namaKepala": "Pius Manuk, S.T.",
	"imageUrl": "/images/pejabat/bidang-ppklh.webp",
	"urutan": 1,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 4. Create Sub-Organisasi

Endpoint: `POST /sistem/organisasi/sub-organisasi`  
Description: Create a new sub-organization.  
Auth: Requires `sub_organisasi:create` permission.

### Request Body

```json
{
	"organisasiId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e5",
	"nama": "Bidang Pengelolaan Sampah dan Limbah B3",
	"tugas": "Melakukan penanganan sampah terpadu serta pengawasan limbah B3.",
	"fungsi": ["Pengelolaan armada angkutan sampah.", "Operasional Tempat Pemrosesan Akhir (TPA)."],
	"namaKepala": "Yohanes Kia, S.Sos.",
	"imageUrl": "/images/pejabat/bidang-pslb3.webp",
	"urutan": 2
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
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e7",
	"organisasiId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e5",
	"nama": "Bidang Pengelolaan Sampah dan Limbah B3",
	"tugas": "Melakukan penanganan sampah terpadu serta pengawasan limbah B3.",
	"fungsi": ["Pengelolaan armada angkutan sampah.", "Operasional Tempat Pemrosesan Akhir (TPA)."],
	"namaKepala": "Yohanes Kia, S.Sos.",
	"imageUrl": "/images/pejabat/bidang-pslb3.webp",
	"urutan": 2,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0",
	"updatedBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0"
}
```

---

## 5. Update Organisasi Profile

Endpoint: `PATCH /sistem/organisasi`  
Description: Update the organization profile.  
Auth: Requires `organisasi:update` permission.

### Request Body

```json
{
	"nama": "Dinas Lingkungan Hidup Kabupaten Lembata",
	"singkatan": "DLH Lembata",
	"deskripsi": "Dinas Lingkungan Hidup Kabupaten Lembata berkomitmen mewujudkan tata kelola lingkungan yang berkelanjutan, lestari, dan berkeadilan demi kesejahteraan masyarakat.",
	"whatsapp": "6281234567890",
	"pengumuman": "Pemberitahuan perubahan jadwal pengangkutan sampah selama libur nasional.",
	"notelp": "(0383) 2343335"
}
```

### Errors

- 400 Bad Request: Validation error on request body.
- 401 Unauthorized: Harap login terlebih dahulu.
- 403 Forbidden: Anda tidak memiliki akses untuk operasi ini.
- 404 Not Found: Data profil organisasi tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e5",
	"nama": "Dinas Lingkungan Hidup Kabupaten Lembata",
	"singkatan": "DLH Lembata",
	"deskripsi": "Dinas Lingkungan Hidup Kabupaten Lembata berkomitmen mewujudkan tata kelola lingkungan yang berkelanjutan, lestari, dan berkeadilan demi kesejahteraan masyarakat.",
	"visi": "Tata Kelola Lingkungan yang Berkelanjutan Menuju Lembata Maju dan Lestari",
	"misi": [
		"Meningkatkan kualitas lingkungan hidup dan pengendalian pencemaran.",
		"Mengoptimalkan tata kelola sampah mandiri berbasis 3R."
	],
	"pengumuman": "Pemberitahuan perubahan jadwal pengangkutan sampah selama libur nasional.",
	"alamatJalan": "Jl. Trans Lembata No. 01",
	"desaKel": "Lewoleba Tengah",
	"kecamatan": "Nubatukan",
	"kabupatenKota": "Lembata",
	"provinsi": "Nusa Tenggara Timur",
	"kodePos": "86611",
	"notelp": "(0383) 2343335",
	"whatsapp": "6281234567890",
	"email": "dinaslingkunganhidup2016@gmail.com",
	"logoUrl": "/images/logo/app-logo.webp",
	"facebookUrl": "https://facebook.com/dlhlembata",
	"instagramUrl": "https://instagram.com/dlhlembata",
	"youtubeUrl": "https://youtube.com/@dlhlembata",
	"twitterUrl": "https://twitter.com/dlhlembata",
	"heroBannerUrl": "/images/landing/hero-lembata.webp",
	"heroTitle": "Dinas Lingkungan Hidup Kabupaten Lembata",
	"heroDeskripsi": "Aksi Nyata untuk Lembata Lestari, Jaga Bumi Lomblen Hari Ini dan Nanti.",
	"latitude": "-8.392526772110958",
	"longitude": "123.41397774603502",
	"mapUrl": "https://maps.google.com/?q=-8.392526772110958,123.41397774603502",
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0"
}
```

---

## 6. Update Sub-Organisasi

Endpoint: `PATCH /sistem/organisasi/sub-organisasi/:id`  
Description: Update a sub-organization.  
Auth: Requires `sub_organisasi:update` permission.

### Parameters

- Path: `id` (string, UUID v7 format)

### Request Body

```json
{ "namaKepala": "Pius Manuk, S.T., M.Env." }
```

### Errors

- 400 Bad Request: Validation error on request body or parameters.
- 401 Unauthorized: Harap login terlebih dahulu.
- 403 Forbidden: Anda tidak memiliki akses untuk operasi ini.
- 404 Not Found: Data sub-organisasi tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e6",
	"organisasiId": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e5",
	"nama": "Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup",
	"tugas": "Melaksanakan perumusan kebijakan dan pemantauan pencemaran lingkungan.",
	"fungsi": ["Pengawasan baku mutu air, udara, dan tanah."],
	"namaKepala": "Pius Manuk, S.T., M.Env.",
	"imageUrl": "/images/pejabat/bidang-ppklh.webp",
	"urutan": 1,
	"createdAt": "2026-01-01T00:00:00.000Z",
	"updatedAt": "2026-01-01T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": "018f3a55-89b1-7a2e-8d2a-89a1b2c3d4e0"
}
```

---

## 7. Delete Sub-Organisasi

Endpoint: `DELETE /sistem/organisasi/sub-organisasi/:id`  
Description: Delete a sub-organization.  
Auth: Requires `sub_organisasi:delete` permission.

### Parameters

- Path: `id` (string, UUID v7 format)

### Errors

- 400 Bad Request: Invalid UUID parameter.
- 401 Unauthorized: Harap login terlebih dahulu.
- 403 Forbidden: Anda tidak memiliki akses untuk operasi ini.
- 404 Not Found: Data sub-organisasi tidak ditemukan.

### Response

#### 200 OK

```json
{ "deleted": true }
```
