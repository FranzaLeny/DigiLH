DIGILH MONOREPO — AI AGENT & WORKSPACE GUIDE

1. WORKSPACE MAP

- Monorepo Root: `.` (README global: `README.md`, dokumentasi & analisis lintas app: `docs/`, script lokal non-setup/non-runtime gitignored: `scripts/`, daftar issue lokal/gitignored: `issues/`)
- `digilh-api/`: Backend REST API (Bun `1.4.5`, Hono, Drizzle ORM, PostgreSQL 18, Biome `2.6.10`) -> Baca `digilh-api/AGENTS.md` & `digilh-api/.agents/rules/`
- `digilh-web/`: Portal Web & Admin Dashboard (Bun `1.4.5`, Next.js 16, React 19, Tailwind CSS v4, Shadcn UI, Biome `2.6.10`) -> Baca `digilh-web/AGENTS.md` & `digilh-web/.agents/rules/`
- `digilh-mobile/`: Aplikasi Presensi Android (Flutter `stable`, Riverpod, GoRouter, Dio, `sqflite`) -> Baca `digilh-mobile/AGENTS.md` & `digilh-mobile/.agents/rules/`
- `digilh-sync/`: Desktop Scraper & Sync SIPD (Electron 45, Vite 8, React 19, Drizzle + `@libsql/client`, Biome `2.6.4`) -> Baca `digilh-sync/AGENTS.md` & `digilh-sync/.agents/rules/`
- `digilh-infra/`: Reverse proxy lokal (`Caddyfile` untuk `https://digilh.local`) -> Baca `digilh-infra/README.md`

2. GLOBAL AGENT RULES (WAJIB DIBACA)

- `.agents/rules/language.rules.md` — Kebijakan Bahasa Indonesia & integritas identifier kode
- `.agents/rules/git-conventions.rules.md` — Proteksi `main` (nol commit langsung), wajib branch baru → PR ke `dev`, serta `dev` atau `hotfix/*` → PR ke `main` (wajib back-merge ke `dev`)
- `.agents/rules/monorepo-boundaries.rules.md` — Isolasi antar aplikasi & koordinasi kontrak lintas proyek
- `.agents/rules/issues-and-planning.rules.md` — Satu-satunya standar global penulisan issues & rencana teknis lintas aplikasi pada folder lokal `/issues/` (gitignored)

3. CROSS-APP CONTRACT MANDATES

- Sebelum mengubah kode di subfolder mana pun, WAJIB membaca `AGENTS.md` dan seluruh `.agents/rules/*` milik subfolder target.
- Perubahan endpoint, status HTTP, error shape, atau skema payload di `digilh-api` WAJIB dicek dampaknya terhadap:
  - `digilh-web/src/features/`
  - `digilh-mobile/lib/services/` & `digilh-mobile/lib/data/models/`
  - `digilh-sync/electron/fetchers/api/` & `digilh-sync/shared/types/api/`
- Better Auth API Key `configId` di seluruh ekosistem (`digilh-api`, `digilh-mobile`, `digilh-sync`) distandardisasi menggunakan `'digilh'`.
- Perubahan skema/route di `digilh-api` wajib disertai pembaruan dokumentasi Markdown/JSON dan `bun run openapi`.
- Jika menambah/mengubah variabel environment atau dependensi deploy, perbarui juga catatan/template terkait tanpa pernah menaruh rahasia di Git.

4. ESSENTIAL MONOREPO CHECKS

- `digilh-api`: `bun --cwd digilh-api run check` dan `bun --cwd digilh-api run test:ci`
- `digilh-web`: `bun --cwd digilh-web run check` dan `bun --cwd digilh-web run build`
- `digilh-mobile`: `flutter analyze` dan `flutter test` (di `digilh-mobile/`)
- `digilh-sync`: `npx biome check .` dan `npm run build` (di `digilh-sync/`)
- `digilh-infra`: `digilh-infra/caddy.exe validate --config digilh-infra/Caddyfile`

5. STANDARD FOLDER BUILD, OUTPUT & TEST

- Build & Output:
  - Aplikasi JS/TS (`digilh-api`, `digilh-sync`): wajib memakai `dist/` (`digilh-sync` memisahkan `dist/bundle/` dan `dist/release/`).
  - Pengecualian framework: `digilh-web` memakai `.next/` (Next.js/Vercel) dan `digilh-mobile` memakai `build/` (Flutter SDK).
- Test & Coverage:
  - Aplikasi JS/TS (`digilh-api`, `digilh-web`, `digilh-sync`): memakai `__tests__/` dan `coverage/`.
  - `digilh-mobile`: memakai `test/` (konvensi Flutter SDK).
