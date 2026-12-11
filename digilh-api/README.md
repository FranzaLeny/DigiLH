# DigiLH API

> Bagian dari monorepo **[DigiLH](../README.md)**. Untuk matriks status fitur lengkap lintas aplikasi dan panduan alur Git monorepo, lihat [README.md root](../README.md).

Backend RESTful API berbasis **Bun + Hono + Drizzle ORM + PostgreSQL** untuk ekosistem DigiLH, menerapkan arsitektur modular 5-tier dengan OpenAPI 3.1 interaktif (Scalar).

---

## Fitur Khusus `digilh-api`

- **Autentikasi & Sesi**: Better Auth (`configId: 'digilh'`, `SESSION_TOKEN_NAME: digilh-session-token`), RBAC, dan API Key untuk integrasi perangkat mobile serta `digilh-sync`.
- **Cloud Storage**: Presigned URL upload/download Cloudflare R2 / AWS S3.
- **Domain Administrasi Umum (`src/modules/umum/`)**: Daerah, SKPD, Pegawai, Pangkat/Golongan, Klasifikasi Surat, Kop Surat, Counter Penomoran, Surat Keluar, Surat Masuk, Perjalanan Dinas (SPT/SPD + Rekap), serta Presensi & Jadwal.
- **Domain Perencanaan (`src/modules/perencanaan/`)**: Akun, Tahapan, Jadwal RKA, TAPD, Satuan, Standar Harga, Sumber Dana, RKA SKPD, Kegiatan, Sub Kegiatan, Rincian/Kelompok/Keterangan, Pendapatan, Pembiayaan, dan Laporan.
- **Domain Keuangan (`src/modules/keuangan/`)**: RAK, RAK SKPD, SPJ, dan DPA Register.
- **Domain Layanan Publik (`src/modules/layanan/`)**: Berita, Dokumen Publik, FAQ, Kinerja, Program, Layanan Publik, Pengaduan Masyarakat, serta Laboratorium Lingkungan (Parameter, Titik Pantau, Permohonan, Pengujian).
- **SIPD Sync Bridge (`src/modules/sipd-sync/`)**: Endpoint sinkronisasi dengan autentikasi API Key.

---

## Teknologi

| Komponen           | Teknologi                                                          |
| ------------------ | ------------------------------------------------------------------ |
| Runtime            | Bun `1.4.4`                                                        |
| Framework          | Hono + `@scalar/hono-api-reference`                                |
| Database & ORM     | PostgreSQL 18 (`uuid-ossp`, `pg_trgm`, `btree_gist`) + Drizzle ORM |
| Auth & Validasi    | Better Auth + Zod v4                                               |
| Linter & Typecheck | Biome `2.6.7` + TypeScript `7.0.2`                                 |

---

## Quick Start Lokal

```bash
cd digilh-api
bun install
cp .env.example .env
```

Konfigurasi inti `.env`:

```env
PORT="5000" # atau 3001 jika berjalan standalone tanpa Caddy
NODE_ENV="development"
DB_URL="postgresql://admin:admin@localhost:5432/digilh"
BETTER_AUTH_SECRET="your-32-byte-hex-secret"
BETTER_AUTH_URL="https://digilh.local"
TRUSTED_ORIGINS="https://digilh.local"
SENDER_EMAIL="no-reply@dlhlembata.my.id"
```

Inisialisasi DB & jalankan server:

```bash
bun run db setup     # buat DB digilh, ekstensi, dan push schema
bun run dev          # server development (hot reload)
```

Dokumentasi API saat server berjalan:

- **Scalar UI**: `http://localhost:5000/` (atau sesuai `PORT`)
- **OpenAPI JSON**: `http://localhost:5000/doc`
- **Referensi Markdown Modul**: [public/api-markdown/README.md](public/api-markdown/README.md) · [Standard Errors](public/api-markdown/common-errors.md)

---

## Arsitektur 5-Tier & Perintah CLI

```text
Route (*.route.ts) -> Controller (*.controller.ts) -> Service (*.service.ts) -> Repository (*.repository.ts) -> PostgreSQL
```

| Perintah                                           | Fungsi                                                                |
| -------------------------------------------------- | --------------------------------------------------------------------- |
| `bun run dev`                                      | Menjalankan server development (`--watch`)                            |
| `bun run start`                                    | Menjalankan server production                                         |
| `bun run check`                                    | Menjalankan Biome check & `tsc --noEmit`                              |
| `bun run db setup` / `push` / `migrate` / `studio` | Manajemen skema & Drizzle Studio                                      |
| `bun run seed`                                     | Seed data awal                                                        |
| `bun run openapi`                                  | Regenerasi & gabung spesifikasi ke `public/openapi.json`              |
| `bun run test:ci`                                  | Menjalankan suite test (`digilh_test`) + laporan `coverage/lcov.info` |
| `bun run build:vercel`                             | Build bundle Vercel Serverless ke `dist/`                             |

---

## Referensi Internal

- Panduan Kontribusi API: [CONTRIBUTING.md](CONTRIBUTING.md)
- Aturan Agen AI API: [AGENTS.md](AGENTS.md) & [`.agents/rules/`](.agents/rules/)
