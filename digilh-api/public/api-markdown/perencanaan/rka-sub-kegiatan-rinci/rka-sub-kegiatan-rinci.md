# RKA Sub Kegiatan Rinci

**Base URL**: /perencanaan/rka/sub-kegiatan/rinci

---

## 1. List RKA Sub Kegiatan Rinci

**Endpoint**: `GET /perencanaan/rka/sub-kegiatan/rinci`  
**Description**: Get a 10-level hierarchical list of RKA Sub Kegiatan Rinci items filtered by RKA Sub Kegiatan ID (`group` 1..6 Akun, 7 Kelompok, 8 Keterangan, 9 Item, 10 Total Sub Kegiatan).  
**Auth**: Requires `prnc_rka_sub_giat: list` permission.

### Query Parameters

| Field          | Type   | Required | Description                   |
| :------------- | :----- | :------: | :---------------------------- |
| `rkaSubGiatId` | `uuid` |   Yes    | Filter by RKA Sub Kegiatan ID |

### Errors

- `400 Bad Request`: Validation error on query parameter (e.g., missing `rkaSubGiatId`)
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: RKA Sub Kegiatan tidak ditemukan

### Response

- `200 OK`: Success response
```json
{
	"items": [
		{
			"id": "uuid",
			"keteranganId": "uuid",
			"kelompokId": "uuid",
			"kode": "5.1.01.01.01.0001",
			"namaDana": "Pendapatan Bagi Hasil",
			"spek": "-",
			"koefisien": "2 Bulan",
			"koefisienMurni": "-",
			"hargaSatuan": 50000,
			"hargaSatuanMurni": 0,
			"pajak": 0,
			"pajakMurni": 0,
			"satuan": "Bulan",
			"satuanMurni": "-",
			"volume": [2],
			"volumeMurni": 0,
			"isPaket": 0,
			"lokusAkunTeks": null,
			"jenisBl": "BTL-GAJI",
			"noUrut": 9,
			"uraian": "Belanja Gaji Pokok",
			"group": 9,
			"totalHarga": 100000,
			"totalHargaMurni": 0,
			"selisih": 0,
			"isDeleted": false,
			"isSipdDanaMismatch": false
		}
	],
	"totalHarga": 100000,
	"totalHargaMurni": 0
}
```

---

## 2. Get Detail RKA Sub Kegiatan Rinci

**Endpoint**: `GET /perencanaan/rka/sub-kegiatan/rinci/:id`  
**Description**: Get detail of RKA Sub Kegiatan Rinci by ID including relations.  
**Auth**: Requires `prnc_rka_sub_giat: get` permission.

### Errors

- `400 Bad Request`: Validation error on path parameter
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Rincian RKA Sub Kegiatan tidak ditemukan

### Response

- `200 OK`: Success response (Full object details with relations `createdByUser`, `updatedByUser`, `akun`, `standarHarga`, `rkaSubGiatDana`, `rkaSubGiat` with `rkaJadwal` & `rkaSubGiatDana`, `keterangan`, `kelompok`).

---

## 3. Create RKA Sub Kegiatan Rinci

**Endpoint**: `POST /perencanaan/rka/sub-kegiatan/rinci`  
**Description**: Create a new RKA Sub Kegiatan Rinci item. Server enforces Standar Harga vs Manual pricing rules, relation integrity, and authoritative calculation for `volume`, `koefisien`, and `totalHarga`.  
**Auth**: Requires `prnc_rka_sub_giat: create` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields will cause a `400 Bad Request`.

Required fields: `rkaSubGiatId`, `keteranganId`, `kelompokId`, `rkaSubGiatDanaId`, `akunId`, `jenisBl`, `sat1`, `vol1`, `hargaSatuan`.  
Optional/nullish fields: `kodeAkun`, `isLokusAkun`, `lokusAkunTeks`, `kuaMurni`, `kuaPak`, `standarHargaId` (required `422` for `BARJAS-MODAL`, `HIBAH-BRG`, `BANSOS-BRG`), `kodeStandarHarga`, `namaStandarHarga`, `namaStandarNfs`, `namaJenisUsul`, `namaUsulan`, `koefisien`, `koefisienMurni`, `spek`, `sat2..4`, `vol2..4`, `volume`, `volumeMurni`, `hargaSatuanMurni`, `pajak` (`0..100`, default `0`), `pajakMurni`, `totalHarga`, `totalHargaMurni`, `setSisaKontrak`, `sshLocked`, `sipdId`, `sipdUnikId`, `sipdAkunId`, `sipdDanaId`, `sipdStandarHargaId`, `sipdBltId`, `sipdJenisUsulId`, `sipdStandarNfsId`, `sipdUsulanId`.

### Errors

- `400 Bad Request`: Validation error on JSON body (missing fields, invalid enum `jenisBl`, or mismatched `vol`/`sat` pairs)
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: RKA Sub Kegiatan, akun, kelompok, keterangan, sumber dana, or standar harga not found
- `422 Unprocessable Entity`: `JADWAL_LOCKED`, `JADWAL_NOT_ACTIVE`, `JADWAL_EXPIRED`, `RKA_SUB_KEGIATAN_LOCKED`, `RKA_SUB_KEGIATAN_RINCI_LOCKED`, `AKUN_INVALID_FOR_JENIS_BL`, `INVALID_RELATION`, `STANDAR_HARGA_REQUIRED`, `STANDAR_HARGA_TAHUN_MISMATCH`, `STANDAR_HARGA_INACTIVE`, `STANDAR_HARGA_AKUN_MISMATCH`, `INVALID_HARGA_SATUAN`, `VOLUME_REQUIRED`, `SATUAN_REQUIRED`

### Response

- `201 Created`: Success response
```json
{ "id": "uuid", "rkaSubGiatId": "uuid", "createdAt": "ISO8601", "...": "..." }
```

---

## 4. Update RKA Sub Kegiatan Rinci

**Endpoint**: `PATCH /perencanaan/rka/sub-kegiatan/rinci/:id`  
**Description**: Update RKA Sub Kegiatan Rinci by ID. Enforces lock guards, Standar Harga vs Manual rules, and Perubahan rules (`vol1: 0` allowed for murni items, immutable `jenisBl`/`akunId`/`standarHargaId` on murni items).  
**Auth**: Requires `prnc_rka_sub_giat: update` permission.

### Request Body (JSON)

> [!IMPORTANT]
> This endpoint uses **Strict Object** validation. Any unknown fields (including `rkaSubGiatId` and `*Murni` fields) will cause a `400 Bad Request`.

All updatable fields from Create are optional. At least one must be provided.

### Errors

- `400 Bad Request`: Validation error on JSON body or path parameter
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Rincian Sub Kegiatan or related entity not found
- `422 Unprocessable Entity`: Lock/jadwal errors, `RINCIAN_MURNI_IMMUTABLE_FIELD`, `VOLUME_REQUIRED`, `SATUAN_REQUIRED`, `INVALID_HARGA_SATUAN`, `AKUN_INVALID_FOR_JENIS_BL`, `INVALID_RELATION`, `STANDAR_HARGA_*`

### Response

- `200 OK`: Success response
```json
{ "id": "uuid", "rkaSubGiatId": "uuid", "updatedAt": "ISO8601", "...": "..." }
```

---

## 5. Delete RKA Sub Kegiatan Rinci

**Endpoint**: `DELETE /perencanaan/rka/sub-kegiatan/rinci/:id`  
**Description**: Delete RKA Sub Kegiatan Rinci by ID. Blocks deletion of murni items during jadwal perubahan (`isPerubahan === 1`).  
**Auth**: Requires `prnc_rka_sub_giat: delete` permission.

### Errors

- `400 Bad Request`: Validation error on path parameter
- `401 Unauthorized`: Session expired or invalid token
- `403 Forbidden`: User lacks permission
- `404 Not Found`: Rincian Sub Kegiatan tidak ditemukan
- `422 Unprocessable Entity`: `JADWAL_LOCKED`, `JADWAL_NOT_ACTIVE`, `JADWAL_EXPIRED`, `RKA_SUB_KEGIATAN_LOCKED`, `RKA_SUB_KEGIATAN_RINCI_LOCKED`, `RINCIAN_MURNI_CANNOT_BE_DELETED`

### Response

- `200 OK`: Success response
```json
{ "deleted": true }
```
