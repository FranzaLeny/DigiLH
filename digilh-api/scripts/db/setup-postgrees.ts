import dotenv from 'dotenv';

import { setupDatabaseByUrl } from './lib/db-setup-core';

dotenv.config();

const DB_URL_DEFAULT = process.env.DB_URL_DEFAULT;
const DB_URL = process.env.DB_URL;
const DB_URL_TEST = process.env.DB_URL_TEST;
const DB_URL_NEON = process.env.DB_URL_NEON;

export const runSetup = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg ? targetArg.split('=')[1] : 'all-local';

	const onlyTriggers = args.includes('--only-triggers');
	const pushSchema = !onlyTriggers;

	console.info('\n=============================================================');
	console.info('🚀 Database Initialization (Extensions, Constraints & Slugs)');
	console.info(`   Target: ${target} | Push Schema: ${pushSchema}`);
	console.info('=============================================================\n');

	if (target === 'test') {
		if (!DB_URL_TEST) {
			console.error('❌ Error: DB_URL_TEST belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		if (!DB_URL_DEFAULT) {
			console.error('❌ Error: DB_URL_DEFAULT belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		console.info('▶ Menyiapkan Database Testing (Local)...');
		await setupDatabaseByUrl(DB_URL_TEST, {
			pushSchema,
			createDbIfNotExists: true,
			defaultDbUrl: DB_URL_DEFAULT
		});
	} else if (target === 'dev') {
		if (!DB_URL) {
			console.error('❌ Error: DB_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		if (!DB_URL_DEFAULT) {
			console.error('❌ Error: DB_URL_DEFAULT belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		console.info('▶ Menyiapkan Database Development (Local)...');
		await setupDatabaseByUrl(DB_URL, {
			pushSchema,
			createDbIfNotExists: true,
			defaultDbUrl: DB_URL_DEFAULT
		});
	} else if (target === 'neon') {
		if (!DB_URL_NEON?.toLowerCase().includes('neon')) {
			console.error(
				'❌ Error: DB_URL_NEON belum disetel atau bukan URL Neon (harus mengandung "neon")!'
			);
			process.exit(1);
		}
		console.info('▶ Menyiapkan Database Cloud (Neon)...');
		await setupDatabaseByUrl(DB_URL_NEON, { pushSchema, createDbIfNotExists: false });
	} else if (target === 'all') {
		if (!DB_URL) {
			console.error('❌ Error: DB_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		if (!DB_URL_TEST) {
			console.error('❌ Error: DB_URL_TEST belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		if (!DB_URL_DEFAULT) {
			console.error('❌ Error: DB_URL_DEFAULT belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		console.info('▶ Menyiapkan Database Development (Local)...');
		await setupDatabaseByUrl(DB_URL, {
			pushSchema,
			createDbIfNotExists: true,
			defaultDbUrl: DB_URL_DEFAULT
		});

		console.info('\n▶ Menyiapkan Database Testing (Local)...');
		await setupDatabaseByUrl(DB_URL_TEST, {
			pushSchema,
			createDbIfNotExists: true,
			defaultDbUrl: DB_URL_DEFAULT
		});

		if (DB_URL_NEON) {
			if (!DB_URL_NEON.toLowerCase().includes('neon')) {
				console.error('❌ Error: DB_URL_NEON bukan URL Neon (harus mengandung "neon")!');
				process.exit(1);
			}
			console.info('\n▶ Menyiapkan Database Cloud (Neon)...');
			await setupDatabaseByUrl(DB_URL_NEON, { pushSchema, createDbIfNotExists: false });
		}
	} else {
		// Default: all-local (dev dan test)
		if (!DB_URL) {
			console.error('❌ Error: DB_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		if (!DB_URL_TEST) {
			console.error('❌ Error: DB_URL_TEST belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		if (!DB_URL_DEFAULT) {
			console.error('❌ Error: DB_URL_DEFAULT belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		console.info('▶ Menyiapkan Database Development (Local)...');
		await setupDatabaseByUrl(DB_URL, {
			pushSchema,
			createDbIfNotExists: true,
			defaultDbUrl: DB_URL_DEFAULT
		});

		console.info('\n▶ Menyiapkan Database Testing (Local)...');
		await setupDatabaseByUrl(DB_URL_TEST, {
			pushSchema,
			createDbIfNotExists: true,
			defaultDbUrl: DB_URL_DEFAULT
		});
	}

	console.info('\n✨ Setup database selesai dengan sukses!');
};

await runSetup();
