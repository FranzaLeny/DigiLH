# Umum Surat Masuk

**Base URL**: `/umum/surat/masuk`

## 1. List Surat Masuk

**Endpoint**: `GET /umum/surat/masuk`
**Description**: Mengambil daftar Surat Masuk dengan paginasi.
**Auth**: Memerlukan permission `surat_masuk: list`.

### Query Parameters

| Field          | Type               | Required | Description                                              |
| :------------- | :----------------- | :------: | :------------------------------------------------------- |
| `page`         | `integer`          |    No    | Halaman saat ini (default: 1)                            |
| `limit`        | `integer`          |    No    | Jumlah item per halaman (default: 10)                    |
| `search`       | `string`           |    No    | Cari berdasarkan noSurat, pengirim, atau perihal         |
| `status`       | `integer \| array` |    No    | Filter berdasarkan status (`0` Draft, `200` Locked)      |
| `skpdId`       | `uuid \| array`    |    No    | Filter berdasarkan SKPD ID                               |
| `penomoranId`  | `uuid \| array`    |    No    | Filter berdasarkan Penomoran ID                          |
| `pegawaiId`    | `uuid`             |    No    | Filter berdasarkan Pegawai Penerima ID                   |
| `sifat`        | `string`           |    No    | Filter berdasarkan kode sifat (`B`, `P`, `R`, `S`, `SS`) |
| `tahun`        | `integer`          |    No    | Filter berdasarkan tahun (default: tahun berjalan)       |
| `tanggalMulai` | `date`             |    No    | Filter tanggalTerima mulai (`YYYY-MM-DD`)                |
| `tanggalAkhir` | `date`             |    No    | Filter tanggalTerima akhir (`YYYY-MM-DD`)                |
| `sort`         | `string \| array`  |    No    | Kriteria pengurutan (mis. `-tanggalTerima`)              |

### Response

- Success response (`200 OK`): `{ "items": [...], "meta": { "total", "totalPages", "currentPage", "nextPage", "prevPage", "limit" } }`

---

## 2. Count Surat Masuk

**Endpoint**: `GET /umum/surat/masuk/count`
**Description**: Menghitung jumlah Surat Masuk sesuai filter.
**Auth**: Memerlukan permission `surat_masuk: list`.

---

## 3. Detail Surat Masuk

**Endpoint**: `GET /umum/surat/masuk/{id}`
**Description**: Mengambil detail Surat Masuk beserta relasi `skpd`, `penomoran`, dan `pegawai`.
**Auth**: Memerlukan permission `surat_masuk: get`.

---

## 4. Create Surat Masuk

**Endpoint**: `POST /umum/surat/masuk`
**Description**: Membuat data Surat Masuk baru berstatus `DRAFT` (`noUrut = 0`). Snapshot penerima diambil otomatis dari data pegawai bila `pegawaiId` diisi.
**Auth**: Memerlukan permission `surat_masuk: create`.

---

## 5. Update Surat Masuk

**Endpoint**: `PATCH /umum/surat/masuk/{id}`
**Description**: Memperbarui Surat Masuk yang masih berstatus `DRAFT`.
**Auth**: Memerlukan permission `surat_masuk: update`.

---

## 6. Delete Surat Masuk

**Endpoint**: `DELETE /umum/surat/masuk/{id}`
**Description**: Menghapus Surat Masuk yang masih berstatus `DRAFT`.
**Auth**: Memerlukan permission `surat_masuk: delete`.

---

## 7. Lock Surat Masuk (Ambil Nomor Urut Agenda)

**Endpoint**: `POST /umum/surat/masuk/{id}/lock`
**Description**: Mengunci Surat Masuk menjadi status `LOCKED` (`200`) dan mengisi `noUrut` otomatis dari Penomoran berkategori `SURAT-MASUK`.
**Auth**: Memerlukan permission `surat_masuk: lock`.

---

## 8. Unlock Surat Masuk (Batal Kunci)

**Endpoint**: `DELETE /umum/surat/masuk/{id}/lock`
**Description**: Membatalkan kunci Surat Masuk (hanya untuk nomor urut terakhir pada penomoran terkait), mengembalikan status ke `DRAFT` dan `noUrut = 0`.
**Auth**: Memerlukan permission `surat_masuk: lock`.

---

## 9. Agenda Surat Masuk

**Endpoint**: `GET /umum/surat/masuk/agenda`
**Description**: Mengambil daftar Surat Masuk berstatus `LOCKED` terurut berdasarkan `noUrut` naik untuk pencetakan buku agenda dan ekspor Excel.
**Auth**: Memerlukan permission `surat_masuk: list`.

### Query Parameters

| Field          | Type            | Required | Description                                 |
| :------------- | :-------------- | :------: | :------------------------------------------ |
| `skpdId`       | `uuid`          |   Yes    | Filter SKPD ID                              |
| `tahun`        | `integer`       |    No    | Filter tahun (default: tahun berjalan)      |
| `penomoranId`  | `uuid \| array` |    No    | Filter berdasarkan Penomoran ID             |
| `tanggalMulai` | `date`          |    No    | Filter `tanggalTerima` mulai (`YYYY-MM-DD`) |
| `tanggalAkhir` | `date`          |    No    | Filter `tanggalTerima` akhir (`YYYY-MM-DD`) |
