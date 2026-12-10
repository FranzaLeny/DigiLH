# Perencanaan Rka Laporan

**Base URL**: `/perencanaan/rka/laporan`

---

## 1. Laporan Belanja Sub Kegiatan (Rinci BL)

**Endpoint**: `GET /perencanaan/rka/laporan/sub-giat`  
**Description**: Mendapatkan data agregasi hierarkis rincian belanja sub-kegiatan (Rinci BL) untuk kebutuhan cetak laporan RKA. Mendukung cetak satuan (1 sub-kegiatan) maupun cetak massal (bulk) satu SKPD.  
**Auth**: Requires `prnc_rka_sub_giat: get` permission.

### Query Parameters

| Field           | Type   | Required | Description                                                                            |
| :-------------- | :----- | :------: | :------------------------------------------------------------------------------------- |
| `rkaSubGiatId`  | `uuid` |    No    | UUID RKA Sub Kegiatan (Untuk cetak satuan)                                             |
| `rkaSkpdId`     | `uuid` |    No    | UUID RKA SKPD (Untuk cetak bulk seluruh sub-kegiatan di SKPD tersebut)                 |
| `skpdId`        | `uuid` |    No    | UUID SKPD (Wajib dikirim bersama jadwalId untuk cetak bulk)                            |
| `jadwalId`      | `uuid` |    No    | UUID Jadwal (Wajib dikirim bersama skpdId untuk cetak bulk)                            |
| `jadwalMurniId` | `uuid` |    No    | UUID Jadwal Murni pembanding (Opsional, untuk menghitung selisih perubahan/pergeseran) |

> [!IMPORTANT]
> Salah satu dari 3 opsi parameter berikut **wajib** dikirim:
> 1. `rkaSubGiatId` saja
> 2. `rkaSkpdId` saja
> 3. Kombinasi `skpdId` dan `jadwalId`

### Errors

- `400 Bad Request`: Validation error pada input parameter query.
- `401 Unauthorized`: Session kedaluwarsa atau token tidak valid.
- `403 Forbidden`: Pengguna tidak memiliki izin akses.
- `500 Internal Server Error`: Kegagalan server atau data sub-kegiatan tidak ditemukan.

### Response

- `200 OK`: Sukses mengembalikan array data laporan (tanpa wrapper object).
```json
[
	{
		"rincian": [
			{
				"noUrut": 1,
				"uraian": "BELANJA DAERAH",
				"group": 1,
				"totalHarga": 1500000,
				"totalHargaMurni": 1000000,
				"selisih": 500000,
				"isDeleted": false,
				"kode": "5"
			},
			{
				"noUrut": 2,
				"uraian": "BELANJA OPERASI",
				"group": 2,
				"totalHarga": 1500000,
				"totalHargaMurni": 1000000,
				"selisih": 500000,
				"isDeleted": false,
				"kode": "5.1"
			},
			{
				"noUrut": 3,
				"uraian": "Kelompok A",
				"group": 7,
				"totalHarga": 1500000,
				"totalHargaMurni": 1000000,
				"selisih": 500000,
				"isDeleted": false,
				"namaDana": "Pendapatan Asli Daerah (PAD)"
			},
			{
				"noUrut": 4,
				"uraian": "Keterangan X",
				"group": 8,
				"totalHarga": 1500000,
				"totalHargaMurni": 1000000,
				"selisih": 500000,
				"isDeleted": false
			},
			{
				"noUrut": 5,
				"uraian": "Kertas HVS A4 80gr",
				"group": 9,
				"totalHarga": 1500000,
				"totalHargaMurni": 1000000,
				"selisih": 500000,
				"isDeleted": false,
				"spek": "Sidu 80 gr",
				"koefisien": "15 Rim",
				"koefisienMurni": "10 Rim",
				"hargaSatuan": 100000,
				"hargaSatuanMurni": 100000,
				"pajak": 0,
				"pajakMurni": 0,
				"satuan": ["Rim"],
				"satuanMurni": ["Rim"],
				"volume": [15],
				"volumeMurni": [10]
			},
			{
				"noUrut": 6,
				"uraian": "JUMLAH SUB KEGIATAN",
				"group": 10,
				"totalHarga": 1500000,
				"totalHargaMurni": 1000000,
				"selisih": 500000,
				"isDeleted": false
			}
		],
		"subKegiatan": {
			"id": "uuid",
			"kodeUrusan": "X",
			"namaUrusan": "Urusan Laporan",
			"kodeBidangUrusan": "X.XX",
			"namaBidangUrusan": "Bidang Urusan Laporan",
			"kodeSkpd": "X.XX",
			"namaSkpd": "SKPD Laporan",
			"kodeSubSkpd": "X.XX.XX",
			"namaSubSkpd": "Sub SKPD Laporan",
			"kodeProgram": "X.XX.XX.X.XX",
			"namaProgram": "Program Laporan",
			"kodeGiat": "X.XX.XX.X.XX.XXXX",
			"namaGiat": "Kegiatan Laporan",
			"kodeSubGiat": "X.XX.XX.X.XX.XXXX.XXXX",
			"namaSubGiat": "Sub Kegiatan Laporan",
			"waktuAwal": 1,
			"waktuAkhir": 12,
			"paguNLalu": 0,
			"paguIndikatif": 1500000,
			"paguNDepan": 0,
			"paguMurni": 1000000,
			"pagu": 1500000,
			"tahun": 2026,
			"sipdSubBlId": 201,
			"sipdSkpdId": 1,
			"danaBlSubGiat": [],
			"lokasiBlSubGiat": [],
			"outputBlSubGiat": [],
			"outputBlSubGiatMurni": [],
			"tagBlSubGiat": [],
			"tagBlSubGiatMurni": [],
			"capaianBlGiat": [],
			"capaianBlGiatMurni": [],
			"hasilBlGiat": [],
			"hasilBlGiatMurni": [],
			"outputBlGiat": [],
			"outputBlGiatMurni": [],
			"sasaran": "Sasaran Laporan",
			"sasaranMurni": "Sasaran Laporan Murni",
			"jadwalAnggaranId": "uuid",
			"jadwalAnggaranMurniId": "uuid"
		},
		"jadwal": {
			"id": "uuid",
			"isLocked": 0,
			"tahun": 2026,
			"isActive": 1,
			"isPerubahan": 0,
			"namaJadwalMurni": "Murni",
			"waktuSelesai": "ISO8601",
			"namaSubTahap": "Penyusunan RKA",
			"jadwalMurni": null
		},
		"skpd": {
			"unit": {
				"idSkpd": 1,
				"idUnit": 1,
				"namaSkpd": "SKPD Laporan",
				"kodeSkpd": "X.XX",
				"kodeUnit": "X.XX",
				"isSkpd": 1,
				"isProp": 0,
				"tahun": 2026,
				"namaJabatanKepala": null,
				"nipKepala": null,
				"pangkatKepala": null,
				"namaKepala": null
			},
			"subSkpd": {
				"idSkpd": 1,
				"idUnit": 1,
				"namaSkpd": "Sub SKPD Laporan",
				"kodeSkpd": "X.XX.XX",
				"kodeUnit": "X.XX.XX",
				"isSkpd": 0,
				"isProp": 0,
				"tahun": 2026,
				"namaJabatanKepala": null,
				"nipKepala": null,
				"pangkatKepala": null,
				"namaKepala": null
			},
			"tapd": []
		}
	}
]
```
