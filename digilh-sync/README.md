# DigiLH Sync

> Bagian dari monorepo **[DigiLH](../README.md)**. Untuk matriks status fitur lengkap lintas aplikasi dan panduan alur Git monorepo, lihat [README.md root](../README.md).

Aplikasi desktop berbasis **Electron + React + TypeScript + SQLite (Drizzle ORM + `@libsql/client`)** (`appId: id.my.dlhlembata.digilh-sync`, `productName: DigiLH Sync`) untuk melakukan scraping, staging lokal di `digilh_sync.db`, komparasi, dan sinkronisasi data **SIPD-RI (Perencanaan)** serta **SIPD-Peta (Keuangan)** ke backend `digilh-api`.

---

## Fitur Khusus `digilh-sync`

- **Auth SIPD-RI & SIPD-Peta**: Browser-based session capture untuk SIPD-RI (`X-Api-Key` / JWT) dan autentikasi + captcha pre-login untuk SIPD-Peta.
- **Fetcher & Staging SQLite (`digilh_sync.db`)**:
  - **Sudah tersedia (SIPD-RI)**: Tahapan, Bidang Urusan, Akun Rekening, Sumber Dana, Satuan, Standar Harga (SSH/HSPK/ASB/SBU), SKPD, RKA Pendapatan, RKA Sub Kegiatan, RKA Rincian Belanja.
  - **Dalam backlog / belum lengkap**: Modul SIPD-RI lanjutan (Lokasi, Setup Unit/Jadwal, RKA SKPD, RKA Kegiatan, Metadata/Subs/Ket Sub Kegiatan, Pembiayaan, Laporan RKA), seluruh modul SIPD-Peta (`stgPetaJadwal`, `stgPetaSkpd`, `stgPetaDpa`, `stgPetaRak`, `stgPetaSpj`), Comparator Engine, Push Sync Engine ke `digilh-api`, Diff Viewer UI, dan flag delete/force sync.

*(Daftar rinci backlog berada di [../issues/sync-todo-list.md](../issues/sync-todo-list.md) dan [../issues/sync-todo-list-peta.md](../issues/sync-todo-list-peta.md).)*

---

## Teknologi & Struktur Folder

[![Electron](https://img.shields.io/badge/Electron-47848F?style=flat-square&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38BDF8?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=flat-square&logo=drizzle&logoColor=black)](https://orm.drizzle.team/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Biome](https://img.shields.io/badge/Biome-60A5FA?style=flat-square&logo=biome&logoColor=white)](https://biomejs.dev/)

## Arsitektur & Struktur Folder

```text
React Renderer (src/) ──window.electronIPC──► Electron Main (electron/main.ts)
                                                 ├── Services + SQLite Staging (electron/services/, electron/db/)
                                                 └── HTTP Fetchers murni (electron/fetchers/ -> SIPD & DigiLH API)
```

```text
digilh-sync/
├── electron/        # Main process, preload bridge, browser auth, Drizzle SQLite schema, fetchers & services
├── src/             # React UI (pages, hooks, layouts, shadcn/ui + Tailwind CSS v4)
├── shared/          # Shared TypeScript types (sipd-perencanaan, sipd-penatausahaan, api, global.d.ts)
├── drizzle/         # Migrasi SQLite
└── scripts/         # Utilitas CLI database (bun scripts/db.ts)
```

---

## Quick Start Lokal & Perintah Utama

```bash
cd digilh-sync
npm install
cp settings.example.json settings.json
```

Sesuaikan parameter pada `settings.json` (`id_daerah`, URL target, `batch_size`, atau kredensial lokal — file ini otomatis di-gitignore bersama `digilh_sync.db`).

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan aplikasi Electron dalam mode pengembangan (`electron-vite dev`) |
| `npm run build` | Mem-build bundle main, preload, dan renderer (`electron-vite build`) |
| `npm run build:win` / `build:portable` | Mem-build installer / portable Windows via `electron-builder` |
| `npx biome check .` | Linting dan pemeriksaan format kode dengan Biome |
| `npm run tsc:check` | Typecheck TypeScript (`tsc --noEmit`) |
| `npm run db` | Menjalankan utility database (`bun scripts/db.ts`) |

> [!NOTE]
> Saat ini masih terdapat 2 error TypeScript pre-existing pada tipe `sipdId` di `sub-giat-output.ts` dan `sub-giat-tag.ts` yang perlu diselesaikan pada branch terpisah sebelum `tsc --noEmit` dibuat blocking di CI.

---

## Referensi Internal

- Aturan Agen AI Sync: [AGENTS.md](AGENTS.md) & [`.agents/rules/`](.agents/rules/)
