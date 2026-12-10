## 1. Laporan RAK

**Endpoint**: `GET /keuangan/rak/laporan`  
**Description**: Get Laporan Rencana Anggaran Kas (RAK). Endpoint ini difungsikan khusus untuk keperluan laporan tanpa fungsi mutasi data.  
**Auth**: Requires authentication.

### Errors

- `400 Bad Request`: Validation error on request input:
  - `query` → invalid or missing query parameters (semua parameter optional, namun `skpdId` wajib ada di query atau user session)
- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Jadwal aktif tidak ditemukan (jika tidak mengirimkan `jadwalId`)

### Response

```json
{
	"items": [
		{
			"subGiatId": "018e66e1-2292-710e-827d-944b93198031",
			"laporan": [
				{
					"kodeAkun": "5.1.02.01.01.0024",
					"namaAkun": "Belanja Alat Tulis Kantor",
					"isGroup": false,
					"rak": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					"spj": { "realisasi": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "nilaiRealisasi": 0 },
					"subGiatId": "018e66e1-2292-710e-827d-944b93198031",
					"jadwalId": "018e66e1-2292-710e-827d-944b93198031",
					"nilai": 0,
					"nilaiRak": 0,
					"id": "018e66e1-2292-710e-827d-944b93198031",
					"kodeGiat": "1.02.01.2.01",
					"kodeProgram": "1.02.01",
					"kodeSubGiat": "1.02.01.2.01.0001",
					"kodeSubSkpd": "1.02.0.00.0.00.01.0000",
					"namaSubGiat": "Penyediaan Komponen Instalasi Listrik/Penerangan Bangunan Kantor"
				}
			],
			"urusan": "1 URUSAN PEMERINTAHAN WAJIB YANG BERKAITAN DENGAN PELAYANAN DASAR",
			"bidangUrusan": "1.02 KESEHATAN",
			"skpd": "1.02.0.00.0.00.01.0000 DINAS KESEHATAN",
			"subSkpd": "1.02.0.00.0.00.01.0000 DINAS KESEHATAN",
			"program": "1.02.01 PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA",
			"kegiatan": "1.02.01.2.01 Perencanaan, Penganggaran, dan Evaluasi Kinerja Perangkat Daerah",
			"subKegiatan": "1.02.01.2.01.0001 Penyusunan Dokumen Perencanaan Perangkat Daerah",
			"nilaiAnggaran": 0
		}
	]
}
```
