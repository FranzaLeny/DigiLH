# Permohonan Pengujian Laboratorium API Documentation

Endpoint base URL: `/layanan/lab/permohonan`

---

## 1. List Permohonan

Endpoint: `GET /layanan/lab/permohonan`  
Description: Retrieve paginated list of laboratory test applications.  
Auth: Requires `lab_permohonan:list` permission.

### Query Parameters

| Parameter | Type    | Required | Description                                           |
| --------- | ------- | -------- | ----------------------------------------------------- |
| `page`    | integer | No       | Page number (default: 1)                              |
| `limit`   | integer | No       | Items per page (default: 10, max: 1000)               |
| `search`  | string  | No       | Search keyword in nama pemohon or nama lokasi         |
| `jenis`   | string  | No       | Filter by jenis pemohon (e.g. pihak_ketiga, dinas_lh) |
| `status`  | integer | No       | Status filter                                         |

### Errors

- 400 Bad Request: Validation error on query parameters.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.

---

## 2. Get Detail Permohonan

Endpoint: `GET /layanan/lab/permohonan/{id}`  
Description: Retrieve single laboratory test application detail including chosen parameters with snapshot costs.  
Auth: Requires `lab_permohonan:get` permission.

### Parameters

| Parameter | Type          | In   | Required | Description                |
| --------- | ------------- | ---- | -------- | -------------------------- |
| `id`      | string (uuid) | path | Yes      | ID Permohonan Laboratorium |

### Errors

- 400 Bad Request: Invalid UUID parameter format.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Data not found ("Permohonan Pengujian Laboratorium tidak ditemukan").

---

## 3. Create Permohonan

Endpoint: `POST /layanan/lab/permohonan`  
Description: Submit a new laboratory test application with parameter selection and automated cost calculation.  
Auth: Requires `lab_permohonan:create` permission.

### Request Body

```json
{
	"jenis": "pihak_ketiga",
	"tanggal": "2026-11-08",
	"namaPemohon": "PT Lembata Sejahtera",
	"kontakPemohon": "081234567890",
	"alamatPemohon": "Jl. Trans Lembata No. 10",
	"titikPantauId": "01955f1a-b303-7000-8000-000000000001",
	"namaLokasi": "Outlet IPAL PT Lembata Sejahtera",
	"alamatLokasi": "Kompleks Pabrik Lewoleba",
	"latitude": "-8.37120000",
	"longitude": "123.57890000",
	"catatan": "Pengujian rutin triwulan",
	"parameter": [
		{
			"parameterId": "01955f1a-b301-7000-8000-000000000001",
			"metodeId": "01955f1a-b302-7000-8000-000000000001",
			"namaParameter": "BOD",
			"satuan": "mg/L",
			"metode": "SNI 6989.72:2009",
			"biaya": "75000.00",
			"dasarHukumBiaya": "Perda No. 1/2024"
		}
	]
}
```

### Errors

- 400 Bad Request: Validation error on request body.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.

---

## 4. Update Permohonan

Endpoint: `PATCH /layanan/lab/permohonan/{id}`  
Description: Update application details or status.  
Auth: Requires `lab_permohonan:update` permission.

### Parameters

| Parameter | Type          | In   | Required | Description                |
| --------- | ------------- | ---- | -------- | -------------------------- |
| `id`      | string (uuid) | path | Yes      | ID Permohonan Laboratorium |

### Request Body

```json
{
	"catatan": "Catatan revisi permohonan",
	"parameter": [
		{
			"parameterId": "01955f1a-b301-7000-8000-000000000001",
			"metodeId": "01955f1a-b302-7000-8000-000000000001",
			"namaParameter": "BOD",
			"satuan": "mg/L",
			"metode": "SNI 6989.72:2009",
			"biaya": "75000.00",
			"dasarHukumBiaya": "Perda No. 1/2024"
		}
	]
}
```

### Errors

- 400 Bad Request: Validation error on request body or empty update.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Data not found ("Permohonan Pengujian Laboratorium tidak ditemukan").
- 422 Unprocessable Content: Permohonan locked and cannot be modified.

---

## 5. Delete Permohonan

Endpoint: `DELETE /layanan/lab/permohonan/{id}`  
Description: Delete laboratory test application.  
Auth: Requires `lab_permohonan:delete` permission.

### Parameters

| Parameter | Type          | In   | Required | Description                |
| --------- | ------------- | ---- | -------- | -------------------------- |
| `id`      | string (uuid) | path | Yes      | ID Permohonan Laboratorium |

### Errors

- 400 Bad Request: Invalid UUID parameter format.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Data not found ("Permohonan Pengujian Laboratorium tidak ditemukan").
- 422 Unprocessable Content: Permohonan locked and cannot be deleted.
