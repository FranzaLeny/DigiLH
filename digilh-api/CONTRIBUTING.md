# Panduan Kontribusi (Contribution Guide)

Terima kasih atas minat dan partisipasi Anda dalam pengembangan **DigiLH API**! Dokumen ini memuat standar arsitektur, konvensi kode, alur penambahan fitur, dan checklist pengujian untuk memastikan konsistensi kode berbasis **Tree-Shaking Optimized 5-Tier Architecture**.

---

## 📁 Struktur Direktori Proyek

Codebase DigiLH API diorganisasi dengan arsitektur berbasis domain:

```bash
.
├── src/
│   ├── core/                    # Infrastruktur inti & utilitas global
│   │   ├── constants/           # Konstanta global (status, konfigurasi)
│   │   ├── lib/                 # Library bersama (db, auth, hono factory)
│   │   ├── middlewares/         # Middleware global (auth, rate-limiter, cors)
│   │   └── utils/               # Helper fungsi utilitas (date, text, error)
│   ├── modules/                 # Modul fitur berbasis domain
│   │   ├── schema.ts            # Central barrel export untuk skema database
│   │   ├── sistem/              # Domain Sistem (auth, storage)
│   │   ├── umum/                # Domain Administrasi Umum (daerah, skpd, pegawai, surat, dll)
│   │   ├── perencanaan/         # Domain Perencanaan Anggaran (akun, rka, tahapan, tapd, dll)
│   │   ├── keuangan/            # Domain Keuangan (rak, spj)
│   │   ├── layanan/             # Domain Layanan Publik (pengaduan)
│   │   └── sipd-sync/           # Integrasi sinkronisasi data SIPD
│   ├── routes.ts                # Registry terpusat seluruh rute API
│   ├── server-bun.ts            # Entry point aplikasi pada runtime Bun
│   ├── server-node.ts           # Entry point aplikasi pada runtime Node.js
│   └── vercel.ts                # Entry point deployment Vercel Serverless
├── docs/                        # Dokumentasi API
│   ├── api-markdown/            # Dokumentasi API format Markdown (.md) per modul
│   ├── api-json/                # Dokumentasi OpenAPI 3.1.0 JSON (.json) per modul
│   └── openapi.json             # File OpenAPI gabungan hasil build
└── scripts/                     # Skrip otomatisasi & CLI tools
    ├── check-code.ts            # Validasi Biome linter & tsc type check
    ├── db/                      # Skrip manajemen database (setup, push, seed)
    ├── openapi/                 # Skrip OpenAPI generator & merger
    └── server/                  # Runner server development & production
```

---

## 🚀 Alur Pengembangan Fitur Baru

Setiap penambahan fitur baru (misal: `surat-masuk` di dalam domain `umum`) wajib mengikuti struktur modular 8 file di direktori `src/modules/<domain>/<feature>`:

### 1. Buat 8 File Modular Fitur

```
src/modules/umum/surat-masuk/
├── surat-masuk.schema.ts      # Definisi tabel Drizzle ORM
├── surat-masuk.model.ts       # Type inference ($inferSelect, $inferInsert)
├── surat-masuk.relations.ts   # Relasi tabel Drizzle
├── surat-masuk.validator.ts   # Schema Zod request validation
├── surat-masuk.repository.ts  # Drizzle database queries
├── surat-masuk.service.ts     # Business logic & database transactions
├── surat-masuk.controller.ts  # HTTP request/response handlers
└── surat-masuk.route.ts       # Router Hono & middleware bindings
```

#### Deskripsi Tanggung Jawab Tiap File:

1. **`*.schema.ts`**: Mendefinisikan tabel PostgreSQL dengan Drizzle `pgTable`.
   - Nama tabel wajib menggunakan prefix `dt_{domain}_{feature}` (snake_case).
   - **Dilarang** menggunakan prefix `master` atau `mst`.
   - Primary Key wajib menggunakan UUID v7.
2. **`*.model.ts`**: Menghasilkan tipe TypeScript via `$inferSelect` dan `$inferInsert`, serta konstanta terkait model.
3. **`*.relations.ts`**: Mendefinisikan relasi Drizzle antar-tabel menggunakan fungsi `relations()`.
4. **`*.validator.ts`**: Schema Zod untuk validasi input `param`, `query`, dan `body`. Deklarasikan optionality secara eksplisit.
5. **`*.repository.ts`**: Khusus operasi query database. Menerima instans `db` atau `tx`.
   - Penamaan fungsi DB-centric (contoh: `findAllSuratMasuk`, `insertSuratMasuk`, `updateSuratMasuk`).
   - **Dilarang** menaruh logika bisnis, validasi, atau HTTP context di repository.
6. **`*.service.ts`**: Seluruh logika bisnis berada di sini.
   - Penamaan fungsi business-friendly (contoh: `getSuratMasukList`, `createSuratMasuk`).
   - Gunakan `db.transaction(async (tx) => { ... })` untuk operasi yang melibatkan multi-query.
   - Selalu kembalikan objek data murni atau array (jangan kembalikan `null`, lempar error jika tidak ditemukan).
   - Pesan exception/error wajib dalam **Bahasa Indonesia**.
7. **`*.controller.ts`**: Handler request/response HTTP.
   - Gunakan `factory.createHandlers()`.
   - Nama fungsi wajib berakhiran `Handler` (contoh: `getSuratMasukListHandler`).
   - Mapping error ke status HTTP yang sesuai.
8. **`*.route.ts`**: Mendaftarkan rute menggunakan `factory.createApp()`.
   - Pasang middleware autentikasi dan validasi via `zValidator` dengan deskripsi berbahasa Indonesia sebagai argumen ke-3:

     ```typescript
     router.post('/', authMiddleware, zValidator('json', createSuratMasukSchema, 'Menambah Surat Masuk'), createSuratMasukHandler);
     ```

---

### 2. Standar Ekspor & Tree-Shaking (STRICT)

- **Wajib Arrow Functions**:

  ```typescript
  // BENAR
  export const findSuratMasukById = async (id: string, dbClient = db) => {
    return await dbClient.query.suratMasuk.findFirst({ where: eq(suratMasuk.id, id) });
  };

  // SALAH
  export async function findSuratMasukById(id: string) { ... }
  ```
- **Individual Named Exports**:
  Setiap fungsi wajib diekspor secara individual dengan `export const`.

  ```typescript
  // SALAH (Mengabaikan tree-shaking)
  export const SuratMasukService = {
    getDetail: async () => { ... }
  };
  export default SuratMasukService;
  ```
- **Aturan Impor Spesifik**:
  Service hanya mengimpor fungsi spesifik dari repository, dan Controller hanya mengimpor fungsi spesifik dari service. **DILARANG** menggunakan `import * as ...`.

---

### 3. Pendaftaran Skema di Barrel Central

Daftarkan schema, model, dan relations pada file `src/modules/schema.ts`:

```typescript
export * from './umum/surat-masuk/surat-masuk.schema';
export * from './umum/surat-masuk/surat-masuk.model';
export * from './umum/surat-masuk/surat-masuk.relations';
```

> [!NOTE]
> Jaga pengelompokan manual per domain (Sistem, Layanan, Perencanaan, Keuangan, Umum). Jangan ubah susunan domain agar migration Drizzle tetap deterministik.

---

### 4. Pendaftaran Rute di Router Central

Buka `src/routes.ts` dan daftarkan router modul baru:

```typescript
import { suratMasukRoutes } from '@modules/umum/surat-masuk/surat-masuk.route';

// Daftarkan rute dengan prefix domain/feature
app.route('/umum/surat-masuk', suratMasukRoutes);
```

---

### 5. Pendaftaran Izin Akses (Permissions)

Bila fitur memerlukan otorisasi berbasis hak akses peran (Role-Based Access Control):

1. Tambahkan resource statement pada `appStatements` di `src/core/lib/auth-access.ts`:

   ```typescript
   surat_masuk: ['create', 'update', 'delete', 'get', 'list'] as const,
   ```
2. Tambahkan permission pada role yang berhak (misal: role `admin` atau `user`):

   ```typescript
   surat_masuk: ['create', 'update', 'delete', 'get', 'list'],
   ```

---

### 6. Dokumentasi API

Setiap endpoint wajib memiliki 2 jenis dokumentasi yang selalu sinkron dengan kode implementasi:

1. **Dokumentasi Markdown**:
   Buat file di `public/api-markdown/<domain>/<feature>/<feature>.md` dengan struktur urutan:
   - `## 1. List <Feature>`
   - `## 2. Get Detail <Feature>`
   - `## 3. Create <Feature>`
   - `## 4. Update <Feature>`
   - `## 5. Delete <Feature>`
   - `## 6. Custom Endpoints` (jika ada)

2. **Dokumentasi OpenAPI 3.1.0 (JSON)**:
   Buat file di `public/api-json/<domain>/<feature>/<feature>.json` menggunakan format OpenAPI 3.1.0 dengan indentasi TAB.
   Setelah itu, jalankan:

   ```bash
   bun openapi
   ```

   Perintah ini akan menggabungkan spesifikasi seluruh endpoint ke dalam `public/openapi.json`.

---

## 🗄️ Manajemen Database

Gunakan tool CLI database yang telah disediakan:

```bash
# Setup database lokal pertama kali (membuat database & mengaktifkan ekstensi pg_trgm, uuid-ossp, btree_gist)
bun db setup

# Push skema langsung ke database (pengembangan cepat)
bun db push

# Generate & eksekusi migrasi formal
bun db migrate

# Membuka antarmuka Drizzle Studio via browser
bun db studio

# Menghasilkan data dummy presensi pegawai (opsional untuk testing)
bun db seed-presensi --month=7 --year=2026
```

---

## 🧪 Validasi Kode & Testing

Sebelum mengajukan Pull Request, pastikan seluruh kode memenuhi standar kualitas:

```bash
# 1. Jalankan Linter (Biome) & TypeScript Type Check
bun run check

# 2. Jalankan Test Suite
bun test

# 3. Jalankan Test dengan laporan Coverage
bun run test:cov
```

---

## 📝 Konvensi Git Commit

Kami menerapkan format **Conventional Commits** dengan deskripsi perubahan berbahasa Indonesia:

```
<type>(<scope>): <deskripsi perubahan dalam Bahasa Indonesia>
```

### Tipe yang Diperbolehkan:

- `feat`: Menambahkan fitur baru (misal: `feat(umum): tambah modul surat masuk`).
- `fix`: Memperbaiki bug (misal: `fix(auth): perbaiki parsing token sesi`).
- `refactor`: Perubahan struktur kode tanpa mengubah fungsionalitas (misal: `refactor(presensi): optimasi query repository`).
- `style`: Perubahan formatting atau linter.
- `docs`: Menambah atau memperbarui dokumentasi (misal: `docs(api): update openapi surat masuk`).
- `test`: Menambah atau memperbaiki unit/integration test.
- `chore`: Pemeliharaan dependensi, konfigurasi, atau build tools.

---

## ✅ Checklist Pre-Pull Request

Pastikan seluruh item berikut telah dicek sebelum membuat Pull Request:

- [ ] Struktur direktori modul menggunakan 8 file modular lengkap (`schema`, `model`, `relations`, `validator`, `repository`, `service`, `controller`, `route`).
- [ ] Semua fungsi dideklarasikan dengan arrow function (`const fn = async () => {}`), tanpa keyword `function`.
- [ ] Menerapkan **Individual Named Exports** di semua layer (tidak ada `export default`).
- [ ] Nama tabel menggunakan format `dt_{domain}_{feature}` dan Primary Key UUID v7.
- [ ] Skema diekspor di `src/modules/schema.ts` (schema, model, relations).
- [ ] Rute didaftarkan di `src/routes.ts`.
- [ ] Statement permission didaftarkan di `src/core/lib/auth-access.ts` jika route diproteksi.
- [ ] Dokumentasi Markdown dibuat di `public/api-markdown/<domain>/<feature>/`.
- [ ] Dokumentasi OpenAPI JSON dibuat di `public/api-json/<domain>/<feature>/` dan dijalankan `bun openapi`.
- [ ] Lolos validasi `bun run check` (0 Biome errors/warnings, 0 TypeScript errors).
- [ ] Seluruh unit/integration test terkait berjalan sukses (`bun test`).
- [ ] Tidak ada kredensial, API key, atau file `.env` yang ter-stage di git.
