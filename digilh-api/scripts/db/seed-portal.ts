import dotenv from 'dotenv';

import { seedDokumenPublikForDb } from './seed-dokumen-publik';
import { seedFaqForDb } from './seed-faq';
import { seedKinerjaForDb } from './seed-kinerja';
import { seedLayananPublikForDb } from './seed-layanan-publik';
import { seedOrganisasiForDb } from './seed-organisasi';
import { seedProgramForDb } from './seed-program';

dotenv.config();

const DB_URL = process.env.DB_URL;
const DB_URL_TEST = process.env.DB_URL_TEST;
const DB_URL_NEON = process.env.DB_URL_NEON;

const seedAllPortalModulesForDb = async (dbUrl: string, name: string): Promise<void> => {
	console.info(`\n-------------------------------------------------------------`);
	console.info(`🚀 Menjalankan Seluruh Seeder Portal pada: ${name}`);
	console.info(`-------------------------------------------------------------\n`);

	await seedOrganisasiForDb(dbUrl, name);
	console.info('');
	await seedKinerjaForDb(dbUrl, name);
	console.info('');
	await seedProgramForDb(dbUrl, name);
	console.info('');
	await seedLayananPublikForDb(dbUrl, name);
	console.info('');
	await seedFaqForDb(dbUrl, name);
	console.info('');
	await seedDokumenPublikForDb(dbUrl, name);
};

export const runSeedPortal = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg ? targetArg.split('=')[1] : 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding Data Portal DLH (Organisasi, Kinerja, Layanan, FAQ, Dokumen)');
	console.info(`   Target: ${target}`);
	console.info('=============================================================');

	if (target === 'dev') {
		if (!DB_URL) {
			console.error('❌ Error: DB_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedAllPortalModulesForDb(DB_URL, 'Development (Local)');
	} else if (target === 'test') {
		if (!DB_URL_TEST) {
			console.error('❌ Error: DB_URL_TEST belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedAllPortalModulesForDb(DB_URL_TEST, 'Testing (Local)');
	} else if (target === 'neon') {
		if (!DB_URL_NEON) {
			console.error('❌ Error: DB_URL_NEON belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedAllPortalModulesForDb(DB_URL_NEON, 'Cloud (Neon)');
	} else if (target === 'all') {
		if (DB_URL) await seedAllPortalModulesForDb(DB_URL, 'Development (Local)');
		if (DB_URL_TEST) await seedAllPortalModulesForDb(DB_URL_TEST, 'Testing (Local)');
		if (DB_URL_NEON) await seedAllPortalModulesForDb(DB_URL_NEON, 'Cloud (Neon)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | neon | all`);
		process.exit(1);
	}

	console.info('\n✨ Seluruh proses seeding portal selesai dengan sukses!');
};

if (import.meta.main) {
	runSeedPortal().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding portal:', err);
		process.exit(1);
	});
}
