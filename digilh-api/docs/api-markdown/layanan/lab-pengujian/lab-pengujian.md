# Pengujian & LHP Laboratorium API Documentation

Endpoint base URL: `/layanan/lab/pengujian`

---

## 1. List Pengujian

Endpoint: `GET /layanan/lab/pengujian`  
Description: Retrieve paginated list of laboratory test reports (LHP) with calculated Pollution Index ($P_{ij}$).  
Auth: Requires `lab_pengujian:list` permission.

### Query Parameters

| Parameter     | Type    | Required | Description                              |
| ------------- | ------- | -------- | ---------------------------------------- |
| `page`        | integer | No       | Page number (default: 1)                 |
| `limit`       | integer | No       | Items per page (default: 10, max: 1000)  |
| `search`      | string  | No       | Search keyword in nama lokasi/kesimpulan |
| `tahun`       | integer | No       | Filter by sampling year                  |
| `status`      | integer | No       | Status filter                            |
| `penomoranId` | string  | No       | Filter by UUID Buku Agenda Penomoran     |

### Errors

- 400 Bad Request: Validation error on request input (query).
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 500 Internal Server Error: Server-side failure.

### Response

#### 200 OK

```json
{
	"items": [
		{
			"id": "01955f1a-b306-7000-8000-000000000001",
			"penomoranId": "01955f1a-b300-7000-8000-000000000002",
			"nomorUrut": 1,
			"nomorTemplate": "660/{nomorUrut}/DLH-LAB/{tahun}",
			"tahun": 2026,
			"permohonanId": "01955f1a-b304-7000-8000-000000000001",
			"titikPantauId": "01955f1a-b303-7000-8000-000000000001",
			"kopSuratId": "01955f1a-b300-7000-8000-000000000001",
			"namaLokasi": "Hilir Sungai Lewoleba",
			"alamatLokasi": "Jembatan Lewoleba Hilir",
			"latitude": "-8.37500000",
			"longitude": "123.55000000",
			"tanggal": "2026-11-08",
			"tanggalSampling": "2026-11-07T08:30:00.000Z",
			"jenisContoh": "Air Permukaan",
			"kondisiContoh": "dikemas dalam Wadah Plastik",
			"metodeSampling": "Sesaat (Grab Sampel)",
			"persyaratanKesesuaian": "PP 22 Tahun 2021",
			"metodePengujian": "SNI, USEPA, Photometer",
			"tempatTtd": "Lewoleba",
			"suhuUdara": "29.50",
			"kondisiCuaca": "Cerah",
			"skorPij": "0.8520",
			"penandatangan1Id": "01955f1a-b305-7000-8000-000000000002",
			"penandatangan1Nama": "Budi Santoso",
			"penandatangan1Nip": "198001012005011001",
			"penandatangan1Jabatan": "Kepala Seksi Pengujian",
			"penandatangan1Pangkat": "Penata Tk. I / III/d",
			"penandatangan2Id": "01955f1a-b305-7000-8000-000000000003",
			"penandatangan2Nama": "Siti Aminah",
			"penandatangan2Nip": "197505051999032001",
			"penandatangan2Jabatan": "Kepala UPTD Laboratorium Lingkungan",
			"penandatangan2Pangkat": "Pembina / IV/a",
			"catatanLapangan": "Arus sungai tenang, air agak keruh",
			"kesimpulan": "Kualitas air memenuhi baku mutu",
			"status": 10,
			"createdAt": "2026-11-07T09:00:00.000Z",
			"updatedAt": "2026-11-07T09:00:00.000Z",
			"createdBy": "01955f1a-b307-7000-8000-000000000001",
			"updatedBy": "01955f1a-b307-7000-8000-000000000001"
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

## 2. Get Detail Pengujian

Endpoint: `GET /layanan/lab/pengujian/{id}`  
Description: Retrieve complete test report detail including formatted LHP number (`nomor`), registration date (`tanggal`), parameter measurements, baku mutu snapshot, calculated ratios ($C_i/L_{ij}$ and $(C_i/L_{ij})_{\text{baru}}$), and relations.  
Auth: Requires `lab_pengujian:get` permission.

### Errors

- 400 Bad Request: Validation error on request input (params).
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Laporan Pengujian Laboratorium tidak ditemukan.
- 500 Internal Server Error: Server-side failure.

### Response

#### 200 OK

```json
{
	"id": "01955f1a-b306-7000-8000-000000000001",
	"penomoranId": "01955f1a-b300-7000-8000-000000000002",
	"nomorUrut": 1,
	"nomorTemplate": "660/{nomorUrut}/DLH-LAB/{tahun}",
	"nomor": "660/1/DLH-LAB/2026",
	"tahun": 2026,
	"permohonanId": "01955f1a-b304-7000-8000-000000000001",
	"titikPantauId": "01955f1a-b303-7000-8000-000000000001",
	"kopSuratId": "01955f1a-b300-7000-8000-000000000001",
	"namaLokasi": "Hilir Sungai Lewoleba",
	"alamatLokasi": "Jembatan Lewoleba Hilir",
	"latitude": "-8.37500000",
	"longitude": "123.55000000",
	"tanggal": "2026-11-08",
	"tanggalSampling": "2026-11-07T08:30:00.000Z",
	"jenisContoh": "Air Permukaan",
	"kondisiContoh": "dikemas dalam Wadah Plastik",
	"metodeSampling": "Sesaat (Grab Sampel)",
	"persyaratanKesesuaian": "PP 22 Tahun 2021",
	"metodePengujian": "SNI, USEPA, Photometer",
	"tempatTtd": "Lewoleba",
	"parameterPengujian": "1 Parameter",
	"suhuUdara": "29.50",
	"kondisiCuaca": "Cerah",
	"skorPij": "0.8520",
	"penandatangan1Id": "01955f1a-b305-7000-8000-000000000002",
	"penandatangan1Nama": "Budi Santoso",
	"penandatangan1Nip": "198001012005011001",
	"penandatangan1Jabatan": "Kepala Seksi Pengujian",
	"penandatangan1Pangkat": "Penata Tk. I / III/d",
	"penandatangan2Id": "01955f1a-b305-7000-8000-000000000003",
	"penandatangan2Nama": "Siti Aminah",
	"penandatangan2Nip": "197505051999032001",
	"penandatangan2Jabatan": "Kepala UPTD Laboratorium Lingkungan",
	"penandatangan2Pangkat": "Pembina / IV/a",
	"catatanLapangan": "Arus sungai tenang, air agak keruh",
	"kesimpulan": "Kualitas air memenuhi baku mutu",
	"status": 20,
	"createdAt": "2026-11-07T09:00:00.000Z",
	"updatedAt": "2026-11-07T09:00:00.000Z",
	"createdBy": "01955f1a-b307-7000-8000-000000000001",
	"updatedBy": "01955f1a-b307-7000-8000-000000000001",
	"detail": [
		{
			"id": "01955f1a-b309-7000-8000-000000000001",
			"pengujianId": "01955f1a-b306-7000-8000-000000000001",
			"parameterId": "01955f1a-b301-7000-8000-000000000001",
			"metodeId": "01955f1a-b302-7000-8000-000000000001",
			"petugasPengujiId": "01955f1a-b305-7000-8000-000000000001",
			"petugasPengujiNama": "Ahmad Subarjo",
			"petugasPengujiNip": "198501012010011002",
			"petugasPengujiJabatan": "Pranata Laboratorium",
			"petugasPengujiPangkat": "Penata Muda / III/a",
			"bakuMutuId": "01955f1a-b308-7000-8000-000000000001",
			"namaParameter": "BOD",
			"kelompokParameter": "AIR-FISIKA",
			"satuan": "mg/L",
			"metode": "SNI 6989.72:2009",
			"hasil": "2.5",
			"bakuMutu": "3",
			"jenisRumus": "linear",
			"rasioCiLij": "0.833333",
			"rasioCiLijBaru": "0.833333",
			"keterangan": "Pengujian 5 hari inkubasi",
			"status": 1,
			"createdAt": "2026-11-07T09:00:00.000Z",
			"updatedAt": "2026-11-07T09:00:00.000Z",
			"createdBy": "01955f1a-b307-7000-8000-000000000001",
			"updatedBy": "01955f1a-b307-7000-8000-000000000001"
		}
	],
	"titikPantau": {
		"id": "01955f1a-b303-7000-8000-000000000001",
		"nama": "Sungai Lewoleba",
		"kode": "TP-01",
		"wadahAirId": "01955f1a-b300-7000-8000-000000000003"
	},
	"permohonan": {
		"id": "01955f1a-b304-7000-8000-000000000001",
		"namaPelanggan": "PT Lestari Alam",
		"nomorRegister": "REG-2026-001"
	},
	"penomoran": {
		"id": "01955f1a-b300-7000-8000-000000000002",
		"nama": "Nomor Laporan Hasil Uji",
		"format": "660/{nomorUrut}/DLH-LAB/{tahun}"
	}
}
```

---

## 3. Create Pengujian

Endpoint: `POST /layanan/lab/pengujian`  
Description: Input field sampling and laboratory test measurements. Automatically evaluates parameter ratios and calculates Pollution Index ($P_{ij}$) in accordance with Kepmen LH No. 115/2003. Creates report in draft state with `nomorUrut: null`.  
Auth: Requires `lab_pengujian:create` permission.

### Request Body

```json
{
	"penomoranId": "01955f1a-b300-7000-8000-000000000002",
	"nomorTemplate": "660/{nomorUrut}/DLH-LAB/{tahun}",
	"permohonanId": "01955f1a-b304-7000-8000-000000000001",
	"titikPantauId": "01955f1a-b303-7000-8000-000000000001",
	"kopSuratId": "01955f1a-b300-7000-8000-000000000001",
	"namaLokasi": "Hilir Sungai Lewoleba",
	"alamatLokasi": "Jembatan Lewoleba Hilir",
	"latitude": "-8.37500000",
	"longitude": "123.55000000",
	"tanggal": "2026-11-08",
	"tanggalSampling": "2026-11-07T08:30:00.000Z",
	"jenisContoh": "Air Permukaan",
	"kondisiContoh": "dikemas dalam Wadah Plastik",
	"metodeSampling": "Sesaat (Grab Sampel)",
	"persyaratanKesesuaian": "PP 22 Tahun 2021",
	"metodePengujian": "SNI, USEPA, Photometer",
	"tempatTtd": "Lewoleba",
	"suhuUdara": "29.50",
	"kondisiCuaca": "Cerah",
	"penandatangan1Id": "01955f1a-b305-7000-8000-000000000002",
	"penandatangan1Nama": "Budi Santoso",
	"penandatangan1Nip": "198001012005011001",
	"penandatangan1Jabatan": "Kepala Seksi Pengujian",
	"penandatangan1Pangkat": "Penata Tk. I / III/d",
	"penandatangan2Id": "01955f1a-b305-7000-8000-000000000003",
	"penandatangan2Nama": "Siti Aminah",
	"penandatangan2Nip": "197505051999032001",
	"penandatangan2Jabatan": "Kepala UPTD Laboratorium Lingkungan",
	"penandatangan2Pangkat": "Pembina / IV/a",
	"catatanLapangan": "Arus sungai tenang, air agak keruh",
	"kesimpulan": "Kualitas air memenuhi baku mutu",
	"detail": [
		{
			"parameterId": "01955f1a-b301-7000-8000-000000000001",
			"metodeId": "01955f1a-b302-7000-8000-000000000001",
			"petugasPengujiId": "01955f1a-b305-7000-8000-000000000001",
			"petugasPengujiNama": "Ahmad Subarjo",
			"petugasPengujiNip": "198501012010011002",
			"petugasPengujiJabatan": "Pranata Laboratorium",
			"petugasPengujiPangkat": "Penata Muda / III/a",
			"bakuMutuId": "01955f1a-b308-7000-8000-000000000001",
			"namaParameter": "BOD",
			"kelompokParameter": "AIR-FISIKA",
			"satuan": "mg/L",
			"metode": "SNI 6989.72:2009",
			"hasil": "2.5",
			"bakuMutu": "3",
			"jenisRumus": "linear",
			"keterangan": "Pengujian 5 hari inkubasi"
		}
	]
}
```

### Errors

- 400 Bad Request: Validation error on request body.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 500 Internal Server Error: Server-side failure.

### Response

#### 201 Created

```json
{
	"id": "01955f1a-b306-7000-8000-000000000001",
	"penomoranId": "01955f1a-b300-7000-8000-000000000002",
	"nomorUrut": null,
	"nomorTemplate": "660/{nomorUrut}/DLH-LAB/{tahun}",
	"tahun": 2026,
	"permohonanId": "01955f1a-b304-7000-8000-000000000001",
	"titikPantauId": "01955f1a-b303-7000-8000-000000000001",
	"kopSuratId": "01955f1a-b300-7000-8000-000000000001",
	"namaLokasi": "Hilir Sungai Lewoleba",
	"alamatLokasi": "Jembatan Lewoleba Hilir",
	"latitude": "-8.37500000",
	"longitude": "123.55000000",
	"tanggal": "2026-11-08",
	"tanggalSampling": "2026-11-07T08:30:00.000Z",
	"jenisContoh": "Air Permukaan",
	"kondisiContoh": "dikemas dalam Wadah Plastik",
	"metodeSampling": "Sesaat (Grab Sampel)",
	"persyaratanKesesuaian": "PP 22 Tahun 2021",
	"metodePengujian": "SNI, USEPA, Photometer",
	"tempatTtd": "Lewoleba",
	"suhuUdara": "29.50",
	"kondisiCuaca": "Cerah",
	"skorPij": "0.8520",
	"penandatangan1Id": "01955f1a-b305-7000-8000-000000000002",
	"penandatangan1Nama": "Budi Santoso",
	"penandatangan1Nip": "198001012005011001",
	"penandatangan1Jabatan": "Kepala Seksi Pengujian",
	"penandatangan1Pangkat": "Penata Tk. I / III/d",
	"penandatangan2Id": "01955f1a-b305-7000-8000-000000000003",
	"penandatangan2Nama": "Siti Aminah",
	"penandatangan2Nip": "197505051999032001",
	"penandatangan2Jabatan": "Kepala UPTD Laboratorium Lingkungan",
	"penandatangan2Pangkat": "Pembina / IV/a",
	"catatanLapangan": "Arus sungai tenang, air agak keruh",
	"kesimpulan": "Kualitas air memenuhi baku mutu",
	"status": 10,
	"createdAt": "2026-11-07T09:00:00.000Z",
	"updatedAt": "2026-11-07T09:00:00.000Z",
	"createdBy": "01955f1a-b307-7000-8000-000000000001",
	"updatedBy": "01955f1a-b307-7000-8000-000000000001"
}
```

---

## 4. Update Pengujian (Draft)

Endpoint: `PATCH /layanan/lab/pengujian/{id}`  
Description: Update test report in draft stage. Automatically recalculates $P_{ij}$ if measurements are updated. Cannot be modified once registered/finalized.  
Auth: Requires `lab_pengujian:update` permission.

### Request Body

```json
{ "tanggal": "2026-11-09", "suhuUdara": "30.00", "kondisiCuaca": "Mendung" }
```

### Errors

- 400 Bad Request: Validation error on request body or params.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Laporan Pengujian Laboratorium tidak ditemukan.
- 500 Internal Server Error: Server-side failure.

### Response

#### 200 OK

```json
{
	"id": "01955f1a-b306-7000-8000-000000000001",
	"penomoranId": "01955f1a-b300-7000-8000-000000000002",
	"nomorUrut": null,
	"nomorTemplate": "660/{nomorUrut}/DLH-LAB/{tahun}",
	"tahun": 2026,
	"permohonanId": "01955f1a-b304-7000-8000-000000000001",
	"titikPantauId": "01955f1a-b303-7000-8000-000000000001",
	"kopSuratId": "01955f1a-b300-7000-8000-000000000001",
	"namaLokasi": "Hilir Sungai Lewoleba",
	"alamatLokasi": "Jembatan Lewoleba Hilir",
	"latitude": "-8.37500000",
	"longitude": "123.55000000",
	"tanggal": "2026-11-09",
	"tanggalSampling": "2026-11-07T08:30:00.000Z",
	"suhuUdara": "30.00",
	"kondisiCuaca": "Mendung",
	"skorPij": "0.8520",
	"penandatangan1Id": "01955f1a-b305-7000-8000-000000000002",
	"penandatangan1Nama": "Budi Santoso",
	"penandatangan1Nip": "198001012005011001",
	"penandatangan1Jabatan": "Kepala Seksi Pengujian",
	"penandatangan1Pangkat": "Penata Tk. I / III/d",
	"penandatangan2Id": "01955f1a-b305-7000-8000-000000000003",
	"penandatangan2Nama": "Siti Aminah",
	"penandatangan2Nip": "197505051999032001",
	"penandatangan2Jabatan": "Kepala UPTD Laboratorium Lingkungan",
	"penandatangan2Pangkat": "Pembina / IV/a",
	"catatanLapangan": "Arus sungai tenang, air agak keruh",
	"kesimpulan": "Kualitas air memenuhi baku mutu",
	"status": 10,
	"createdAt": "2026-11-07T09:00:00.000Z",
	"updatedAt": "2026-11-07T09:15:00.000Z",
	"createdBy": "01955f1a-b307-7000-8000-000000000001",
	"updatedBy": "01955f1a-b307-7000-8000-000000000001"
}
```

---

## 5. Delete Pengujian

Endpoint: `DELETE /layanan/lab/pengujian/{id}`  
Description: Delete draft test report. Finalized or registered reports cannot be deleted directly without revoking registration number first.  
Auth: Requires `lab_pengujian:delete` permission.

### Errors

- 400 Bad Request: Validation error on params.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Laporan Pengujian Laboratorium tidak ditemukan.
- 422 Unprocessable Content: Laporan yang telah diregister tidak dapat dihapus.
- 500 Internal Server Error: Server-side failure.

### Response

#### 200 OK

```json
{ "deleted": true }
```

---

## 6. Register Number Pengujian

Endpoint: `POST /layanan/lab/pengujian/{id}/register-number`  
Description: Increment penomoran sequence, validate that `tanggal` is not prior to latest registration date, assign official report number, and transition status to REGISTERED (20).  
Auth: Requires `lab_pengujian:update` permission.

### Errors

- 400 Bad Request: Validation error on params.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Laporan Pengujian Laboratorium atau Penomoran tidak ditemukan.
- 422 Unprocessable Content: Nomor laporan sudah terdaftar sebelumnya atau tanggal laporan lebih kecil dari tanggal registrasi terakhir.
- 500 Internal Server Error: Server-side failure.

### Response

#### 200 OK

```json
{
	"id": "01955f1a-b306-7000-8000-000000000001",
	"penomoranId": "01955f1a-b300-7000-8000-000000000002",
	"nomorUrut": 1,
	"nomorTemplate": "660/{nomorUrut}/DLH-LAB/{tahun}",
	"nomor": "660/1/DLH-LAB/2026",
	"tahun": 2026,
	"permohonanId": "01955f1a-b304-7000-8000-000000000001",
	"titikPantauId": "01955f1a-b303-7000-8000-000000000001",
	"kopSuratId": "01955f1a-b300-7000-8000-000000000001",
	"namaLokasi": "Hilir Sungai Lewoleba",
	"alamatLokasi": "Jembatan Lewoleba Hilir",
	"latitude": "-8.37500000",
	"longitude": "123.55000000",
	"tanggal": "2026-11-08",
	"tanggalSampling": "2026-11-07T08:30:00.000Z",
	"jenisContoh": "Air Permukaan",
	"kondisiContoh": "dikemas dalam Wadah Plastik",
	"metodeSampling": "Sesaat (Grab Sampel)",
	"persyaratanKesesuaian": "PP 22 Tahun 2021",
	"metodePengujian": "SNI, USEPA, Photometer",
	"tempatTtd": "Lewoleba",
	"parameterPengujian": "0 Parameter",
	"suhuUdara": "29.50",
	"kondisiCuaca": "Cerah",
	"skorPij": "0.8520",
	"penandatangan1Id": "01955f1a-b305-7000-8000-000000000002",
	"penandatangan1Nama": "Budi Santoso",
	"penandatangan1Nip": "198001012005011001",
	"penandatangan1Jabatan": "Kepala Seksi Pengujian",
	"penandatangan1Pangkat": "Penata Tk. I / III/d",
	"penandatangan2Id": "01955f1a-b305-7000-8000-000000000003",
	"penandatangan2Nama": "Siti Aminah",
	"penandatangan2Nip": "197505051999032001",
	"penandatangan2Jabatan": "Kepala UPTD Laboratorium Lingkungan",
	"penandatangan2Pangkat": "Pembina / IV/a",
	"catatanLapangan": "Arus sungai tenang, air agak keruh",
	"kesimpulan": "Kualitas air memenuhi baku mutu",
	"status": 20,
	"createdAt": "2026-11-07T09:00:00.000Z",
	"updatedAt": "2026-11-07T09:20:00.000Z",
	"createdBy": "01955f1a-b307-7000-8000-000000000001",
	"updatedBy": "01955f1a-b307-7000-8000-000000000001",
	"detail": [],
	"titikPantau": {
		"id": "01955f1a-b303-7000-8000-000000000001",
		"nama": "Sungai Lewoleba",
		"kode": "TP-01",
		"wadahAirId": "01955f1a-b300-7000-8000-000000000003"
	},
	"permohonan": {
		"id": "01955f1a-b304-7000-8000-000000000001",
		"namaPelanggan": "PT Lestari Alam",
		"nomorRegister": "REG-2026-001"
	},
	"penomoran": {
		"id": "01955f1a-b300-7000-8000-000000000002",
		"nama": "Nomor Laporan Hasil Uji",
		"format": "660/{nomorUrut}/DLH-LAB/{tahun}"
	}
}
```

---

## 7. Revoke Number Pengujian

Endpoint: `DELETE /layanan/lab/pengujian/{id}/register-number`  
Description: Revoke and decrement assigned report number if it is the latest number, reset `nomorUrut` to `null`, and revert status to DRAFT (10).  
Auth: Requires `lab_pengujian:update` permission.

### Errors

- 400 Bad Request: Validation error on params.
- 401 Unauthorized: Session expired or invalid token.
- 403 Forbidden: User lacks permission.
- 404 Not Found: Laporan Pengujian Laboratorium tidak ditemukan.
- 422 Unprocessable Content: Laporan belum memiliki nomor registrasi atau bukan nomor urut terakhir.
- 500 Internal Server Error: Server-side failure.

### Response

#### 200 OK

```json
{
	"id": "01955f1a-b306-7000-8000-000000000001",
	"penomoranId": "01955f1a-b300-7000-8000-000000000002",
	"nomorUrut": null,
	"nomorTemplate": "660/{nomorUrut}/DLH-LAB/{tahun}",
	"nomor": null,
	"tahun": 2026,
	"permohonanId": "01955f1a-b304-7000-8000-000000000001",
	"titikPantauId": "01955f1a-b303-7000-8000-000000000001",
	"kopSuratId": "01955f1a-b300-7000-8000-000000000001",
	"namaLokasi": "Hilir Sungai Lewoleba",
	"alamatLokasi": "Jembatan Lewoleba Hilir",
	"latitude": "-8.37500000",
	"longitude": "123.55000000",
	"tanggal": "2026-11-08",
	"tanggalSampling": "2026-11-07T08:30:00.000Z",
	"jenisContoh": "Air Permukaan",
	"kondisiContoh": "dikemas dalam Wadah Plastik",
	"metodeSampling": "Sesaat (Grab Sampel)",
	"persyaratanKesesuaian": "PP 22 Tahun 2021",
	"metodePengujian": "SNI, USEPA, Photometer",
	"tempatTtd": "Lewoleba",
	"parameterPengujian": "0 Parameter",
	"suhuUdara": "29.50",
	"kondisiCuaca": "Cerah",
	"skorPij": "0.8520",
	"penandatangan1Id": "01955f1a-b305-7000-8000-000000000002",
	"penandatangan1Nama": "Budi Santoso",
	"penandatangan1Nip": "198001012005011001",
	"penandatangan1Jabatan": "Kepala Seksi Pengujian",
	"penandatangan1Pangkat": "Penata Tk. I / III/d",
	"penandatangan2Id": "01955f1a-b305-7000-8000-000000000003",
	"penandatangan2Nama": "Siti Aminah",
	"penandatangan2Nip": "197505051999032001",
	"penandatangan2Jabatan": "Kepala UPTD Laboratorium Lingkungan",
	"penandatangan2Pangkat": "Pembina / IV/a",
	"catatanLapangan": "Arus sungai tenang, air agak keruh",
	"kesimpulan": "Kualitas air memenuhi baku mutu",
	"status": 10,
	"createdAt": "2026-11-07T09:00:00.000Z",
	"updatedAt": "2026-11-07T09:25:00.000Z",
	"createdBy": "01955f1a-b307-7000-8000-000000000001",
	"updatedBy": "01955f1a-b307-7000-8000-000000000001",
	"detail": [],
	"titikPantau": {
		"id": "01955f1a-b303-7000-8000-000000000001",
		"nama": "Sungai Lewoleba",
		"kode": "TP-01",
		"wadahAirId": "01955f1a-b300-7000-8000-000000000003"
	},
	"permohonan": {
		"id": "01955f1a-b304-7000-8000-000000000001",
		"namaPelanggan": "PT Lestari Alam",
		"nomorRegister": "REG-2026-001"
	},
	"penomoran": {
		"id": "01955f1a-b300-7000-8000-000000000002",
		"nama": "Nomor Laporan Hasil Uji",
		"format": "660/{nomorUrut}/DLH-LAB/{tahun}"
	}
}
```
