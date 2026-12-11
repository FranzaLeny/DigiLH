# Keuangan SPJ

**Base URL**: `/keuangan/spj`

---

## 1. Laporan SPJ

**Endpoint**: `GET /keuangan/spj/laporan`  
**Description**: Get Laporan Surat Pertanggungjawaban (SPJ) grouped by BKU code. Endpoint ini difungsikan khusus untuk keperluan laporan realisasi anggaran.  
**Auth**: Requires authentication.

### Query Parameters

| Field    | Type      | Required | Description                         |
| :------- | :-------- | :------: | :---------------------------------- |
| `skpdId` | `uuid`    | **Yes**  | SKPD ID                             |
| `tahun`  | `integer` |    No    | Fiscal year (default: current year) |

### Errors

- `400 Bad Request`: Validation error on request input:
  - `query` → invalid or missing query parameters (`skpdId` is required)
- `401 Unauthorized`: Session expired or invalid token
- `404 Not Found`: Data Spj tidak ditemukan.
- `500 Internal Server Error`: Server-side failure

### Response

- `200 OK`: Success response
```json
{
	"items": {
		"namaSkpd": "Dinas Lingkungan Hidup",
		"kodeSkpd": "1.02.0.00.0.00.01.0000",
		"nipKepalaSkpd": "197001011990011001",
		"jabatanKepalaSkpd": "Kepala Dinas",
		"pangkatKepalaSkpd": "Pembina Utama Muda (IV/c)",
		"spj": {
			"bku.001": [
				{
					"level": 0,
					"kodeUrut": "bku.001-5-5.1-5.1.02",
					"isGroup": true,
					"anggaran": [1000000],
					"sisa": [500000],
					"realisasi": [500000],
					"lsGaji": [0],
					"lsLain": [0],
					"upGuTu": [500000],
					"realisasiTotal": [500000],
					"lsGajiTotal": [0],
					"lsLainTotal": [0],
					"upGuTuTotal": [500000],
					"kode": "5.1.02",
					"uraian": "Belanja Barang dan Jasa",
					"pagu": 1000000
				}
			]
		}
	}
}
```
