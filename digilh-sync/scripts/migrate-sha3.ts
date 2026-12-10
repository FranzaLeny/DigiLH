import { createClient } from '@libsql/client';
import fs from 'node:fs';

const DB_FILE = 'digilh_sync.db';
const BACKUP_FILE = 'digilh_sync.db.bak';

async function main() {
	if (!fs.existsSync(DB_FILE)) {
		console.log(`Database file ${DB_FILE} not found.`);
		return;
	}

	console.log(`Creating backup from ${DB_FILE} to ${BACKUP_FILE}...`);
	fs.copyFileSync(DB_FILE, BACKUP_FILE);
	console.log(`Backup created successfully.`);

	const client = createClient({ url: `file:${DB_FILE}` });

	const tablesResult = await client.execute(
		"SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'stg_%';"
	);

	console.log(`Found ${tablesResult.rows.length} staging tables.`);

	for (const row of tablesResult.rows) {
		const tableName = row.name as string;
		const colsResult = await client.execute(`PRAGMA table_info(${tableName});`);
		const colNames = (colsResult.rows.map((c) => c.name as string) as string[]);

		console.log(`Processing table: ${tableName}`);

		if (!colNames.includes('raw_json')) {
			console.log(`  Table ${tableName} has no raw_json column, skipping.`);
			continue;
		}

		// 1. Add synced_hash if not exists
		if (!colNames.includes('synced_hash')) {
			console.log(`  Adding synced_hash column to ${tableName}...`);
			await client.execute(`ALTER TABLE ${tableName} ADD COLUMN synced_hash TEXT;`);
		}

		// 2. If synced column exists, populate synced_hash using hex(sha3(raw_json, 256)) where synced IS NOT NULL or status = 'synced'
		if (colNames.includes('synced')) {
			console.log(`  Populating synced_hash from raw_json using sha3(256) where synced IS NOT NULL in ${tableName}...`);
			await client.execute(
				`UPDATE ${tableName} SET synced_hash = hex(sha3(raw_json, 256)) WHERE synced IS NOT NULL AND raw_json IS NOT NULL;`
			);

			console.log(`  Dropping synced column from ${tableName}...`);
			try {
				await client.execute(`ALTER TABLE ${tableName} DROP COLUMN synced;`);
				console.log(`  Dropped synced column from ${tableName}.`);
			} catch (err: any) {
				console.error(`  Failed to drop synced from ${tableName}:`, err.message);
			}
		} else {
			// In case synced column was already dropped earlier but synced_hash is null for status='synced'
			await client.execute(
				`UPDATE ${tableName} SET synced_hash = hex(sha3(raw_json, 256)) WHERE status = 'synced' AND synced_hash IS NULL AND raw_json IS NOT NULL;`
			);
		}
	}

	console.log('Running VACUUM...');
	const startTime = Date.now();
	await client.execute('VACUUM;');
	console.log(`VACUUM completed in ${((Date.now() - startTime) / 1000).toFixed(2)}s.`);

	const stat = fs.statSync(DB_FILE);
	console.log(`Final DB size: ${(stat.size / (1024 * 1024)).toFixed(2)} MB`);
}

main().catch((err) => {
	console.error('Migration failed:', err);
	process.exit(1);
});
