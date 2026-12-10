import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { STATUS } from '@core/constants/status';
import * as schema from '@modules/schema';

dotenv.config();

const DB_URL = process.env.DB_URL;
const DB_URL_TEST = process.env.DB_URL_TEST;
const DB_URL_NEON = process.env.DB_URL_NEON;

export interface DefaultFaqSeed {
	kategori: string;
	pertanyaan: string;
	jawaban: string;
	urutan: number;
	status: number;
}

export const DEFAULT_FAQ_SEED: DefaultFaqSeed[] = [
	{
		kategori: 'Pengelolaan Sampah',
		pertanyaan: 'Bagaimana cara mengajukan permohonan pengangkutan sampah untuk kegiatan usaha?',
		jawaban:
			'Permohonan dapat diajukan secara langsung ke Kantor Dinas Lingkungan Hidup Kabupaten Lembata atau melalui kontak layanan resmi dengan melampirkan identitas pemohon dan estimasi volume timbulan sampah harian.',
		urutan: 1,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Pengaduan Lingkungan',
		pertanyaan: 'Bagaimana alur penanganan laporan atau pengaduan pencemaran lingkungan?',
		jawaban:
			'Laporan dapat dikirimkan melalui portal DigiLH pada menu Pengaduan. Tim Pengawas Lingkungan Hidup DLH Lembata akan melakukan verifikasi data pelapor, telaah dokumen, serta investigasi lapangan dalam 3x24 jam kerja.',
		urutan: 2,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Perizinan Lingkungan',
		pertanyaan:
			'Apa saja dokumen yang diperlukan untuk pengurusan Persetujuan Lingkungan (AMDAL / UKL-UPL)?',
		jawaban:
			'Pemrakarsa wajib melampirkan identitas badan usaha/pemohon, izin kesesuaian kegiatan pemanfaatan ruang (KKPR), rencana teknis usaha, serta dokumen kajian lingkungan (AMDAL/UKL-UPL/SPPL) sesuai skala usaha.',
		urutan: 3,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Umum',
		pertanyaan:
			'Di mana lokasi laboratorium lingkungan dan layanan uji kualitas air DLH Kabupaten Lembata?',
		jawaban:
			'Laboratorium Lingkungan Hidup berada di Kompleks Kantor Dinas Lingkungan Hidup Kabupaten Lembata, Lewoleba. Jam pelayanan teknis dibuka setiap hari kerja pukul 08.00 - 15.00 WITA.',
		urutan: 4,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Pengelolaan Sampah',
		pertanyaan: 'Bagaimana cara membentuk dan mendaftarkan Bank Sampah di tingkat desa atau sekolah?',
		jawaban:
			'Kelompok masyarakat atau pihak sekolah dapat mengajukan surat permohonan pembinaan dan pembentukan Bank Sampah ke Bidang Pengelolaan Sampah dan Limbah B3 DLH Lembata. Tim kami akan memberikan sosialisasi, pelatihan pemilahan 3R, serta pendampingan kelembagaan.',
		urutan: 5,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Pengaduan Lingkungan',
		pertanyaan: 'Apakah identitas pelapor pengaduan pencemaran lingkungan akan dirahasiakan?',
		jawaban:
			'Ya, Dinas Lingkungan Hidup Kabupaten Lembata menjamin kerahasiaan data pribadi pelapor (nama, nomor telepon, dan alamat) pada publikasi portal sesuai dengan ketentuan perlindungan pelapor dan standar keamanan informasi publik.',
		urutan: 6,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Perizinan Lingkungan',
		pertanyaan: 'Apa perbedaan antara dokumen SPPL, UKL-UPL, dan AMDAL bagi pelaku usaha?',
		jawaban:
			'SPPL (Surat Pernyataan Kesanggupan Pengelolaan dan Pemantauan Lingkungan Hidup) diperuntukkan bagi usaha berisiko rendah/mikro. UKL-UPL diperuntukkan bagi usaha berdampak lingkungan menengah, sedangkan AMDAL wajib bagi kegiatan usaha yang berdampak penting/besar terhadap lingkungan.',
		urutan: 7,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Umum',
		pertanyaan:
			'Bagaimana cara mengunduh dokumen DIPLHD atau peraturan daerah terkait lingkungan hidup?',
		jawaban:
			'Seluruh dokumen publik seperti DIPLHD, Renstra, LAKIP, Peraturan Daerah, dan SOP layanan dapat diakses dan diunduh secara gratis melalui menu Dokumen Publik pada portal DigiLH Kabupaten Lembata.',
		urutan: 8,
		status: STATUS.ACTIVE
	}
] as const;

export const seedFaqForDb = async (dbUrl: string, name: string): Promise<void> => {
	console.info(`▶ Menjalankan seeder FAQ untuk database: ${name}...`);
	const clientSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
	const drizzleDb = drizzle(clientSql, { schema });

	try {
		await drizzleDb.delete(schema.faq);
		await drizzleDb.insert(schema.faq).values(DEFAULT_FAQ_SEED);

		if (DEFAULT_FAQ_SEED.length > 0) {
			console.info(`   ✅ Berhasil menambahkan ${DEFAULT_FAQ_SEED.length} FAQ default:`);
			for (const item of DEFAULT_FAQ_SEED) {
				console.info(`      - [${item.urutan}] (${item.kategori}) ${item.pertanyaan}`);
			}
		} else {
			console.info('   ℹ️ Semua FAQ default sudah tersedia (tidak ada penambahan).');
		}
	} finally {
		await clientSql.end();
	}
};

export const runSeedFaq = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg ? targetArg.split('=')[1] : 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding FAQ (Tanya Jawab) Layanan Lingkungan Hidup');
	console.info(`   Target: ${target}`);
	console.info('=============================================================\n');

	if (target === 'dev') {
		if (!DB_URL) {
			console.error('❌ Error: DB_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedFaqForDb(DB_URL, 'Development (Local)');
	} else if (target === 'test') {
		if (!DB_URL_TEST) {
			console.error('❌ Error: DB_URL_TEST belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedFaqForDb(DB_URL_TEST, 'Testing (Local)');
	} else if (target === 'neon') {
		if (!DB_URL_NEON) {
			console.error('❌ Error: DB_URL_NEON belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedFaqForDb(DB_URL_NEON, 'Cloud (Neon)');
	} else if (target === 'all') {
		if (DB_URL) await seedFaqForDb(DB_URL, 'Development (Local)');
		if (DB_URL_TEST) await seedFaqForDb(DB_URL_TEST, 'Testing (Local)');
		if (DB_URL_NEON) await seedFaqForDb(DB_URL_NEON, 'Cloud (Neon)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | neon | all`);
		process.exit(1);
	}

	console.info('\n✨ Selesai!');
};

if (import.meta.main) {
	runSeedFaq().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding FAQ:', err);
		process.exit(1);
	});
}
