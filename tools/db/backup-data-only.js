import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "bun";
import dotenv from "dotenv";

const env = process.env.NODE_ENV || "development";
const envDir = resolve(import.meta.dir, "../../digilh-api");

dotenv.config({ path: resolve(envDir, `.env.${env}.local`) });
dotenv.config({ path: resolve(envDir, `.env.${env}`) });
dotenv.config({ path: resolve(envDir, ".env.local") });
dotenv.config({ path: resolve(envDir, ".env") });

const BACKUP_ROOT_DIR = resolve(process.cwd(), "temp", "backups", "data");
const LATEST_BACKUP_DIR = resolve(BACKUP_ROOT_DIR, "latest");
const DEFAULT_CONCURRENCY = 1;

const parseConcurrency = (args) => {
	const arg = args.find((a) => a.startsWith("--concurrency=") || a.startsWith("-c="))?.split("=")[1];
	const parsed = Number.parseInt(arg ?? "", 10);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_CONCURRENCY;
};

const runWithConcurrency = async (items, concurrency, worker) => {
	const results = new Array(items.length);
	let nextIndex = 0;
	const runners = Array.from(
		{ length: Math.min(concurrency, items.length) },
		async () => {
			while (nextIndex < items.length) {
				const currentIndex = nextIndex++;
				results[currentIndex] = await worker(items[currentIndex], currentIndex);
			}
		},
	);
	await Promise.all(runners);
	return results;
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

const resolvePortablePgBinDir = () => {
	const candidates = [
		resolve(import.meta.dir, "../../digilh-infra/postgres/pgsql/bin"),
		resolve(import.meta.dir, "../../digilh-infra/postgres/bin"),
	];
	for (const dir of candidates) {
		if (
			existsSync(resolve(dir, "pg_dump.exe")) &&
			existsSync(resolve(dir, "psql.exe"))
		) {
			return dir;
		}
	}
	return null;
};

const detectPgToolRunner = () => {
	const portableBinDir = resolvePortablePgBinDir();
	if (portableBinDir) return { mode: "portable", binDir: portableBinDir };
	if (
		spawnSync("pg_dump", ["--version"], { stdio: "ignore" }).status === 0 &&
		spawnSync("psql", ["--version"], { stdio: "ignore" }).status === 0
	) {
		return { mode: "local" };
	}
	throw new Error(
		"pg_dump/psql tidak ditemukan di digilh-infra/postgres atau PATH lokal.",
	);
};

const getBinPath = (runner, binName) =>
	runner.mode === "portable"
		? resolve(runner.binDir, `${binName}.exe`)
		: binName;

const listPublicTables = async (runner, backupDbUrl) => {
	const psqlBin = getBinPath(runner, "psql");
	const proc = spawn(
		[
			psqlBin,
			"-Atc",
			"SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;",
			backupDbUrl,
		],
		{ stdout: "pipe", stderr: "pipe" },
	);
	const [stdoutText, stderrText, exitCode] = await Promise.all([
		new Response(proc.stdout).text(),
		new Response(proc.stderr).text(),
		proc.exited,
	]);

	if (exitCode !== 0) {
		console.error("\u274C Gagal mengambil daftar tabel:", stderrText.trim());
		process.exit(1);
	}

	return stdoutText
		.split(/\r?\n/)
		.map((t) => t.trim())
		.filter(Boolean);
};

const dumpTableData = async (runner, backupDbUrl, tableName, outDir) => {
	const pgDumpBin = getBinPath(runner, "pg_dump");
	const proc = spawn(
		[
			pgDumpBin,
			"--no-owner",
			"--no-privileges",
			"--data-only",
			"--disable-triggers",
			`--table=public.${tableName}`,
			backupDbUrl,
		],
		{ stdout: "pipe", stderr: "pipe" },
	);
	const [stdoutText, stderrText, exitCode] = await Promise.all([
		new Response(proc.stdout).text(),
		new Response(proc.stderr).text(),
		proc.exited,
	]);

	if (exitCode !== 0) {
		console.error(
			`\u274C pg_dump gagal untuk tabel ${tableName}:`,
			stderrText.trim(),
		);
		process.exit(1);
	}

	const filePath = resolve(outDir, `${tableName}.sql`);
	await Bun.write(filePath, stdoutText);
	return Buffer.byteLength(stdoutText, "utf-8");
};

const run = async () => {
	const args = process.argv.slice(2);
	const concurrency = parseConcurrency(args);
	const backupDbUrl = process.env.DB_URL_BACKUP;
	if (!backupDbUrl) {
		console.error("\u274C Error: DB_URL_BACKUP belum disetel di .env.");
		process.exit(1);
	}

	const runner = detectPgToolRunner();
	console.info(
		`\uD83D\uDCE1 Mengambil daftar tabel dari DB (${maskDbUrl(backupDbUrl)})...`,
	);
	console.info(`   Runner      : ${runner.mode}`);
	console.info(`   Concurrency : ${concurrency}`);

	const tables = await listPublicTables(runner, backupDbUrl);
	if (tables.length === 0) {
		console.warn("\u26A0\uFE0F Tidak ada tabel di schema public.");
		return;
	}

	const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
	const backupDir = resolve(BACKUP_ROOT_DIR, timestamp);
	mkdirSync(backupDir, { recursive: true });

	let totalBytes = 0;
	await runWithConcurrency(tables, concurrency, async (table) => {
		const bytes = await dumpTableData(runner, backupDbUrl, table, backupDir);
		totalBytes += bytes;
		console.info(`   - ${table}.sql (${(bytes / 1024).toFixed(2)} KB)`);
	});

	if (existsSync(LATEST_BACKUP_DIR)) {
		rmSync(LATEST_BACKUP_DIR, { recursive: true, force: true });
	}
	cpSync(backupDir, LATEST_BACKUP_DIR, { recursive: true });

	console.info(
		`\n\u2705 Backup data per tabel selesai (${tables.length} tabel, ${(totalBytes / 1024).toFixed(2)} KB):`,
	);
	console.info(`   - ${backupDir}`);
	console.info(`   - ${LATEST_BACKUP_DIR}`);
};

run().catch((err) => {
	console.error(
		"\u274C Terjadi kesalahan:",
		err instanceof Error ? err.message : err,
	);
	process.exit(1);
});
