import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "bun";
import dotenv from "dotenv";

const env = process.env.NODE_ENV || "development";
const envDir = resolve(import.meta.dir, "../../digilh-api");

dotenv.config({ path: resolve(envDir, `.env.${env}.local`) });
dotenv.config({ path: resolve(envDir, `.env.${env}`) });
dotenv.config({ path: resolve(envDir, ".env.local") });
dotenv.config({ path: resolve(envDir, ".env") });

const BACKUP_DIR = resolve(process.cwd(), "temp", "backups");
const LATEST_BACKUP_PATH = resolve(BACKUP_DIR, "latest.sql");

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
		if (existsSync(resolve(dir, "pg_dump.exe"))) return dir;
	}
	return null;
};

const detectPgDumpRunner = () => {
	const portableBinDir = resolvePortablePgBinDir();
	if (portableBinDir) return { mode: "portable", binDir: portableBinDir };
	if (spawnSync("pg_dump", ["--version"], { stdio: "ignore" }).status === 0) {
		return { mode: "local" };
	}
	throw new Error(
		"pg_dump tidak ditemukan di digilh-infra/postgres atau PATH lokal.",
	);
};

const buildPgDumpCommand = (runner, backupDbUrl) => {
	const pgDumpBin =
		runner.mode === "portable"
			? resolve(runner.binDir, "pg_dump.exe")
			: "pg_dump";
	return [
		pgDumpBin,
		"--no-owner",
		"--no-privileges",
		"--schema=public",
		"--data-only",
		"--disable-triggers",
		backupDbUrl,
	];
};

const dumpDatabase = async (runner, backupDbUrl) => {
	if (!existsSync(BACKUP_DIR)) mkdirSync(BACKUP_DIR, { recursive: true });
	const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
	const backupFilePath = resolve(BACKUP_DIR, `backup-${timestamp}.sql`);

	console.info(
		`\uD83D\uDCE1 Menjalankan pg_dump (data-only) dari DB (${maskDbUrl(backupDbUrl)})...`,
	);
	console.info(`   Runner : ${runner.mode}`);

	const cmd = buildPgDumpCommand(runner, backupDbUrl);
	const proc = spawn(cmd, { stdout: "pipe", stderr: "pipe" });
	const [stdoutText, stderrText, exitCode] = await Promise.all([
		new Response(proc.stdout).text(),
		new Response(proc.stderr).text(),
		proc.exited,
	]);

	if (exitCode !== 0) {
		console.error("\u274C pg_dump gagal dijalankan:", stderrText.trim());
		process.exit(1);
	}

	await Bun.write(backupFilePath, stdoutText);
	copyFileSync(backupFilePath, LATEST_BACKUP_PATH);

	const sizeKb = (Buffer.byteLength(stdoutText, "utf-8") / 1024).toFixed(2);
	console.info(`   \u2705 Backup data-only berhasil disimpan (${sizeKb} KB):`);
	console.info(`      - ${backupFilePath}`);
	console.info(`      - ${LATEST_BACKUP_PATH}`);
	return backupFilePath;
};

const run = async () => {
	const backupDbUrl = process.env.DB_URL_BACKUP;
	if (!backupDbUrl) {
		console.error("\u274C Error: DB_URL_BACKUP belum disetel di .env.");
		process.exit(1);
	}

	const runner = detectPgDumpRunner();
	await dumpDatabase(runner, backupDbUrl);
};

run().catch((err) => {
	console.error(
		"\u274C Terjadi kesalahan:",
		err instanceof Error ? err.message : err,
	);
	process.exit(1);
});
