import dotenv from 'dotenv';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { STATUS } from '@core/constants/status';
import * as schema from '@modules/schema';

dotenv.config();

const DB_URL = process.env.DB_URL;
const DB_URL_TEST = process.env.DB_URL_TEST;
const DB_URL_NEON = process.env.DB_URL_NEON;

export interface DefaultKategoriBeritaSeed {
	nama: string;
	slug: string;
	deskripsi: string;
	urutan: number;
	status: number;
}

export const DEFAULT_KATEGORI_BERITA_SEED: readonly DefaultKategoriBeritaSeed[] = [
	{
		nama: 'Pengelolaan Sampah & Kebersihan',
		slug: 'pengelolaan-sampah-kebersihan',
		deskripsi:
			'Informasi, inovasi, dan program terkait pengelolaan sampah, bank sampah, pemilahan 3R, serta kebersihan lingkungan hidup.',
		urutan: 1,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Pengendalian Pencemaran Lingkungan',
		slug: 'pengendalian-pencemaran-lingkungan',
		deskripsi:
			'Pemantauan baku mutu kualitas air, udara, tanah, pengelolaan limbah B3, serta pengujian sampel di laboratorium lingkungan.',
		urutan: 2,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Konservasi Alam & Keanekaragaman Hayati',
		slug: 'konservasi-alam-keanekaragaman-hayati',
		deskripsi:
			'Perlindungan mata air, pelestarian ekosistem mangrove dan pesisir, taman kehati, serta konservasi flora dan fauna endemik.',
		urutan: 3,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Persetujuan Lingkungan & AMDAL',
		slug: 'persetujuan-lingkungan-amdal',
		deskripsi:
			'Tata cara dan sosialisasi perizinan lingkungan, penilaian dokumen AMDAL, UKL-UPL, SPPL, dan kepatuhan kajian lingkungan hidup kegiatan usaha.',
		urutan: 4,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Penegakan Hukum & Pengawasan Lingkungan',
		slug: 'penegakan-hukum-pengawasan-lingkungan',
		deskripsi:
			'Pengawasan izin lingkungan, inspeksi ketaatan usaha/industri, patroli kawasan, serta penanganan pengaduan pencemaran.',
		urutan: 5,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Edukasi Lingkungan & Adiwiyata',
		slug: 'edukasi-lingkungan-adiwiyata',
		deskripsi:
			'Sosialisasi perilaku ramah lingkungan, pembinaan Sekolah Adiwiyata, aksi bersih bumi, dan peringatan Hari Lingkungan Hidup.',
		urutan: 6,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Agenda & Pengumuman DLH',
		slug: 'agenda-pengumuman-dlh',
		deskripsi:
			'Siaran pers resmi, rilis media, agenda kegiatan kedinasan, koordinasi stakeholder, serta pengumuman layanan masyarakat DLH.',
		urutan: 7,
		status: STATUS.ACTIVE
	}
] as const;

export const runSeedKategoriBerita = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg ? targetArg.split('=')[1] : 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding Kategori Berita Lingkungan Hidup');
	console.info(`   Target: ${target}`);
	console.info('=============================================================\n');

	const seedTarget = async (dbUrl: string, name: string) => {
		console.info(`▶ Menjalankan seeder untuk database: ${name}...`);
		const clientSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
		const drizzleDb = drizzle(clientSql, { schema });

		try {
			const inserted: (typeof schema.kategoriBerita.$inferSelect)[] = [];
			for (const seed of DEFAULT_KATEGORI_BERITA_SEED) {
				const existing = await drizzleDb.query.kategoriBerita.findFirst({
					where: eq(schema.kategoriBerita.slug, seed.slug)
				});
				if (!existing) {
					const [created] = await drizzleDb
						.insert(schema.kategoriBerita)
						.values({
							nama: seed.nama,
							slug: seed.slug,
							deskripsi: seed.deskripsi,
							urutan: seed.urutan,
							status: seed.status
						})
						.returning();
					if (created) {
						inserted.push(created);
					}
				}
			}

			if (inserted.length > 0) {
				console.info(`   ✅ Berhasil menambahkan ${inserted.length} kategori default:`);
				for (const item of inserted) {
					console.info(`      - [${item.urutan}] ${item.nama} (${item.slug})`);
				}
			} else {
				console.info('   ℹ️ Semua kategori berita default sudah tersedia (tidak ada penambahan).');
			}
		} finally {
			await clientSql.end();
		}
	};

	if (target === 'dev') {
		if (!DB_URL) {
			console.error('❌ Error: DB_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedTarget(DB_URL, 'Development (Local)');
	} else if (target === 'test') {
		if (!DB_URL_TEST) {
			console.error('❌ Error: DB_URL_TEST belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedTarget(DB_URL_TEST, 'Testing (Local)');
	} else if (target === 'neon') {
		if (!DB_URL_NEON) {
			console.error('❌ Error: DB_URL_NEON belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedTarget(DB_URL_NEON, 'Cloud (Neon)');
	} else if (target === 'all') {
		if (DB_URL) await seedTarget(DB_URL, 'Development (Local)');
		if (DB_URL_TEST) await seedTarget(DB_URL_TEST, 'Testing (Local)');
		if (DB_URL_NEON) await seedTarget(DB_URL_NEON, 'Cloud (Neon)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | neon | all`);
		process.exit(1);
	}

	console.info('\n✨ Selesai!');
};

if (import.meta.main) {
	runSeedKategoriBerita().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding kategori berita:', err);
		process.exit(1);
	});
}
