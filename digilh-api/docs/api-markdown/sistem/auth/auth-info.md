# Sistem Auth Info

**Base URL**: `/auth`

## 1. Get Current User Pegawai

**Endpoint**: `GET /auth/me/pegawai`  
**Description**: Get Pegawai data linked to the currently authenticated user. The system matches the session's `username` with the Pegawai `nip` field to retrieve the corresponding record. Only active Pegawai (`status = 1`) are returned.  
**Auth**: Requires active session (authenticated).

### Errors

- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: No Pegawai record found for the current user's NIP

### Response

- Success response (200 OK)
```json
{
	"id": "uuid",
	"instansi": "string",
	"jenisPegawai": "PNS",
	"jenisKelamin": "L",
	"nama": "string",
	"namaTanpaGelar": "string",
	"nip": "string",
	"gelarBelakang": "string",
	"gelarDepan": "string",
	"nik": "string",
	"alamat": "string",
	"jabatan": "string",
	"kodePangkatGolongan": "IV/e",
	"eselon": 2,
	"isAsn": 1,
	"tempatLahir": "string",
	"tanggalLahir": "1990-01-01",
	"tanggalAsn": "YYYY-MM-DD",
	"skpdId": "uuid",
	"unitId": "uuid",
	"namaSkpd": "string",
	"namaUnit": "string",
	"status": 1,
	"isTtd": 0,
	"createdAt": "2026-04-07T10:00:00.000Z",
	"updatedAt": "2026-04-07T10:00:00.000Z",
	"createdBy": "uuid",
	"updatedBy": "uuid",
	"createdByUser": { "name": "Admin", "username": "198505202010011001" },
	"updatedByUser": { "name": "Admin", "username": "198505202010011001" },
	"pangkatGolongan": { "kode": "IV/e", "golongan": "IV", "pangkat": "Pembina", "ruang": "e" },
	"skpd": { "nama": "Dinas Lingkungan Hidup", "kode": "1.02.0", "unitId": null },
	"unit": { "nama": "Unit" }
}
```

- Error response (404 Not Found)
```json
{ "error": "DATA_NOT_FOUND", "message": "Data umum-pegawai tidak ditemukan." }
```
