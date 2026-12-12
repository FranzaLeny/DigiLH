# DigiLH — Monorepo Ekosistem Digitalisasi Tata Kelola Lingkungan Hidup

Workspace monorepo terpadu untuk seluruh aplikasi **DigiLH (Digitalisasi Integrasi Tata Kelola Lingkungan Hidup)** Kabupaten Lembata, meliputi backend API, aplikasi web admin & layanan publik, aplikasi presensi seluler, aplikasi desktop sinkronisasi SIPD, dan konfigurasi infrastruktur lokal.

---

## Arsitektur Ekosistem Workspace

```mermaid
flowchart TD
    Infra["digilh-infra (Caddy Reverse Proxy)<br/>https://digilh.local | :5050 | :5151"]
    Web["digilh-web<br/>Next.js + Bun (Port 3000)"]
    Api["digilh-api<br/>Hono + Drizzle ORM (Port 3001/5000)"]
    Db[("PostgreSQL<br/>digilh / digilh_test")]
    Mobile["digilh-mobile<br/>Flutter Android App (id.my.dlhlembata)"]
    Sync["digilh-sync<br/>Electron + SQLite (digilh_sync.db)"]
    Sipd["SIPD-RI & SIPD-Peta"]

    Infra --> Web
    Infra --> Api
    Web -- "REST" --> Api
    Api <--> Db
    Mobile -- "Better Auth (configId)" --> Api
    Sync -- "API Key Bridge" --> Api
    Sync --> Sipd
```

---

## Daftar Proyek di Workspace

| Direktori | Peran | Stack Utama | Dokumentasi Khusus |
| --- | --- | --- | --- |
| `digilh-api/` | Backend RESTful API, OpenAPI, Auth & DB Drizzle | [![Bun](https://img.shields.io/badge/Bun-F472B6?style=flat-square&logo=bun&logoColor=white)](https://bun.sh/) [![Hono](https://img.shields.io/badge/Hono-E36002?style=flat-square&logo=hono&logoColor=white)](https://hono.dev/) [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/) [![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=flat-square&logo=drizzle&logoColor=black)](https://orm.drizzle.team/) [![Better Auth](https://img.shields.io/badge/Better_Auth-000000?style=flat-square)](https://www.better-auth.com/) | [digilh-api/README.md](digilh-api/README.md) |
| `digilh-web/` | Portal Publik, Dashboard Admin, Keuangan & Laboratorium | [![Bun](https://img.shields.io/badge/Bun-F472B6?style=flat-square&logo=bun&logoColor=white)](https://bun.sh/) [![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/) [![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38BDF8?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/) [![Shadcn UI](https://img.shields.io/badge/Shadcn_UI-000000?style=flat-square)](https://ui.shadcn.com/) | [digilh-web/README.md](digilh-web/README.md) |
| `digilh-mobile/` | Aplikasi Presensi Pegawai (Geofencing & Selfie) | [![Flutter](https://img.shields.io/badge/Flutter-02569B?style=flat-square&logo=flutter&logoColor=white)](https://flutter.dev/) [![Riverpod](https://img.shields.io/badge/Riverpod-00A8E8?style=flat-square)](https://riverpod.dev/) [![GoRouter](https://img.shields.io/badge/GoRouter-02569B?style=flat-square)](https://pub.dev/packages/go_router) [![Dio](https://img.shields.io/badge/Dio-02569B?style=flat-square)](https://pub.dev/packages/dio) [![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/) | [digilh-mobile/README.md](digilh-mobile/README.md) |
| `digilh-sync/` | Aplikasi Desktop Scraper, Staging & Sinkronisasi SIPD | [![Electron](https://img.shields.io/badge/Electron-47848F?style=flat-square&logo=electron&logoColor=white)](https://www.electronjs.org/) [![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/) [![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/) [![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=flat-square&logo=drizzle&logoColor=black)](https://orm.drizzle.team/) [![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/) | [digilh-sync/README.md](digilh-sync/README.md) |
| `digilh-infra/` | Opsional: contoh reverse proxy lokal (`digilh.local`) & pengelola PostgreSQL portable; lintas subdomain cukup pakai `BETTER_AUTH_DOMAIN` | [![Caddy](https://img.shields.io/badge/Caddy-1F88C0?style=flat-square&logo=caddy&logoColor=white)](https://caddyserver.com/) [![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/) | [digilh-infra/README.md](digilh-infra/README.md) |
| `issues/` | Daftar backlog & catatan teknis lokal lintas proyek (gitignored) | [![Markdown](https://img.shields.io/badge/Markdown-000000?style=flat-square&logo=markdown&logoColor=white)](https://www.markdownguide.org/) | — |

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

## Panduan Setup & Menjalankan Pertama Kali

Fokus utama setup awal adalah **Infra (PostgreSQL + Caddy)**, **API (`digilh-api`)**, dan **Web (`digilh-web`)**. Aplikasi **Mobile (`digilh-mobile`)** dan **Sync (`digilh-sync`)** bersifat **opsional** dan hanya perlu disiapkan jika dibutuhkan.

### 1. Prasyarat

- **Wajib (Infra, API & Web)**:
  - **Bun** `1.4.5` (untuk `digilh-api`, `digilh-web`, dan script orchestrator root)
  - **PostgreSQL** `18` (PostgreSQL lokal/cloud di Linux/macOS/Windows, atau binary portable di `digilh-infra/postgres/` khusus Windows via [digilh-infra/README.md](digilh-infra/README.md))
- **Opsional (Jika Dibutuhkan)**:
  - **Caddy** `v2.10+` (`caddy` di Linux/macOS atau `digilh-infra/caddy.exe` di Windows) — menjalankan API & Web di satu domain lokal `https://digilh.local` tanpa mengandalkan `BETTER_AUTH_DOMAIN` lintas subdomain ([digilh-infra/README.md](digilh-infra/README.md))
  - **Node.js** `26` & **npm** (untuk `digilh-sync`)
  - **Flutter SDK** `stable` + Android SDK / Java 21 (untuk `digilh-mobile`)

### 2. Setup Pertama Kali (Infra, API & Web)

1. **Tentukan pengaturan Infra, Port & Domain Lokal terlebih dahulu**:
   - Tentukan port **PostgreSQL** (misal `5432`) serta nama database (`digilh` untuk dev dan `digilh_test` untuk test).
   - Tentukan port **API (`digilh-api`)** dan **Web (`digilh-web`)** yang akan digunakan.
   - *(Opsional, jika memakai Caddy lokal)* Tambahkan entri domain lokal pada file `hosts` (`/etc/hosts` di Linux/macOS atau `C:\Windows\System32\drivers\etc\hosts` di Windows — nama host bebas, misal `127.0.0.1 digilh.local`, yang penting konsisten dengan konfigurasi `.env` selanjutnya) serta **daftarkan/trust sertifikat lokal Caddy** sesuai panduan [digilh-infra/README.md](digilh-infra/README.md) agar aman dan tidak error saat SSR di Node.js/Bun.
2. **Pasang dependensi API dan Web**:
   ```bash
   bun run install:api
   bun run install:web
   ```
3. **Siapkan konfigurasi environment**:
   - Salin `digilh-api/.env.example` ke `digilh-api/.env` dan `digilh-web/.env.example` ke `digilh-web/.env.local`.
   - Sesuaikan `DATABASE_URL`, port API/Web, dan URL API/Web pada kedua file `.env` mengikuti pengaturan pada langkah 1.
   - **Wajib konfigurasi Storage (Cloudflare R2 / S3)** pada `digilh-api/.env` (`API_ENDPOINT_R2`, `ACCESS_KEY_ID_R2`, `SECRET_ACCESS_KEY_R2`, `BUCKET_IMAGES_R2`, `IMAGE_URL_R2`), karena penyimpanan objek ini **wajib** untuk foto presensi, foto profil user, gambar berita, dan lampiran dokumen.
4. **Nyalakan dan migrasi database PostgreSQL**:
   ```bash
   # 1. Nyalakan PostgreSQL:
   #    - Ubuntu/Linux: sudo systemctl start postgresql
   #    - Windows (portable): .\digilh-infra\postgres-ctl.ps1 start

   # 2. Jalankan migrasi skema, ekstensi, constraint, dan trigger
   bun db:api setup --target=dev
   bun db:api setup --target=test

   # 3. (Opsional) Isi data awal (seeding)
   bun db:api seed
   ```
5. **Buka VS Code Multi-Root Workspace**:
   Gunakan **[`digilh.code-workspace`](digilh.code-workspace)** agar konfigurasi Biome, Tailwind CSS, TypeScript, dan Flutter di tiap folder tidak saling bentrok.

### 3. Menjalankan Development Mode

- **Linux / macOS / Windows (Terminal Terpisah dari Root)**:
  ```bash
  bun run dev:api      # Jalankan digilh-api (hot reload)
  bun run dev:web      # Jalankan digilh-web (Next.js dev)
  # (Opsional) Jalankan Caddy reverse proxy:
  # - Linux/macOS: caddy run --config digilh-infra/Caddyfile
  # - Windows:     bun run dev:caddy
  ```
- **Cara Cepat Khusus Windows (Windows Terminal — API + Web + Caddy sekaligus)**:
  ```bat
  dev-wt.bat
  ```

### 4. Menjalankan Production Mode

Untuk menjalankan simulasi atau deployment lokal dalam mode production:

1. **Build API dan Web**:
   ```bash
   bun run build:api    # Build digilh-api (Vercel/Bun output)
   bun run build:web    # Build digilh-web (Next.js production build)
   ```
   *(Catatan: untuk build standalone Bun di `digilh-api`, tersedia juga `bun --cwd digilh-api run build:bun`)*
2. **Jalankan Server Production**:
   ```bash
   bun --cwd digilh-api run start    # Jalankan digilh-api mode production
   bun --cwd digilh-web run start    # Jalankan digilh-web mode production
   ```
   *(Jika memakai reverse proxy lokal, jalankan juga `bun run dev:caddy` dan validasi dengan `bun run check:caddy`)*

### 5. Setup & Menjalankan Mobile / Sync (Opsional)

Jalankan langkah berikut **hanya jika** Anda mengerjakan `digilh-mobile` atau `digilh-sync`:

- **Mobile (`digilh-mobile`)**:
  ```bash
  bun run install:mobile
  bun run check:mobile   # flutter analyze
  bun run test:mobile    # flutter test
  ```
- **Sync (`digilh-sync`)**:
  - Salin `digilh-sync/settings.example.json` ke `digilh-sync/settings.json`.
  ```bash
  bun run install:sync
  bun run dev:sync       # Development mode Electron + Vite
  bun run build:sync     # Production build
  ```

### 6. Skrip Orkestrasi Root

```bash
bun run check:api      # Biome + tsc di digilh-api
bun run check:web      # Biome + tsc di digilh-web
bun run check:caddy    # Validasi digilh-infra/Caddyfile
bun run test:api       # Unit/integration test + coverage digilh-api
bun run check:sync     # (Opsional) Biome check di digilh-sync
bun run check:mobile   # (Opsional) flutter analyze di digilh-mobile
bun run test:mobile    # (Opsional) Unit test digilh-mobile
```

---

## Alur Kerja Git, CI/CD & Deployment

- **Branch Utama (`main`) & `dev` Dilindungi**: **DILARANG keras melakukan commit atau push langsung ke `main` oleh siapa pun** (termasuk admin repo).
- **Alur Branch & PR Wajib**:
  1. Setiap penambahan fitur, perbaikan bug, atau perubahan kode wajib membuat **branch baru** dari `dev` (misal `feat/api-...`, `fix/web-...`, `chore/sync-...`).
  2. Seluruh branch fitur boleh membuat **Pull Request ke `dev`**.
  3. **Hanya branch `dev` (rilis normal) atau `hotfix/*` (bug mendesak production) yang diizinkan membuat Pull Request ke `main`** (dijaga otomatis oleh `pr-router.yml` & `CI Gate`). Setelah `hotfix/*` di-merge ke `main`, wajib segera di-merge kembali ke `dev` (otomatis dibuatkan PR oleh `hotfix-sync.yml`).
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
