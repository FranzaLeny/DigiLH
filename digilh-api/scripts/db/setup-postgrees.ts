import dotenv from 'dotenv';

import { setupDatabaseByUrl } from './lib/db-setup-core';

dotenv.config();

const DB_URL_DEFAULT = process.env.DB_URL_DEFAULT;
const DB_URL = process.env.DB_URL;
const DB_URL_TEST = process.env.DB_URL_TEST;

const isManagedCloudUrl = (url: string): boolean => {
	const lower = url.toLowerCase();
	return lower.includes('neon.tech') || lower.includes('db.prisma.io');
};

export const runSetup = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const isForceArg = args.includes('--push');
	const defaultTarget = process.env.NODE_ENV === 'test' ? 'test' : '';
	const target = targetArg ? targetArg.split('=')[1] : defaultTarget;

	const onlyTriggers = args.includes('--only-triggers');
	const schema: 'push' | 'migrate' | 'none' = onlyTriggers
		? 'none'
		: isForceArg
			? 'push'
			: 'migrate';

	console.info('\n=============================================================');
	console.info('🚀 Database Initialization (Extensions, Constraints & Slugs)');
	console.info(`   Target: ${target} |  Schema: ${schema}`);
	console.info(`   Target DB_UR: ${DB_URL}`);
	console.info('=============================================================\n');

	const setupPrimaryDb = async (url: string): Promise<void> => {
		const isCloud = isManagedCloudUrl(url);
		if (!isCloud && !DB_URL_DEFAULT) {
			console.error('❌ Error: DB_URL_DEFAULT belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		console.info(
			isCloud
				? '▶ Menyiapkan Database Cloud (Managed)...'
				: '▶ Menyiapkan Database Development (Local)...'
		);
		await setupDatabaseByUrl(url, {
			schema,
			createDbIfNotExists: !isCloud,
			defaultDbUrl: isCloud ? undefined : DB_URL_DEFAULT
		});
	};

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
			schema,
			createDbIfNotExists: true,
			defaultDbUrl: DB_URL_DEFAULT
		});
	} else if (target === 'dev') {
		if (!DB_URL) {
			console.error('❌ Error: DB_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await setupPrimaryDb(DB_URL);
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan:   --target=test | dev`);
		process.exit(1);
	}

	console.info('\n✨ Setup database selesai dengan sukses!');
};

await runSetup();
