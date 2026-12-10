import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { STATUS } from '@core/constants/status';
import * as schema from '@modules/schema';

dotenv.config();

const DB_URL = process.env.DB_URL;
const DB_URL_TEST = process.env.DB_URL_TEST;
const DB_URL_NEON = process.env.DB_URL_NEON;

export interface DefaultJenisNaskahSeed {
	nama: string;
	kode: string | null;
	isTerpusat: boolean;
	deskripsi: string | null;
	status: number;
}

export const DEFAULT_JENIS_NASKAH_SEED: readonly DefaultJenisNaskahSeed[] = [
	{
		nama: 'Surat Perjanjian Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Perintah Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Tugas Bupati',
		kode: 'ST',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Kuasa Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Undangan Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Pernyataan Melaksanakan Tugas Bupati',
		kode: 'SPMT',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Panggilan Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Nota Dinas Bupati',
		kode: 'ND',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Lembar Disposisi Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Pengumuman Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Laporan Bupati', kode: null, isTerpusat: true, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Rekomendasi Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Radiogram Bupati', kode: null, isTerpusat: true, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Berita Acara Bupati',
		kode: 'BA',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Memo Bupati', kode: null, isTerpusat: true, deskripsi: null, status: STATUS.ACTIVE },
	{ nama: 'Piagam Bupati', kode: null, isTerpusat: true, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Sertifikat Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'STTPP Bupati', kode: 'STTPP', isTerpusat: true, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Surat Perjalanan Dinas OPD',
		kode: 'SPD',
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Nota Dinas OPD', kode: 'ND', isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Surat Keterangan OPD',
		kode: 'SKET',
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Perintah OPD',
		kode: 'SP',
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Surat Izin OPD', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Surat Perjanjian OPD',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Surat Kuasa OPD', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Surat Pernyataan Melaksanakan Tugas OPD',
		kode: 'SPMT',
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Panggilan OPD',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Lembar Disposisi OPD',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Pengumuman OPD', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{ nama: 'Rekomendasi OPD', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Berita Acara OPD',
		kode: 'BA',
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Memo OPD', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Daftar hadir OPD',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Sertifikat OPD', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Surat Kuasa SETDA',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Keputusan Sekretaris Daerah',
		kode: 'KEP',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Pernyataan Bupati',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Keputusan Kepala OPD',
		kode: 'KEP',
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Nota Dinas Kepala Sekretariat Daerah',
		kode: 'ND',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Keputusan Kepala Sekretariat Daerah',
		kode: 'KEP',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Tugas Anggota DPRD',
		kode: 'ST',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Undangan DPRD',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Peraturan Daerah',
		kode: 'PERDA',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Peraturan Bersama',
		kode: 'PERBER',
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Surat Tugas OPD', kode: 'ST', isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Surat Keputusan Bupati',
		kode: 'SK',
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Undangan OPD',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Perintah Perjalanan Dinas OPD',
		kode: 'SPPD',
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'Surat Dinas OPD', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{ nama: 'Laporan OPD', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'Telaahan Staf OPD',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Penunjukan OPD',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Pakta Integritas',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Surat Dinas Khusus Pansel JA',
		kode: null,
		isTerpusat: true,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{ nama: 'IJAZAH', kode: null, isTerpusat: false, deskripsi: null, status: STATUS.ACTIVE },
	{
		nama: 'SURAT KELUAR SEKOLAH',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'SK Kepala Sekolah',
		kode: null,
		isTerpusat: false,
		deskripsi: null,
		status: STATUS.ACTIVE
	},
	{
		nama: 'Laporan Hasil Uji',
		kode: 'LHU',
		isTerpusat: false,
		deskripsi: 'Jenis naskah lokal untuk Laporan Hasil Uji Laboratorium Lingkungan',
		status: STATUS.ACTIVE
	}
] as const;

export const runSeedJenisNaskah = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg ? targetArg.split('=')[1] : 'dev';

	console.info('\n=============================================================');
	console.info('Seeding Master Jenis Naskah');
	console.info(`   Target: ${target}`);
	console.info('=============================================================\n');

	const seedTarget = async (dbUrl: string, name: string) => {
		console.info(`Menjalankan seeder untuk database: ${name}...`);
		const clientSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
		const drizzleDb = drizzle(clientSql, { schema });

		try {
			const inserted = await drizzleDb
				.insert(schema.jenisNaskah)
				.values([...DEFAULT_JENIS_NASKAH_SEED])
				.onConflictDoNothing({ target: schema.jenisNaskah.nama })
				.returning();

			if (inserted.length > 0) {
				console.info(`Berhasil menambahkan ${inserted.length} Jenis Naskah default.`);
			} else {
				console.info('Semua Jenis Naskah default sudah tersedia (tidak ada penambahan).');
			}
		} finally {
			await clientSql.end();
		}
	};

	if (target === 'dev') {
		if (!DB_URL) {
			console.error('Error: DB_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedTarget(DB_URL, 'Development (Local)');
	} else if (target === 'test') {
		if (!DB_URL_TEST) {
			console.error('Error: DB_URL_TEST belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedTarget(DB_URL_TEST, 'Testing (Local)');
	} else if (target === 'neon') {
		if (!DB_URL_NEON) {
			console.error('Error: DB_URL_NEON belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedTarget(DB_URL_NEON, 'Cloud (Neon)');
	} else if (target === 'all') {
		if (DB_URL) await seedTarget(DB_URL, 'Development (Local)');
		if (DB_URL_TEST) await seedTarget(DB_URL_TEST, 'Testing (Local)');
		if (DB_URL_NEON) await seedTarget(DB_URL_NEON, 'Cloud (Neon)');
	} else {
		console.error(`Target "${target}" tidak valid! Gunakan: dev | test | neon | all`);
		process.exit(1);
	}

	console.info('\nSelesai!');
};

if (import.meta.main) {
	runSeedJenisNaskah().catch((err) => {
		console.error('Terjadi kesalahan saat seeding jenis naskah:', err);
		process.exit(1);
	});
}
