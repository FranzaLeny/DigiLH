import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "bun";
import dotenv from "dotenv";

const env = process.env.NODE_ENV || "development";
const envDir = resolve(import.meta.dir, "../../digilh-api");

dotenv.config({ path: resolve(envDir, `.env.${env}.local`) });
dotenv.config({ path: resolve(envDir, `.env.${env}`) });
dotenv.config({ path: resolve(envDir, ".env.local") });
dotenv.config({ path: resolve(envDir, ".env") });

const BACKUP_DIR = resolve(process.cwd(), "temp", "backups", "schema");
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
		if (existsSync(resolve(dir, "psql.exe"))) return dir;
	}
	return null;
};

const detectPsqlRunner = () => {
	const portableBinDir = resolvePortablePgBinDir();
	if (portableBinDir) return { mode: "portable", binDir: portableBinDir };
	if (spawnSync("psql", ["--version"], { stdio: "ignore" }).status === 0) {
		return { mode: "local" };
	}
	throw new Error(
		"psql tidak ditemukan di digilh-infra/postgres atau PATH lokal.",
	);
};

const buildPsqlCommand = (runner, restoreDbUrl) => {
	const psqlBin =
		runner.mode === "portable" ? resolve(runner.binDir, "psql.exe") : "psql";
	return [psqlBin, "-v", "ON_ERROR_STOP=0", restoreDbUrl];
};

const restoreSchema = async (runner, restoreDbUrl, sqlFilePath) => {
	if (!existsSync(sqlFilePath)) {
		console.error(`\u274C File backup schema tidak ditemukan: ${sqlFilePath}`);
		process.exit(1);
	}

	console.info(
		`\uD83D\uDCE5 Me-restore schema dari "${sqlFilePath}" ke DB (${maskDbUrl(restoreDbUrl)})...`,
	);
	console.info(`   Runner : ${runner.mode}`);

	const psqlCmd = buildPsqlCommand(runner, restoreDbUrl);
	const proc = spawn(psqlCmd, {
		stdin: Bun.file(sqlFilePath),
		stdout: "ignore",
		stderr: "pipe",
	});

	const [stderrText, exitCode] = await Promise.all([
		new Response(proc.stderr).text(),
		proc.exited,
	]);

	if (exitCode !== 0) {
		console.error("\u274C Restore schema gagal:", stderrText.trim());
		process.exit(1);
	}

	const errorLines = stderrText
		.split(/\r?\n/)
		.filter((line) => line.includes("ERROR:"));
	if (errorLines.length > 0) {
		console.warn(
			`\u26A0\uFE0F Restore schema selesai dengan ${errorLines.length} error SQL:`,
		);
		for (const errLine of errorLines.slice(0, 10)) {
			console.warn(`   - ${errLine}`);
		}
		if (errorLines.length > 10) {
			console.warn(`   ... (${errorLines.length - 10} error lainnya)`);
		}
	}

	console.info("   \u2705 Restore schema selesai.");
};

const run = async () => {
	const args = process.argv.slice(2);
	const fileArg = args.find((a) => a.startsWith("--file="))?.split("=")[1];
	const restoreDbUrl = process.env.DB_URL_RESTORE;

	if (!restoreDbUrl) {
		console.error("\u274C Error: DB_URL_RESTORE belum disetel di .env.");
		process.exit(1);
	}

	const sqlFilePath = fileArg
		? resolve(process.cwd(), fileArg)
		: LATEST_BACKUP_PATH;

	const runner = detectPsqlRunner();
	await restoreSchema(runner, restoreDbUrl, sqlFilePath);
};

run().catch((err) => {
	console.error(
		"\u274C Terjadi kesalahan:",
		err instanceof Error ? err.message : err,
	);
	process.exit(1);
});
