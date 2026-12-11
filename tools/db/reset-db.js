import { resolve } from "node:path";
import dotenv from "../../digilh-api/node_modules/dotenv";
import postgres from "../../digilh-api/node_modules/postgres";

const env = process.env.NODE_ENV || "development";
const envDir = resolve(import.meta.dir, "../../digilh-api");

// 1. Muat file spesifik sesuai NODE_ENV (prioritas tertinggi)
dotenv.config({ path: resolve(envDir, `.env.${env}.local`) });
dotenv.config({ path: resolve(envDir, `.env.${env}`) });

// 2. Muat .env.local jika ada (opsional)
dotenv.config({ path: resolve(envDir, ".env.local") });

// 3. Muat .env utama sebagai fallback default
dotenv.config({ path: resolve(envDir, ".env") });

const DB_URL_RESET = process.env.DB_URL_RESET;

const isManagedCloudUrl = (url) => {
	const lower = url.toLowerCase();
	return lower.includes("neon.tech") || lower.includes("db.prisma.io");
};

const maskDbUrl = (rawUrl) => {
	try {
		const parsed = new URL(rawUrl);
		const dbName = parsed.pathname.replace(/^\//, "");
		return `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}/${dbName}`;
	} catch {
		return "<redacted-db-url>";
	}
};

const dropAllObjects = async (dbUrl) => {
	const sql = postgres(dbUrl, { max: 1, onnotice: () => { } });
	const dbName = sql.options.database;

	try {
		console.info(
			`🧹 Menghapus seluruh view, tabel, enum, dan schema drizzle pada ${dbName} (${maskDbUrl(dbUrl)})...`,
		);
		await sql`
			DO $$ DECLARE
				r RECORD;
			BEGIN
				FOR r IN (
					SELECT v.viewname
					FROM pg_views v
					JOIN pg_class c ON c.relname = v.viewname
					JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = v.schemaname
					LEFT JOIN pg_depend d ON d.objid = c.oid AND d.deptype = 'e'
					WHERE v.schemaname = 'public'
						AND v.viewname NOT LIKE 'pg_stat_statements%'
						AND d.objid IS NULL
				) LOOP
					EXECUTE 'DROP VIEW IF EXISTS public.' || quote_ident(r.viewname) || ' CASCADE';
				END LOOP;

				FOR r IN (
					SELECT t.tablename
					FROM pg_tables t
					JOIN pg_class c ON c.relname = t.tablename
					JOIN pg_namespace n ON n.oid = c.relnamespace AND n.nspname = t.schemaname
					LEFT JOIN pg_depend d ON d.objid = c.oid AND d.deptype = 'e'
					WHERE t.schemaname = 'public'
						AND t.tablename NOT LIKE 'pg_stat_statements%'
						AND d.objid IS NULL
				) LOOP
					EXECUTE 'DROP TABLE IF EXISTS public.' || quote_ident(r.tablename) || ' CASCADE';
				END LOOP;

				FOR r IN (
					SELECT t.typname
					FROM pg_type t
					JOIN pg_namespace n ON t.typnamespace = n.oid
					LEFT JOIN pg_depend d ON d.objid = t.oid AND d.deptype = 'e'
					WHERE n.nspname = 'public' AND t.typtype = 'e' AND d.objid IS NULL
				) LOOP
					EXECUTE 'DROP TYPE IF EXISTS public.' || quote_ident(r.typname) || ' CASCADE';
				END LOOP;
			END $$;
		`;
		await sql`DROP TABLE IF EXISTS "__drizzle_migrations" CASCADE`;
		await sql`DROP SCHEMA IF EXISTS drizzle CASCADE`;
		console.info(
			`   ✅ Seluruh data dan tabel pada DB: ${dbName} berhasil dihapus.`,
		);
	} finally {
		await sql.end();
	}
};

const runResetDb = async () => {
	if (process.env.NODE_ENV === "production") {
		console.error(
			"❌ Keamanan: reset-db DILARANG dijalankan saat NODE_ENV=production!",
		);
		process.exit(1);
	}

	const args = process.argv.slice(2);
	const confirmed = args.includes("--confirm") || args.includes("--yes");
	const forceCloud = args.includes("--force-cloud");


	if (!confirmed) {
		console.error(
			"❌ Konfirmasi diperlukan! Perintah ini akan MENGHAPUS SELURUH DATA & TABEL.",
		);
		console.info("   Jalankan ulang dengan --confirm, contoh:");
		console.info(
			`   bun run scripts/db/reset-db.js --confirm`,
		);
		process.exit(1);
	}


	if (!DB_URL_RESET) {
		console.error(
			"❌ Error: DB_URL_RESET belum disetel di variabel lingkungan (.env)!",
		);
		process.exit(1);
	}

	if (isManagedCloudUrl(DB_URL_RESET) && !forceCloud) {
		console.error(
			`❌ Keamanan: DB_URL_RESET  mengarah ke Cloud DB (${maskDbUrl(DB_URL_RESET)}). Tambahkan --force-cloud jika benar-benar ingin menghapusnya.`,
		);
		process.exit(1);
	}
	await dropAllObjects(DB_URL_RESET);
};

runResetDb().catch((err) => {
	console.error(
		"❌ Gagal mereset database:",
		err instanceof Error ? err.message : err,
	);
	process.exit(1);
});
