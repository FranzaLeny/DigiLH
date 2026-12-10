# DigiLH Infrastructure (`digilh-infra`)

> Bagian dari monorepo **[DigiLH](../README.md)**. Untuk gambaran keseluruhan workspace, lihat [README.md root](../README.md).

Folder ini berisi konfigurasi reverse proxy lokal menggunakan **Caddy** ([Caddyfile](Caddyfile)) agar backend `digilh-api`, frontend `digilh-web`, dan cookie sesi/HTTPS lokal berjalan pada satu domain terpadu `https://digilh.local`.

---

## Routing pada `Caddyfile`

| Alamat Akses | Target Backend / Frontend | Fungsi |
| --- | --- | --- |
| `https://digilh.local` | `/api/*`, `/doc`, `/docs/*`, `/reference` → `host.docker.internal:5000`; sisanya → `host.docker.internal:3000` | Domain pengembangan utama dengan HTTPS lokal (`tls internal`) |
| `:5050` | `host.docker.internal:5000` | Proxy langsung ke API lokal |
| `:5151` | `host.docker.internal:3000` | Proxy langsung ke Web lokal |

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
4. Saat pertama kali menjalankan `tls internal`, izinkan prompt UAC Windows jika Caddy meminta instalasi *Caddy Local Authority Root Certificate* ke Windows Trust Store agar `https://digilh.local` dipercaya oleh browser dan Node/Bun.
