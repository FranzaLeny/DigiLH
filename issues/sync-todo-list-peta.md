1. stgPetaJadwal (Jadwal Pergeseran DPA)
    Syarat:
    1. Harus sudah melakukan otentikasi (login) ke SIPD Penatausahaan.
    2. Tahun anggaran telah ditentukan.
    Cara scraping:
        1. Ambil tahun anggaran aktif dari konfigurasi/state.
        2. Fetch data Jadwal menggunakan route `getJadwalPergeseranDpa` (`/referensi/strict/laporan/dpa/dpa/jadwal-pergeseran`).
        3. Simpan/upsert data ke dalam tabel `stgPetaJadwal` dengan schema:
            * idJadwal: string (mapping dari resData.id_jadwal)
            * tahun: number (mapping dari resData.tahun atau params.tahun)
            * nama: string (mapping dari resData.nama_jadwal)
            * status: string (mapping dari resData.status)
            * rawJson: Record<string, any> (mapping dari resData)
            * fetchedAt: Date (waktu fetch)
            * PK: ["idJadwal"]

2. stgPetaSkpd (Master SKPD Penatausahaan)
    Syarat:
    1. Harus sudah ada session auth PETA yang valid.
    2. Parameter `id_daerah` dan `tahun` tersedia.
    Cara scraping:
        1. Ambil `id_daerah` dan `tahun` dari konteks aplikasi.
        2. Fetch data SKPD menggunakan route `listSkpd` (`/referensi/strict/skpd/list/{id_daerah}/{tahun}`).
        3. Simpan/upsert data ke dalam tabel `stgPetaSkpd` dengan schema:
            * idSkpd: string (mapping dari resData.id_skpd)
            * tahun: number (mapping dari resData.tahun)
            * kode: string (mapping dari resData.kode_skpd)
            * nama: string (mapping dari resData.nama_skpd)
            * status: string (status aktif/selesai)
            * rawJson: Record<string, any> (mapping dari resData)
            * fetchedAt: Date (waktu fetch)
            * PK: ["idSkpd"]

3. stgPetaDpa (Data DPA Sub-Kegiatan SKPD)
    Syarat:
    1. Harus sudah ada record di data `stgPetaJadwal`.
    2. Harus sudah ada record di data `stgPetaSkpd`.
    Cara scraping:
        1. Ambil `idJadwal` aktif dari `stgPetaJadwal`.
        2. Ambil daftar `stgPetaSkpd` dari database lokal.
            - Jika ada filter `idSkpd` dari params, filter SKPD sesuai params.
            - Jika tidak ada params `idSkpd`, fetch seluruh SKPD yang ada.
        3. Looping daftar SKPD tersebut.
        4. Fetch data DPA SKPD menggunakan route `getDpaSkpd` (`/referensi/strict/dpa/penarikan/belanja/skpd/{id_skpd}`).
        5. Iterasi array `items` pada response API (merupakan detail sub-kegiatan DPA).
        6. Simpan/upsert data ke dalam tabel `stgPetaDpa` dengan schema:
            * idJadwal: string (mapping dari jadwal.idJadwal)
            * skpdId: string (mapping dari skpd.idSkpd)
            * idDpa: string (mapping dari item.id_sub_giat / item.id_sub_bl)
            * tahun: number (mapping dari item.tahun)
            * nama: string (mapping dari item.nama_sub_giat)
            * nilai: number (mapping dari item.nilai)
            * status: string (mapping dari status item/SKPD)
            * rawJson: Record<string, any> (mapping dari item)
            * fetchedAt: Date (waktu fetch)
            * PK: ["idJadwal", "idDpa"]

4. stgPetaRak (Rencana Anggaran Kas / Penarikan Belanja Sub-Kegiatan)
    Syarat:
    1. Harus sudah ada record di data `stgPetaJadwal`.
    2. Harus sudah ada record di data `stgPetaSkpd` atau `stgPetaDpa`.
    Cara scraping:
        1. Ambil `idJadwal` aktif.
        2. Ambil daftar SKPD/Unit dari `stgPetaSkpd`.
        3. Looping SKPD yang diperoleh.
        4. Fetch data RAK menggunakan route `getRakBlSubGiat` (`/referensi/strict/dpa/penarikan/belanja/sub-giat?id_unit={id_unit}&id_skpd={id_skpd}`).
        5. Simpan/upsert data ke dalam tabel `stgPetaRak` dengan schema:
            * idJadwal: string (mapping dari jadwal.idJadwal)
            * skpdId: string (mapping dari resData.id_skpd / id_unit)
            * idRak: string (mapping dari resData.id_rak_belanja)
            * tahun: number (mapping dari resData.tahun)
            * nama: string (mapping dari resData.nama_sub_giat / nama_akun)
            * nilai: number (mapping dari resData.nilai_rak || resData.nilai)
            * status: string (mapping status validasi SKPD/Sekda/BUD)
            * rawJson: Record<string, any> (mapping dari resData termasuk alokasi bulan 1-12)
            * fetchedAt: Date (waktu fetch)
            * PK: ["idJadwal", "idRak"]

5. stgPetaSpj (SPJ / LPJ Fungsional Belanja)
    Syarat:
    1. Harus sudah ada record di data `stgPetaJadwal`.
    2. Informasi `id_pegawai` (Bendahara / PA / KPA) tersedia.
    Cara scraping:
        1. Ambil `idJadwal` aktif dan `id_pegawai`.
        2. Looping bulan (1 s/d 12).
        3. Fetch data SPJ Fungsional menggunakan route `getSpjFungsional` (`/pengeluaran/strict/lpj/adm-fungs/0?id_pegawai={id_pegawai}&bulan={bulan}&type=SKPD`).
        4. Simpan/upsert data ke dalam tabel `stgPetaSpj` dengan schema:
            * idJadwal: string (mapping dari jadwal.idJadwal)
            * skpdId: string (mapping dari resData.kode_skpd / id_skpd)
            * idSpj: string (mapping dari id_pegawai + '-' + bulan)
            * tahun: number (mapping dari resData.tahun)
            * bulan: number (mapping dari parameter bulan)
            * alokasiAnggaran: number (mapping jumlah alokasi anggaran dari pembukuan)
            * nilaiRealisasi: number (mapping total nilai realisasi sd saat ini)
            * rawJson: Record<string, any> (mapping penuh dari response SpjFungsionalSipdPeta)
            * fetchedAt: Date (waktu fetch)
            * PK: ["idJadwal", "idSpj", "skpdId", "bulan"]
