# DigiLH Infrastructure (`digilh-infra`)

> Bagian dari monorepo **[DigiLH](../README.md)**. Untuk gambaran keseluruhan workspace, lihat [README.md root](../README.md).

Folder ini berisi konfigurasi reverse proxy lokal menggunakan **Caddy** ([Caddyfile](Caddyfile)) agar backend `digilh-api`, frontend `digilh-web`, dan cookie sesi/HTTPS lokal berjalan pada satu domain terpadu `https://digilh.local`.

[![Caddy](https://img.shields.io/badge/Caddy-1F88C0?style=flat-square&logo=caddy&logoColor=white)](https://caddyserver.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

---

## Routing pada `Caddyfile`

| Alamat Akses | Target Backend / Frontend | Fungsi |
| --- | --- | --- |
| `https://digilh.local` | `/api/*`, `/doc`, `/docs/*`, `/reference` → API lokal (`:5000`); sisanya → Web lokal (`:3000`) | Domain pengembangan utama dengan HTTPS lokal (`tls internal`) |
| `:5050` | API lokal (`:5000`) | Proxy langsung ke API lokal |
| `:5151` | Web lokal (`:3000`) | Proxy langsung ke Web lokal |

*(Catatan: di [Caddyfile](Caddyfile), upstream dapat mengarah ke `127.0.0.1` / `localhost` secara langsung di Windows maupun Linux; jika tertulis `host.docker.internal`, sesuaikan ke `127.0.0.1` bila tidak memakai Docker.)*

---

## Panduan Unduh & Pemasangan `caddy.exe`

File binary `digilh-infra/caddy.exe` (46+ MB) **dikecualikan dari Git** (`.gitignore`) agar repository monorepo tetap ringan. Pasang Caddy secara lokal sebelum menjalankan [../dev-wt.bat](../dev-wt.bat):

### Cara 1 — Unduh Binary Resmi Langsung ke `digilh-infra/caddy.exe` (Direkomendasikan untuk `dev-wt.bat`)

1. Buka halaman rilis resmi Caddy: [github.com/caddyserver/caddy/releases](https://github.com/caddyserver/caddy/releases) (versi yang diuji pada workspace ini: **`v2.10.2`** atau terbaru).
2. Unduh arsip `caddy_<versi>_windows_amd64.zip`.
3. Ekstrak file `caddy.exe` ke dalam folder `digilh-infra/` sehingga path-nya menjadi `digilh-infra/caddy.exe`.

Atau melalui **PowerShell** (dari root repo `DigiLH`):

```powershell
Invoke-WebRequest -Uri "https://github.com/caddyserver/caddy/releases/download/v2.10.2/caddy_2.10.2_windows_amd64.zip" -OutFile "caddy.zip"
Expand-Archive -Path "caddy.zip" -DestinationPath "digilh-infra\tmp-caddy" -Force
Move-Item -Path "digilh-infra\tmp-caddy\caddy.exe" -Destination "digilh-infra\caddy.exe" -Force
Remove-Item "caddy.zip", "digilh-infra\tmp-caddy" -Recurse -Force
```

### Cara 2 — Menggunakan `winget` (Alternatif Global)

```powershell
winget install CaddyServer.Caddy
```

*(Jika memakai instalasi global tanpa menempatkan file di `digilh-infra/caddy.exe`, pastikan `caddy.exe` berada di `PATH` atau salin ke `digilh-infra/caddy.exe` agar skrip `dev-wt.bat` langsung menemukannya.)*

---

## Konfigurasi `hosts` & Menjalankan Lokal

1. Tambahkan entri domain lokal di `C:\Windows\System32\drivers\etc\hosts` (buka editor sebagai Administrator):
   ```text
   127.0.0.1 digilh.local
   ```
2. Validasi konfigurasi Caddyfile:
   ```powershell
   .\digilh-infra\caddy.exe validate --config .\digilh-infra\Caddyfile
   ```
3. Jalankan reverse proxy secara manual atau bersamaan dengan API & Web melalui [../dev-wt.bat](../dev-wt.bat):
   ```powershell
   .\digilh-infra\caddy.exe run --config .\digilh-infra\Caddyfile
   ```
4. Saat pertama kali menjalankan `tls internal`, izinkan prompt UAC Windows jika Caddy meminta instalasi *Caddy Local Authority Root Certificate* ke Windows Trust Store agar `https://digilh.local` dipercaya oleh browser.
5. Jika SSR Next.js (`digilh-web`) memanggil `https://digilh.local` dan muncul error `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`, tambahkan `NODE_EXTRA_CA_CERTS` pada `digilh-web/.env` dengan **forward slash (`/`)** agar `\r` tidak terbaca sebagai *escape sequence*:
   ```env
   NODE_EXTRA_CA_CERTS="C:/Users/<USER>/AppData/Roaming/Caddy/pki/authorities/local/root.crt"
   ```

---

## PostgreSQL Portable (Development & Testing)

Selain Caddy, folder `digilh-infra/` menyediakan pengelola PostgreSQL portable berbasis binary lokal ([postgres-ctl.ps1](postgres-ctl.ps1)) agar database hanya berjalan saat sesi development/testing tanpa perlu menginstal service Windows global.

### Struktur Direktori (`digilh-infra/postgres/`)

Direktori `digilh-infra/postgres/` **dikecualikan dari Git** (`.gitignore`). Ekstrak arsip binary PostgreSQL ke dalamnya dengan salah satu struktur berikut:

- `digilh-infra/postgres/bin/pg_ctl.exe` (ekstrak langsung), atau
- `digilh-infra/postgres/pgsql/bin/pg_ctl.exe` (hasil ekstrak bawaan arsip resmi PostgreSQL Windows zip).

Data cluster dan log akan otomatis dibuat di:

- `digilh-infra/postgres/data/` — direktori cluster PostgreSQL (`PGDATA`)
- `digilh-infra/postgres/logs/postgres.log` — file log server lokal

### Perintah Kontrol (`postgres-ctl.ps1`)

Jalankan dari root repository `DigiLH` menggunakan PowerShell:

```powershell
# 1. Inisialisasi cluster (otomatis dipanggil saat 'start' jika data/ belum ada)
.\digilh-infra\postgres-ctl.ps1 init

# 2. Menyalakan PostgreSQL lokal pada 127.0.0.1:5432
.\digilh-infra\postgres-ctl.ps1 start

# 3. Mengecek status server
.\digilh-infra\postgres-ctl.ps1 status

# 4. Masuk ke shell psql (default database: postgres)
.\digilh-infra\postgres-ctl.ps1 psql -Database digilh

# 5. Menghentikan PostgreSQL lokal
.\digilh-infra\postgres-ctl.ps1 stop
```

Opsi tambahan yang tersedia: `-Port <port>` (default `5432`), `-User <user>` (default `admin`), `-Password <pass>` (default `admin`), dan `-Database <db>`.

> **Catatan Keamanan:** Kredensial default `admin:admin` pada `postgres-ctl.ps1` **hanya** untuk development dan testing lokal sesuai template [../digilh-api/.env.example](../digilh-api/.env.example) dan [../digilh-api/.env.test](../digilh-api/.env.test).

### Inisialisasi Database `digilh` & `digilh_test`

1. Pastikan `digilh-api/.env` mengarah ke PostgreSQL lokal (atau sesuaikan `DB_URL`, `DB_URL_DEFAULT`, `DB_URL_TEST`):
   ```env
   DB_URL="postgresql://admin:admin@127.0.0.1:5432/digilh"
   DB_URL_DEFAULT="postgresql://admin:admin@127.0.0.1:5432/postgres"
   DB_URL_TEST="postgresql://admin:admin@127.0.0.1:5432/digilh_test"
   ```
2. Pastikan PostgreSQL portable sedang berjalan (`.\digilh-infra\postgres-ctl.ps1 start`).
3. Jalankan skrip setup database dari root monorepo:
   ```powershell
   # Menyiapkan database dev & test lokal
   bun run --cwd digilh-api scripts/db/setup-postgrees.ts

   # Atau hanya database test
   bun run --cwd digilh-api scripts/db/setup-postgrees.ts --target=test
   ```
4. Jalankan test suite API:
   ```powershell
   bun run --cwd digilh-api test:ci
   ```

---

## Panduan PostgreSQL Self-Hosted (Production)

Jika DigiLH dijalankan pada server sendiri (*self-hosted production*), **jangan** menggunakan skrip `postgres-ctl.ps1` maupun kredensial default development (`admin:admin`). Gunakan konfigurasi terpisah dengan standar berikut:

### 1. Service OS & Penyimpanan Data

- **Linux (Ubuntu/Debian/RHEL)**: Instal paket resmi PostgreSQL (`postgresql`) dan kelola melalui `systemd` (`systemctl enable --now postgresql`), simpan `PGDATA` pada partisi/volume dedicated dengan backup otomatis.
- **Windows Server**: Daftarkan instance sebagai Windows Service menggunakan `pg_ctl.exe register -N "DigiLH-PostgreSQL" -D "D:\data\digilh-pg"` agar otomatis berjalan saat server reboot.

### 2. Keamanan & Akses Jaringan

- **Role Aplikasi Non-Superuser**: Buat user khusus aplikasi dengan password acak kuat (minimal 24+ karakter) dan batasi hak akses hanya pada database produksi (`digilh_prod`), bukan role `postgres` atau `admin` superuser.
  ```sql
  CREATE ROLE digilh_app WITH LOGIN PASSWORD 'GANTI_PASSWORD_KUAT';
  CREATE DATABASE digilh_prod OWNER digilh_app;
  ```
- **Autentikasi & TLS (`pg_hba.conf` & `postgresql.conf`)**:
  - Wajib gunakan `scram-sha-256` di `pg_hba.conf` (hindari `trust` dan `md5`).
  - Aktifkan `ssl = on` dengan sertifikat TLS valid apabila koneksi database melewati jaringan antar-server.
  - Set `listen_addresses = '127.0.0.1'` jika API dan DB berada di mesin yang sama, atau batasi hanya ke IP internal/private network dan kunci port `5432` lewat firewall OS (`ufw` / `Windows Defender Firewall`).

### 3. Tuning Dasar & Logging (`postgresql.conf`)

Sesuaikan alokasi memori dengan kapasitas RAM server (contoh untuk server 8 GB RAM dedicated/semi-dedicated):

```ini
listen_addresses = '127.0.0.1'
port = 5432
max_connections = 100
shared_buffers = 2GB
effective_cache_size = 6GB
work_mem = 16MB
maintenance_work_mem = 256MB
logging_collector = on
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d.log'
log_min_duration_statement = 500
```

### 4. Migrasi Skema & Ekstensi di Production

- Gunakan migrasi terkontrol (bukan `drizzle-kit push` langsung tanpa review):
  ```powershell
  bun run --cwd digilh-api db migrate
  ```
- Pastikan ekstensi (`pg_trgm`, `btree_gist`, `uuidv7`) serta constraint/trigger terpasang dengan aman melalui:
  ```powershell
  bun run --cwd digilh-api scripts/db/setup-postgrees.ts --target=dev --only-triggers
  ```
  *(Pastikan `DB_URL` pada environment production sudah mengarah ke database produksi sebelum menjalankan perintah di atas.)*

### 5. Backup & Uji Restore Berkala

- Jadwalkan backup harian terkompresi menggunakan `pg_dump` (cron / Windows Task Scheduler):
  ```bash
  pg_dump -h 127.0.0.1 -U digilh_app -Fc -f "/var/backups/digilh/digilh_$(date +%F).dump" digilh_prod
  ```
- Simpan salinan backup di lokasi terpisah (off-site / object storage) dan lakukan uji `pg_restore` secara berkala ke database staging untuk memastikan backup valid.
