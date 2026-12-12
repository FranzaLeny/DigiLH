import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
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

const restoreTableFile = async (runner, restoreDbUrl, sqlFilePath) => {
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
		console.error(
			`\u274C Restore gagal untuk ${sqlFilePath}:`,
			stderrText.trim(),
		);
		process.exit(1);
	}

	return stderrText
		.split(/\r?\n/)
		.filter((line) => line.includes("ERROR:"));
};

const run = async () => {
	const args = process.argv.slice(2);
	const dirArg = args.find((a) => a.startsWith("--dir="))?.split("=")[1];
	const fileArg = args.find((a) => a.startsWith("--file="))?.split("=")[1];
	const concurrency = parseConcurrency(args);
	const restoreDbUrl = process.env.DB_URL_RESTORE;

	if (!restoreDbUrl) {
		console.error("\u274C Error: DB_URL_RESTORE belum disetel di .env.");
		process.exit(1);
	}

	const runner = detectPsqlRunner();

	if (fileArg) {
		const sqlFilePath = resolve(process.cwd(), fileArg);
		if (!existsSync(sqlFilePath)) {
			console.error(`\u274C File backup tidak ditemukan: ${sqlFilePath}`);
			process.exit(1);
		}
		console.info(
			`\uD83D\uDCE5 Me-restore data dari "${sqlFilePath}" ke DB (${maskDbUrl(restoreDbUrl)})...`,
		);
		const errorLines = await restoreTableFile(runner, restoreDbUrl, sqlFilePath);
		if (errorLines.length > 0) {
			console.warn(`\u26A0\uFE0F Selesai dengan ${errorLines.length} error SQL.`);
		}
		console.info("   \u2705 Restore data selesai.");
		return;
	}

	const targetDir = dirArg
		? resolve(process.cwd(), dirArg)
		: LATEST_BACKUP_DIR;
	if (!existsSync(targetDir)) {
		console.error(`\u274C Folder backup tidak ditemukan: ${targetDir}`);
		process.exit(1);
	}

	const files = readdirSync(targetDir)
		.filter((f) => f.endsWith(".sql"))
		.sort();

	if (files.length === 0) {
		console.warn(`\u26A0\uFE0F Tidak ada file .sql di ${targetDir}`);
		return;
	}

	console.info(
		`\uD83D\uDCE5 Me-restore ${files.length} tabel dari "${targetDir}" ke DB (${maskDbUrl(restoreDbUrl)})...`,
	);
	console.info(`   Runner      : ${runner.mode}`);
	console.info(`   Concurrency : ${concurrency}`);

	let totalErrors = 0;
	const sampleErrors = new Set();
	await runWithConcurrency(files, concurrency, async (file) => {
		const errorLines = await restoreTableFile(
			runner,
			restoreDbUrl,
			resolve(targetDir, file),
		);
		totalErrors += errorLines.length;
		for (const line of errorLines) {
			if (sampleErrors.size < 10) sampleErrors.add(line);
		}
		const statusIcon = errorLines.length > 0 ? "\u26A0\uFE0F" : "\u2705";
		console.info(
			`   ${statusIcon} ${file}${errorLines.length > 0 ? ` (${errorLines.length} error)` : ""}`,
		);
	});

	if (sampleErrors.size > 0) {
		console.warn("\n\u26A0\uFE0F Contoh error SQL yang muncul:");
		for (const errLine of sampleErrors) {
			console.warn(`   - ${errLine}`);
		}
	}

	console.info(
		`\n\u2705 Restore data per tabel selesai (${files.length} tabel, ${totalErrors} error SQL).`,
	);
};

run().catch((err) => {
	console.error(
		"\u274C Terjadi kesalahan:",
		err instanceof Error ? err.message : err,
	);
	process.exit(1);
});
