# DigiLH Web (Frontend)

> Bagian dari monorepo **[DigiLH](../README.md)**. Untuk matriks status fitur lengkap lintas aplikasi dan panduan alur Git monorepo, lihat [README.md root](../README.md).

Aplikasi web resmi dan dashboard administrasi **DigiLH** berbasis **Next.js (App Router) + React + Tailwind CSS + Shadcn UI + TanStack Query** dengan arsitektur **Feature-Driven**.

---

## Fitur Khusus `digilh-web`

- **Portal Publik (`src/app/(guest)/`)**: Landing page profil instansi, berita Tiptap (`/berita`), program kegiatan (`/program`), repositori dokumen (`/documents`), dan pelaporan pengaduan masyarakat (`/lapor` dengan peta Leaflet & QR Code tracking).
- **Sistem & Keamanan (`sistem/`)**: Login/lupa kata sandi Better Auth, RBAC guard (`auth-access.ts`), manajemen user & role, profil organisasi, command palette pencarian global, dan dashboard pegawai + tautan app mobile.
- **Administrasi Umum & Presensi (`umum/`)**: Pegawai, SKPD, Pangkat/Golongan, Klasifikasi Surat, Kop Surat, Penomoran, Surat Keluar, Surat Masuk + Cetak Lembar Disposisi, SPT/SPD Perjalanan Dinas (termasuk `.docx` ST SRIKANDI & Laporan PD serta Rekapitulasi PD), Buku Agenda, serta Presensi Geofencing Leaflet + Laporan Excel.
- **Perencanaan & Keuangan (`perencanaan/`, `keuangan/`)**: Akun, Tahapan, Jadwal RKA, TAPD, Satuan, Standar Harga, Sumber Dana, RKA SKPD/Sub Kegiatan/Rincian/Pendapatan, Laporan RAK & SPJ Fungsional + generator Excel berbasis Web Worker.
- **Layanan Publik & Laboratorium (`layanan/`)**: Pengelolaan berita, FAQ, dokumen, kinerja, verifikasi & tindak lanjut pengaduan, serta pengujian Laboratorium Lingkungan Hidup + cetak `.docx` LHU.

---

## Teknologi & Struktur Folder

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38BDF8?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Bun](https://img.shields.io/badge/Bun-F472B6?style=flat-square&logo=bun&logoColor=white)](https://bun.sh/)
[![Biome](https://img.shields.io/badge/Biome-60A5FA?style=flat-square&logo=biome&logoColor=white)](https://biomejs.dev/)
[![Shadcn UI](https://img.shields.io/badge/Shadcn_UI-000000?style=flat-square)](https://ui.shadcn.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white)](https://tanstack.com/query/latest)

| Komponen               | Teknologi                                                      |
| ---------------------- | -------------------------------------------------------------- |
| Framework & UI         | Next.js, React, Tailwind CSS, Shadcn UI + Base UI              |
| State, Form & Validasi | TanStack Query, React Hook Form, Zod (`zod/mini`)              |
| Peta, Editor & Dokumen | Leaflet + Turf.js, Tiptap, ExcelJS + Web Worker, Docxtemplater |
| Runtime & Quality      | Bun, TypeScript, Biome                                         |

```text
digilh-web/src/
├── app/
│   ├── (guest)/             # Halaman publik (landing, berita, documents, lapor, program, auth)
│   └── (protected)/         # Dashboard terproteksi (auth, dashboard, keuangan, layanan, perencanaan, profile, sistem, umum)
├── features/                # Modul feature-driven (components/, constants.ts, hooks.ts, schema.ts, service.ts, types.ts, actions.ts)
├── shared/                  # Komponen reusable, api-client, config (app-config.ts, navigation-config.ts), hooks, utils
└── proxy.ts                 # Next.js 16 proxy proteksi rute & sesi cookie
```

> [!NOTE]
> Konfigurasi identitas instansi dan white-labeling publik terpusat di [config.json](config.json) dan [src/shared/config/app-config.ts](src/shared/config/app-config.ts). Template dokumen Word tersimpan di `public/template/`.

---

## Quick Start Lokal & Environment

```bash
cd digilh-web
bun install
cp .env.example .env.local
bun run dev
```

Variabel inti pada `.env.local`:

| Variabel                                                                                                | Keterangan                                                        |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `NEXT_API_URL`                                                                                          | Endpoint backend API untuk SSR (contoh: `http://localhost:5000/`) |
| `NEXT_PUBLIC_API_URL`                                                                                   | Endpoint backend API untuk client-side                            |
| `NEXT_PUBLIC_APP_URL`                                                                                   | URL frontend aplikasi                                             |
| `NEXT_DEV_ORIGINS`                                                                                      | Origin pengembangan lokal tambahan (contoh: `digilh.local`)       |
| `SESSION_TOKEN_NAME`                                                                                    | Nama cookie sesi Better Auth (`digilh-session-token`)             |
| `BUCKET_IMAGES_R2`, `API_ENDPOINT_R2`, `ACCESS_KEY_ID_R2`, `SECRET_ACCESS_KEY_R2`, `NEXT_PUBLIC_URL_R2` | Konfigurasi penyimpanan objek Cloudflare R2 / S3                  |

### Perintah CLI

| Perintah        | Fungsi                                                       |
| --------------- | ------------------------------------------------------------ |
| `bun run dev`   | Server development (`bun --bun next dev`)                    |
| `bun run build` | Build produksi Next.js                                       |
| `bun run start` | Menjalankan hasil build produksi                             |
| `bun run check` | Menjalankan Biome (`biome check --write .`) & `tsc --noEmit` |

_(Opsional Docker: `docker compose up -d` menggunakan `docker-compose.yml` pada folder ini dengan external network `web_network`.)_

---

## Referensi Internal

- Panduan Admin Presensi: [docs/Panduan_Admin_Presensi.md](docs/Panduan_Admin_Presensi.md)
- Panduan Kontribusi Web: [CONTRIBUTING.md](CONTRIBUTING.md)
- Aturan Agen AI Web: [AGENTS.md](AGENTS.md) & [`.agents/rules/`](.agents/rules/)
