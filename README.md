# DigiLH — Monorepo Ekosistem Digitalisasi Tata Kelola Lingkungan Hidup

Workspace monorepo terpadu untuk seluruh aplikasi **DigiLH (Digitalisasi Integrasi Tata Kelola Lingkungan Hidup)** Kabupaten Lembata, meliputi backend API, aplikasi web admin & layanan publik, aplikasi presensi seluler, aplikasi desktop sinkronisasi SIPD, dan konfigurasi infrastruktur lokal.

---

## Arsitektur Ekosistem Workspace

```text
                    ┌──────────────────────────────────────────┐
                    │   digilh-infra (Caddy Reverse Proxy)     │
                    │   https://digilh.local | :5050 | :5151   │
                    └─────────────┬──────────────┬─────────────┘
                                  │              │
                 ┌────────────────▼──┐        ┌──▼─────────────────┐
                 │    digilh-web     │        │     digilh-api     │
                 │ Next.js 16 + Bun  ├───────►│ Hono + Drizzle ORM │◄── PostgreSQL
                 │    (Port 3000)    │  REST  │  (Port 3001/5000)  │    (digilh / digilh_test)
                 └───────────────────┘        └──▲──────────────▲──┘
                                                 │              │
                        Better Auth (configId)   │              │  API Key Bridge
                       ┌─────────────────────────┘              └────────────────────────┐
                       │                                                                 │
            ┌──────────┴──────────┐                                           ┌──────────┴──────────┐
            │    digilh-mobile    │                                           │     digilh-sync     │
            │ Flutter Android App │                                           │ Electron + SQLite   │
            │ (id.my.dlhlembata)  │                                           │  (digilh_sync.db)   │
            └─────────────────────┘                                           └──────────┬──────────┘
                                                                                         │
                                                                                  SIPD-RI & SIPD-Peta
```

---

## Daftar Proyek di Workspace

| Direktori | Peran | Stack Utama | Dokumentasi Khusus |
| --- | --- | --- | --- |
| `digilh-api/` | Backend RESTful API, OpenAPI 3.1, Auth & DB Drizzle | Bun `1.4.4`, Hono, PostgreSQL, Drizzle, Better Auth | [digilh-api/README.md](digilh-api/README.md) |
| `digilh-web/` | Portal Publik, Dashboard Admin, Keuangan & Laboratorium | Bun `1.4.4`, Next.js 16, React 19, Tailwind v4, Shadcn UI | [digilh-web/README.md](digilh-web/README.md) |
| `digilh-mobile/` | Aplikasi Presensi Pegawai (Geofencing & Selfie) | Flutter (`digilh_mobile`), Riverpod, GoRouter, Dio, SQLite | [digilh-mobile/README.md](digilh-mobile/README.md) |
| `digilh-sync/` | Aplikasi Desktop Scraper, Staging & Sinkronisasi SIPD | Electron 45, React 19, Vite, `@libsql/client`, Drizzle | [digilh-sync/README.md](digilh-sync/README.md) |
| `digilh-infra/` | Reverse proxy lokal (`digilh.local`) & panduan Caddy | Caddy `v2.10+`, [Caddyfile](digilh-infra/Caddyfile) | [digilh-infra/README.md](digilh-infra/README.md) |
| `issues/` | Daftar backlog & catatan teknis lokal lintas proyek (gitignored) | Markdown lokal terpusat | — |

---

## Matriks Status Fitur Seluruh Workspace

Status implementasi ditandai dengan:
- ✅ **Sudah Selesai**: Terimplementasi dan terintegrasi di codebase.
- ⏳ **Dalam Progres / Parsial**: Baru tersedia di sebagian layer atau masih memiliki catatan tindak lanjut.
- 📅 **Belum / Direncanakan**: Belum diimplementasikan atau masuk daftar to-do lanjutan.

### 1. Sistem, Keamanan & Identitas

| Fitur | API | Web | Mobile | Keterangan |
| --- | :---: | :---: | :---: | --- |
| Login, Logout, Refresh Sesi & Lupa Kata Sandi | ✅ | ✅ | ✅ | Better Auth; Mobile mendukung Lupa Password via OTP |
| RBAC, Manajemen User & Penugasan Role | ✅ | ✅ | — | Guard halaman & aksi (`auth-access.ts`) |
| Ubah Password, Ubah Email OTP, Sesi Aktif & Perangkat Tertaut | ✅ | ✅* | ✅ | Mobile lengkap; halaman Web monitoring sesi perangkat (`/auth/session`) masih 📅 |
| Profil Organisasi & Sub-Unit OPD | ✅ | ✅ | ✅ | Read-only data kepegawaian/OPD di Mobile |
| Pencarian Global / Command Palette (`sistem/search`) | — | ✅ | — | Navigasi cepat lintas halaman dashboard |
| Site Settings, App Shell, Landing Page & Tema | — | ✅ | ✅ | Light/Dark/System theme |
| Cloud Storage Presigned URL (Cloudflare R2 / S3) | ✅ | ✅ | ✅ | Unggah foto presensi, berita, dan lampiran |

### 2. Administrasi Umum, Kepegawaian & Persuratan

| Fitur | API | Web | Keterangan |
| --- | :---: | :---: | --- |
| Daerah Administrasi, SKPD, Pegawai, Pangkat/Golongan | ✅ | ✅ | Master data kepegawaian & unit kerja |
| Klasifikasi Surat, Kop Surat Multi-SKPD, Counter Penomoran & Jenis Naskah | ✅ | ✅ | Penomoran concurrency-safe & salin tahun |
| Surat Keluar (Registrasi, Arsip, Pembatalan) & Buku Agenda Ekspor Excel | ✅ | ✅ | Tab Surat Keluar, SK, Perjalanan Dinas & LHU |
| Surat Masuk & Cetak Lembar Disposisi | ✅ | ✅ | Status `DRAFT` → `LOCKED` dengan nomor agenda otomatis |
| SPT & SPD Perjalanan Dinas + Generator `.docx` (ST SRIKANDI, Laporan PD) + Rekapitulasi | ✅ | ✅ | Termasuk AI-assisted report & ekspor Excel rekap |
| Kwitansi Perjalanan Dinas (Rincian Biaya & Cetak Kwitansi) | 📅 | 📅 | Direncanakan |
| Cetak Tanda Terima Surat Keluar & Surat Masuk | — | 📅 | Direncanakan |

### 3. Presensi & Geofencing Pegawai

| Fitur | API | Web | Mobile | Keterangan |
| --- | :---: | :---: | :---: | --- |
| Pengaturan Lokasi & Radius Geofencing Kantor (Leaflet + Turf.js) | ✅ | ✅ | ✅ | Validasi radius di Web admin & Mobile GPS |
| Pengaturan Jam Kerja, Toleransi & Kalender Hari Libur | ✅ | ✅ | ✅ | Mobile sinkronisasi jadwal & hari libur offline-ready |
| Presensi Masuk & Pulang Digital (Selfie Luar Area / WFA + Face Detection) | ✅ | ✅ | ✅ | Anti-time-tampering (`time_service`) & offline sync queue di Mobile |
| Pengajuan & Approval Absen (Cuti, Sakit, Izin, DL) | ✅ | ✅ | ✅ | Pengajuan + unggah dokumen di Mobile/Web; verifikasi di Web |
| Rekapitulasi & Laporan Presensi Harian/Bulanan (Ekspor Excel) | ✅ | ✅ | ✅ | Kalender bulanan pegawai di Mobile; laporan ExcelJS di Web |

### 4. Perencanaan & Penganggaran (RKA / SIPD-RI)

| Fitur | API | Web | Keterangan |
| --- | :---: | :---: | --- |
| Master Akun Rekening, Tahapan, Jadwal RKA, TAPD, Satuan, Standar Harga (SSH/SBU), Sumber Dana | ✅ | ✅ | Terintegrasi untuk penyusunan RKA |
| Pagu SKPD, RKA Sub Kegiatan, Rincian Belanja, Kelompok & Keterangan RKA | ✅ | ✅ | Pengisian koefisien, volume & rincian |
| RKA Kegiatan & RKA Pembiayaan | ✅ | 📅 | Endpoint API tersedia; antarmuka Web masih direncanakan/integrasi |
| RKA Pendapatan & Laporan Konsolidasi + Ekspor Excel RKA (Web Worker) | ✅ | ✅ | Murni & Perubahan via background Web Worker |
| Master Nomenklatur Program / Kegiatan / Sub Kegiatan & Modul Renja (`/perencanaan/renja/*`) | 📅 | 📅 | Direncanakan |

### 5. Keuangan & Pertanggungjawaban (RAK & SPJ / SIPD-Peta)

| Fitur | API | Web | Keterangan |
| --- | :---: | :---: | --- |
| Rencana Anggaran Kas (RAK) & Ekspor Excel (Web Worker) | ✅ | ✅ | Alokasi per sub kegiatan & rekap belanja |
| Laporan SPJ Fungsional & Ekspor Excel | ✅ | ✅ | Rekapitulasi realisasi pertanggungjawaban |
| Register DPA (`dpa-register`) | ✅ | 📅 | Modul tersedia di API; antarmuka Web belum tersedia |
| Manajemen Bukti/Kwitansi Pengeluaran & Dokumen DPA | 📅 | 📅 | Direncanakan |

### 6. Layanan Publik, Pengaduan & Laboratorium Lingkungan

| Fitur | API | Web | Keterangan |
| --- | :---: | :---: | --- |
| Berita & Publikasi (Tiptap), Data Layanan Publik, Dokumen Publik, FAQ | ✅ | ✅ | Portal publik + CMS dashboard |
| Program Kerja Unggulan & Indikator Kinerja Lingkungan | ✅ | ✅ | Halaman publik & manajemen data |
| Pengaduan Masyarakat (`/lapor` + Pin Peta Leaflet + QR Tiket + Tindak Lanjut) | ✅ | ✅ | Pelacakan publik, scanner QR, verifikasi & cetak bukti |
| Laboratorium Lingkungan (Parameter, Titik Pantau, Permohonan Uji, Pengujian & LHU `.docx`) | ✅ | ✅ | Cetak otomatis `lhu-lab.docx` |

### 7. Sinkronisasi SIPD (`digilh-sync` & `sipd-sync` Bridge)

| Modul / Fitur | Status | Keterangan |
| --- | :---: | --- |
| SIPD Sync Bridge API (`digilh-api/src/modules/sipd-sync` + API Key `configId: 'digilh'`) | ✅ | Endpoint penerima sinkronisasi di backend |
| Auth & Session SIPD-RI serta Auth & Captcha Pre-Login SIPD-Peta | ✅ | Browser auth & session manager + komponen UI dasar |
| Scraper & Staging SIPD-RI: Tahapan, Bidang Urusan, Akun, Sumber Dana, Satuan, Standar Harga, SKPD | ✅ | Tersimpan di SQLite lokal (`digilh_sync.db`) |
| Scraper & Staging SIPD-RI: RKA Pendapatan, RKA Sub Kegiatan, RKA Rincian Belanja | ✅ | Tersimpan di SQLite lokal |
| Scraper & Staging SIPD-RI: Master Lokasi, Setup Unit/Jadwal, RKA SKPD, RKA Kegiatan, Metadata Sub Kegiatan, Subs/Ket Rinci, Pembiayaan, Laporan RKA | 📅 | Belum diimplementasikan |
| Scraper & Staging SIPD-Peta: `stgPetaJadwal`, `stgPetaSkpd`, `stgPetaDpa`, `stgPetaRak`, `stgPetaSpj` | 📅 | Spesifikasi staging SIPD-Peta (catatan lokal `issues/sync-todo-list-peta.md`) |
| Comparator Engine, Push Sync Engine ke DigiLH API, Log Audit (`sync_log`), Diff Viewer UI, Flag Delete/Force Sync | 📅 | Fitur sinkronisasi lanjutan (`issues/sync-todo-list.md`) & perbaikan 2 error `tsc` (`sub-giat-output.ts`, `sub-giat-tag.ts`) |

### 8. Backlog Teknis Lintas Platform

| Inisiatif | Target | Status |
| --- | --- | :---: |
| Notifikasi Real-Time (SSE / WebSocket) | `digilh-api` + `digilh-web` | 📅 |
| Dasbor Analitik Interaktif | `digilh-web` | 📅 |
| Tanda Tangan Elektronik (TTE / BSrE) | `digilh-api` + `digilh-web` | 📅 |
| Progressive Web App (PWA) & Offline Caching Web | `digilh-web` | 📅 |

---

## Panduan Setup & Menjalankan Workspace Lokal

### Prasyarat

- **Bun** `1.4.4` (untuk `digilh-api`, `digilh-web`, dan script orchestrator root)
- **Node.js** `22+` & **npm** (untuk `digilh-sync`)
- **Flutter SDK** `stable` + Android SDK / Java 21 (untuk `digilh-mobile`)
- **PostgreSQL 18** (lokal atau Docker container)
- **Caddy** `v2.10+` di `digilh-infra/caddy.exe` (ikuti panduan unduh di [digilh-infra/README.md](digilh-infra/README.md))

### Langkah Awal

1. Pasang dependensi tiap proyek yang Anda kerjakan:
   ```bash
   bun run install:api
   bun run install:web
   bun run install:sync
   bun run install:mobile
   ```
2. Siapkan `.env` / `.env.local` pada `digilh-api` dan `digilh-web`, `settings.json` pada `digilh-sync`, serta entri `digilh.local` di `hosts` sesuai panduan di [digilh-infra/README.md](digilh-infra/README.md).
3. Jalankan pengembangan sekaligus di Windows Terminal (`digilh-api`, `digilh-web`, dan `caddy.exe`):
   ```bat
   dev-wt.bat
   ```
4. Buka workspace VS Code menggunakan file Multi-Root Workspace **[`digilh.code-workspace`](digilh.code-workspace)** agar konfigurasi Biome, Tailwind CSS, TypeScript, dan Flutter di tiap folder tidak saling bentrok.

### Skrip Orkestrasi Root

```bash
bun run check:api      # Biome + tsc di digilh-api
bun run check:web      # Biome + tsc di digilh-web
bun run check:sync     # Biome check di digilh-sync
bun run check:mobile   # flutter analyze di digilh-mobile
bun run check:caddy    # Validasi digilh-infra/Caddyfile
bun run test:api       # Unit/integration test + coverage digilh-api
bun run test:mobile    # Unit test digilh-mobile
```

---

## Alur Kerja Git, CI/CD & Deployment

- **Branch Utama (`main`) & `dev` Dilindungi**: **DILARANG keras melakukan commit atau push langsung ke `main` oleh siapa pun** (termasuk admin repo).
- **Alur Branch & PR Wajib**:
  1. Setiap penambahan fitur, perbaikan bug, atau perubahan kode wajib membuat **branch baru** dari `dev` (misal `feat/api-...`, `fix/web-...`, `chore/sync-...`).
  2. Seluruh branch fitur boleh membuat **Pull Request ke `dev`**.
  3. **Hanya branch `dev` yang diizinkan membuat Pull Request ke `main`** (dijaga otomatis oleh `pr-router.yml` & `CI Gate`).
- **CI/CD GitHub Actions (`.github/workflows/pr-router.yml`)**: Hanya berjalan saat ada PR atau merge ke `dev` / `main`. Hanya check milik folder yang berubah yang dieksekusi, lalu divalidasi oleh job `CI Gate` (`ci-gate`).
- **Deploy Vercel Terpisah**: `digilh-api` dan `digilh-web` masing-masing terhubung sebagai project Vercel terpisah dengan `Root Directory` masing-masing, `git.deploymentEnabled` (hanya `dev` untuk Preview dan `main` untuk Production), serta `ignoreCommand` sehingga build Vercel hanya berjalan ketika folder runtime proyek tersebut berubah di `dev` atau `main`.

---

## Panduan Agen AI & Kontribusi

- Panduan Agen AI Monorepo: [AGENTS.md](AGENTS.md)
- Aturan Global Agen AI: [`.agents/rules/`](.agents/rules/)
- Panduan & Aturan Aplikasi:
  - API: [digilh-api/AGENTS.md](digilh-api/AGENTS.md) · [digilh-api/CONTRIBUTING.md](digilh-api/CONTRIBUTING.md)
  - Web: [digilh-web/AGENTS.md](digilh-web/AGENTS.md) · [digilh-web/CONTRIBUTING.md](digilh-web/CONTRIBUTING.md)
  - Mobile: [digilh-mobile/AGENTS.md](digilh-mobile/AGENTS.md)
  - Sync: [digilh-sync/AGENTS.md](digilh-sync/AGENTS.md)
