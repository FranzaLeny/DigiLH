# Parameter Laboratorium API Documentation

Endpoint base URL: `/layanan/lab/parameter`

---

## 1. List Parameter

Endpoint: `GET /layanan/lab/parameter`  
Description: Retrieve paginated list of laboratory test parameters.  
Auth: Requires `lab_parameter:list` permission (optional for public read of active items).

### Query Parameters

| Parameter  | Type    | Required | Description                                                            |
| ---------- | ------- | -------- | ---------------------------------------------------------------------- |
| `page`     | integer | No       | Page number (default: 1)                                               |
| `limit`    | integer | No       | Items per page (default: 10, max: 1000)                                |
| `search`   | string  | No       | Search keyword in nama parameter                                       |
| `kelompok` | string  | No       | Filter by group (fisika, kimia_anorganik, kimia_organik, mikrobiologi) |
| `status`   | integer | No       | Status filter                                                          |

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "01955f1a-b301-7000-8000-000000000001",
			"namaParameter": "Biochemical Oxygen Demand",
			"kelompok": "kimia_organik",
			"satuan": "mg/L",
			"urutan": 1,
			"status": 10,
			"createdAt": "2026-11-07T00:00:00.000Z",
			"updatedAt": "2026-11-07T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null,
			"metode": [],
			"bakuMutu": []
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

## 2. Get Detail Parameter

Endpoint: `GET /layanan/lab/parameter/{id}`  
Description: Retrieve single laboratory parameter detail with registered methods and baku mutu standards.  
Auth: Requires `lab_parameter:get` permission (optional for active items).

### Errors

- 400 Bad Request: Validation error on request params.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Parameter Laboratorium tidak ditemukan.

### Response

#### 200 OK

```json
{
	"id": "01955f1a-b301-7000-8000-000000000001",
	"namaParameter": "Biochemical Oxygen Demand",
	"kelompok": "kimia_organik",
	"satuan": "mg/L",
	"urutan": 1,
	"status": 10,
	"createdAt": "2026-11-07T00:00:00.000Z",
	"updatedAt": "2026-11-07T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null,
	"metode": [
		{
			"id": "01955f1a-b302-7000-8000-000000000001",
			"parameterId": "01955f1a-b301-7000-8000-000000000001",
			"namaMetode": "SNI 6989.72:2009",
			"biaya": "75000.00",
			"dasarHukumBiaya": "Perda No. 1 Tahun 2024",
			"instruksiKerjaDokumenId": null,
			"keterangan": null,
			"status": 10,
			"createdAt": "2026-11-07T00:00:00.000Z",
			"updatedAt": "2026-11-07T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null
		}
	],
	"bakuMutu": [
		{
			"id": "01955f1a-b303-7000-8000-000000000001",
			"parameterId": "01955f1a-b301-7000-8000-000000000001",
			"nomorRegulasi": "PP 22/2021 Kelas II",
			"bakuMutu": "3",
			"jenisRumus": "linear",
			"keterangan": null,
			"status": 10,
			"createdAt": "2026-11-07T00:00:00.000Z",
			"updatedAt": "2026-11-07T00:00:00.000Z",
			"createdBy": null,
			"updatedBy": null
		}
	]
}
```

---

## 3. Create Parameter

Endpoint: `POST /layanan/lab/parameter`  
Description: Create a new laboratory test parameter with optional initial metode and baku mutu inside a single transaction.  
Auth: Requires `lab_parameter:create` permission.

### Request Body

```json
{
	"namaParameter": "Chemical Oxygen Demand",
	"kelompok": "kimia_organik",
	"satuan": "mg/L",
	"urutan": 2,
	"metode": {
		"namaMetode": "SNI 6989.2:2019",
		"biaya": "95000.00",
		"dasarHukumBiaya": "Perda No. 1 Tahun 2024",
		"instruksiKerjaDokumenId": null,
		"keterangan": null
	},
	"bakuMutu": {
		"nomorRegulasi": "PP 22/2021 Kelas II",
		"bakuMutu": "25",
		"jenisRumus": "linear",
		"keterangan": null
	}
}
```

### Errors

- 400 Bad Request: Validation error on request body.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.

### Response

#### 201 Created

Returns the created `LabParameterDetail` object including `metode` and `bakuMutu` arrays.

---

## 4. Update Parameter

Endpoint: `PATCH /layanan/lab/parameter/{id}`  
Description: Update parameter details.  
Auth: Requires `lab_parameter:update` permission.

---

## 5. Delete Parameter

Endpoint: `DELETE /layanan/lab/parameter/{id}`  
Description: Delete parameter.  
Auth: Requires `lab_parameter:delete` permission.

### Response

#### 200 OK

```json
{ "deleted": true }
```

---

## 6. Create Metode Parameter

Endpoint: `POST /layanan/lab/parameter/{id}/metode`  
Description: Add analysis method and tariff for parameter.  
Auth: Requires `lab_parameter:create` permission.

---

## 7. Update Metode Parameter

Endpoint: `PATCH /layanan/lab/parameter/{id}/metode/{metodeId}`  
Description: Update analysis method and tariff.  
Auth: Requires `lab_parameter:update` permission.

---

## 8. Delete Metode Parameter

Endpoint: `DELETE /layanan/lab/parameter/{id}/metode/{metodeId}`  
Description: Delete analysis method.  
Auth: Requires `lab_parameter:delete` permission.

---

## 9. Create Baku Mutu Parameter

Endpoint: `POST /layanan/lab/parameter/{id}/baku-mutu`  
Description: Add baku mutu standard for parameter.  
Auth: Requires `lab_parameter:create` permission.

### Request Body

```json
{
	"nomorRegulasi": "PP 22/2021 Kelas II",
	"bakuMutu": "6 - 9",
	"jenisRumus": "range",
	"keterangan": "pH netral"
}
```

### Errors

- 400 Bad Request: Validation error on request input (params or body).
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Parameter Laboratorium tidak ditemukan.

### Response

#### 201 Created

```json
{
	"id": "01955f1a-b303-7000-8000-000000000002",
	"parameterId": "01955f1a-b301-7000-8000-000000000001",
	"nomorRegulasi": "PP 22/2021 Kelas II",
	"bakuMutu": "6 - 9",
	"jenisRumus": "range",
	"keterangan": "pH netral",
	"status": 10,
	"createdAt": "2026-11-07T00:00:00.000Z",
	"updatedAt": "2026-11-07T00:00:00.000Z",
	"createdBy": null,
	"updatedBy": null
}
```

---

## 10. Update Baku Mutu Parameter

Endpoint: `PATCH /layanan/lab/parameter/{id}/baku-mutu/{bakuMutuId}`  
Description: Update baku mutu standard for parameter.  
Auth: Requires `lab_parameter:update` permission.

### Errors

- 400 Bad Request: Validation error or relation mismatch (`Baku mutu tidak terkait dengan parameter ini.`).
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Baku Mutu Lingkungan tidak ditemukan.

---

## 11. Delete Baku Mutu Parameter

Endpoint: `DELETE /layanan/lab/parameter/{id}/baku-mutu/{bakuMutuId}`  
Description: Delete baku mutu standard for parameter.  
Auth: Requires `lab_parameter:delete` permission.

### Errors

- 400 Bad Request: Validation error or relation mismatch (`Baku mutu tidak terkait dengan parameter ini.`).
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Baku Mutu Lingkungan tidak ditemukan.
- 422 Unprocessable Entity: Data terkunci (`BAKU_MUTU_LOCKED`).

### Response

#### 200 OK

```json
{ "deleted": true }
```
