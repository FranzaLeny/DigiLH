import dotenv from 'dotenv';
import postgres from 'postgres';

import { STATUS } from '@core/constants/status';
import { getCurrentYear } from '@core/utils/date';

import { applyExtensions } from './lib/db-setup-core';
import { DEFAULT_JENIS_NASKAH_SEED } from './seed-jenis-naskah';

dotenv.config();

const KATEGORI_TO_JENIS_NASKAH_LOWER: Record<string, string> = {
	'surat keluar': 'Surat Dinas OPD',
	surat_keluar: 'Surat Dinas OPD',
	'surat tugas': 'Surat Tugas OPD',
	surat_tugas: 'Surat Tugas OPD',
	'perjalanan dinas': 'Surat Tugas OPD',
	spd: 'Surat Perintah Perjalanan Dinas OPD',
	sppd: 'Surat Perintah Perjalanan Dinas OPD',
	'surat keputusan': 'Keputusan Kepala OPD',
	sk: 'Keputusan Kepala OPD',
	lhp: 'Laporan Hasil Uji',
	lhu: 'Laporan Hasil Uji',
	lab_pengujian: 'Laporan Hasil Uji',
	'laboratorium lingkungan': 'Laporan Hasil Uji'
};

const runMigration = async () => {
	const dbUrl = process.env.DB_URL;
	const defaultDbUrl = process.env.DB_URL_DEFAULT;
	if (!dbUrl) {
		console.error('Error: DB_URL belum disetel di variabel lingkungan.');
		process.exit(1);
	}

	const clientSql = postgres(dbUrl, { max: 1 });
	const currentYear = getCurrentYear();

	try {
		if (defaultDbUrl) {
			const defaultUrl = postgres(defaultDbUrl, { max: 1 });
			try {
				await applyExtensions(defaultUrl);
			} finally {
				await defaultUrl.end();
			}
		}
		await clientSql.begin(async (tx) => {
			// 1. Tambah kolom set_perjadin & set_lhu pada dt_umum_surat_klasifikasi

			await tx`
				ALTER TABLE dt_umum_surat_klasifikasi
				ADD COLUMN IF NOT EXISTS set_perjadin smallint NOT NULL DEFAULT 0,
				ADD COLUMN IF NOT EXISTS set_lhu smallint NOT NULL DEFAULT 0
			`;
			await tx`
				CREATE INDEX IF NOT EXISTS idx_umum_surat_klasifikasi_set_perjadin
				ON dt_umum_surat_klasifikasi (set_perjadin)
			`;
			await tx`
				CREATE INDEX IF NOT EXISTS idx_umum_surat_klasifikasi_set_lhu
				ON dt_umum_surat_klasifikasi (set_lhu)
			`;

			// Tandai otomatis klasifikasi surat yang sudah digunakan pada Perjalanan Dinas di DB
			await tx`
				UPDATE dt_umum_surat_klasifikasi
				SET set_perjadin = 1
				WHERE id IN (
					SELECT DISTINCT klasifikasi_id FROM dt_umum_surat_perjalanan_dinas WHERE klasifikasi_id IS NOT NULL
					UNION
					SELECT DISTINCT spd_klasifikasi_id FROM dt_umum_surat_perjalanan_dinas WHERE spd_klasifikasi_id IS NOT NULL
				)
			`;

			// 2. Rename dt_umum_penomoran_kategori -> dt_umum_jenis_naskah & sesuaikan kolom
			const [{ exists: oldCatTableExists }] = await tx`
				SELECT EXISTS (
					SELECT 1 FROM information_schema.tables
					WHERE table_schema = 'public' AND table_name = 'dt_umum_penomoran_kategori'
				) AS exists
			`;

			if (oldCatTableExists) {
				await tx`ALTER TABLE dt_umum_penomoran_kategori RENAME TO dt_umum_jenis_naskah`;
			}

			const [{ exists: oldUniqueConstraintExists }] = await tx`
				SELECT EXISTS (
					SELECT 1 FROM pg_constraint
					WHERE conname = 'dt_umum_penomoran_kategori_nama_unique'
				) AS exists
			`;
			if (oldUniqueConstraintExists) {
				await tx`ALTER TABLE dt_umum_jenis_naskah RENAME CONSTRAINT dt_umum_penomoran_kategori_nama_unique TO dt_umum_jenis_naskah_nama_unique`;
			}

			await tx`ALTER TABLE dt_umum_jenis_naskah ALTER COLUMN nama TYPE varchar(127)`;
			await tx.unsafe(`
				ALTER TABLE dt_umum_jenis_naskah
				ADD COLUMN IF NOT EXISTS kode varchar(31),
				ADD COLUMN IF NOT EXISTS is_terpusat boolean NOT NULL DEFAULT false,
				ADD COLUMN IF NOT EXISTS status smallint NOT NULL DEFAULT ${STATUS.ACTIVE}
			`);
			await tx`
				CREATE INDEX IF NOT EXISTS idx_umum_jenis_naskah_search
				ON dt_umum_jenis_naskah USING gin ((coalesce(nama, '') || ' ' || coalesce(kode, '')) gin_trgm_ops)
			`;

			const [{ exists: hasPenKategoriIdCol }] = await tx`
				SELECT EXISTS (
					SELECT 1 FROM information_schema.columns
					WHERE table_schema = 'public' AND table_name = 'dt_umum_penomoran' AND column_name = 'kategori_id'
				) AS exists
			`;
			const penFkCol = hasPenKategoriIdCol ? 'kategori_id' : 'jenis_naskah_id';

			const existingCategories = await tx<{ id: string; nama: string }[]>`
				SELECT id, nama FROM dt_umum_jenis_naskah ORDER BY created_at ASC
			`;
			const knownSeedByLower = new Map(
				DEFAULT_JENIS_NASKAH_SEED.map((s) => [s.nama.toLowerCase(), s.nama])
			);
			const unmapped: string[] = [];

			for (const cat of existingCategories) {
				const normalized = cat.nama.trim().toLowerCase();
				const mapped = knownSeedByLower.get(normalized) ?? KATEGORI_TO_JENIS_NASKAH_LOWER[normalized];

				if (!mapped) {
					unmapped.push(cat.nama);
					continue;
				}

				const existingTarget = await tx<{ id: string }[]>`
					SELECT id FROM dt_umum_jenis_naskah WHERE nama = ${mapped} LIMIT 1
				`;
				if (existingTarget.length > 0 && existingTarget[0].id !== cat.id) {
					const targetId = existingTarget[0].id;
					await tx.unsafe(`UPDATE dt_umum_penomoran SET ${penFkCol} = $1 WHERE ${penFkCol} = $2`, [
						targetId,
						cat.id
					]);
					await tx`DELETE FROM dt_umum_jenis_naskah WHERE id = ${cat.id}`;
				} else if (cat.nama !== mapped) {
					await tx`UPDATE dt_umum_jenis_naskah SET nama = ${mapped} WHERE id = ${cat.id}`;
				}
			}

			if (unmapped.length > 0) {
				throw new Error(
					`Terdapat kategori penomoran yang belum memiliki mapping ke Jenis Naskah: ${unmapped.join(', ')}`
				);
			}

			// 3. Seed sisa Jenis Naskah dan lengkapi kode/deskripsi pada baris hasil rename
			for (const seed of DEFAULT_JENIS_NASKAH_SEED) {
				await tx`
					INSERT INTO dt_umum_jenis_naskah (nama, kode, is_terpusat, deskripsi, status)
					VALUES (${seed.nama}, ${seed.kode}, ${seed.isTerpusat}, ${seed.deskripsi}, ${seed.status})
					ON CONFLICT (nama) DO UPDATE SET
						kode = COALESCE(dt_umum_jenis_naskah.kode, EXCLUDED.kode),
						is_terpusat = EXCLUDED.is_terpusat,
						deskripsi = COALESCE(dt_umum_jenis_naskah.deskripsi, EXCLUDED.deskripsi)
				`;
			}

			// 4. Sesuaikan dt_umum_penomoran
			if (hasPenKategoriIdCol) {
				await tx`ALTER TABLE dt_umum_penomoran RENAME COLUMN kategori_id TO jenis_naskah_id`;
			}

			// Pisahkan counter SPD/SPPD yang sebelumnya memakai kategori 'Perjalanan Dinas' agar menggunakan Jenis Naskah SPD
			const spdJenisNaskah = await tx<{ id: string }[]>`
				SELECT id FROM dt_umum_jenis_naskah WHERE nama = 'Surat Perintah Perjalanan Dinas OPD' LIMIT 1
			`;
			if (spdJenisNaskah.length > 0) {
				await tx`
					UPDATE dt_umum_penomoran
					SET jenis_naskah_id = ${spdJenisNaskah[0].id}
					WHERE (
						nama ILIKE '%SPD%'
						OR nama ILIKE '%SPPD%'
						OR id IN (
							SELECT DISTINCT spd_penomoran_id
							FROM dt_umum_surat_perjalanan_dinas
							WHERE spd_penomoran_id IS NOT NULL
								AND spd_penomoran_id NOT IN (
									SELECT DISTINCT penomoran_id FROM dt_umum_surat_perjalanan_dinas WHERE penomoran_id IS NOT NULL AND status >= ${STATUS.REGISTERED}
								)
						)
					)
					AND nama NOT ILIKE '%SPT%'
					AND nama NOT ILIKE '%Surat Tugas%'
				`;
			}

			await tx`ALTER TABLE dt_umum_penomoran ADD COLUMN IF NOT EXISTS template varchar(127)`;
			await tx`
				UPDATE dt_umum_penomoran
				SET template = CASE
					WHEN kode IS NOT NULL AND kode LIKE '%{nomor}%' THEN kode
					ELSE 'B/{klasifikasi}/{kodeSkpd}/{nomor}/{bulanRomawi}/{tahun}'
				END
				WHERE template IS NULL
			`;

			// Nonaktifkan/arsipkan duplikat ACTIVE tahun sebelumnya; hentikan bila tahun berjalan memiliki >1 counter ACTIVE
			await tx`
				WITH ranked AS (
					SELECT id,
						ROW_NUMBER() OVER (PARTITION BY jenis_naskah_id, skpd_id, tahun ORDER BY nomor_urut DESC, id DESC) AS rn
					FROM dt_umum_penomoran
					WHERE status = ${STATUS.ACTIVE} AND tahun < ${currentYear}
				)
				UPDATE dt_umum_penomoran p
				SET status = ${STATUS.ARCHIVED}
				FROM ranked r
				WHERE p.id = r.id AND r.rn > 1
			`;

			const currentConflicts = await tx<
				{ jenis_naskah_id: string; skpd_id: string; tahun: number; jumlah: string }[]
			>`
				SELECT jenis_naskah_id, skpd_id, tahun, COUNT(*) AS jumlah
				FROM dt_umum_penomoran
				WHERE status = ${STATUS.ACTIVE} AND tahun >= ${currentYear}
				GROUP BY jenis_naskah_id, skpd_id, tahun
				HAVING COUNT(*) > 1
			`;

			if (currentConflicts.length > 0) {
				if (process.argv.includes('--archive-conflicts')) {
					await tx`
						WITH ranked AS (
							SELECT id,
								ROW_NUMBER() OVER (PARTITION BY jenis_naskah_id, skpd_id, tahun ORDER BY nomor_urut DESC, id DESC) AS rn
							FROM dt_umum_penomoran
							WHERE status = ${STATUS.ACTIVE} AND tahun >= ${currentYear}
						)
						UPDATE dt_umum_penomoran p
						SET status = ${STATUS.ARCHIVED}
						FROM ranked r
						WHERE p.id = r.id AND r.rn > 1
					`;
				} else {
					console.error(
						'Ditemukan konflik counter ACTIVE pada tahun berjalan (>= currentYear):',
						currentConflicts
					);
					throw new Error(
						'Arsipkan atau nonaktifkan salah satu counter aktif untuk grup bentrok di atas sebelum melanjutkan (atau jalankan dengan --archive-conflicts).'
					);
				}
			}

			// 5. Sesuaikan tabel dokumen (semua dokumen dikontrol melalui penomoran_id, tanpa jenis_naskah_id)
			// 5a. Surat Keluar
			await tx`
				UPDATE dt_umum_surat_keluar sk
				SET penomoran_id = (
					SELECT p.id FROM dt_umum_penomoran p
					WHERE p.skpd_id = sk.skpd_id
					ORDER BY (p.tahun = sk.tahun) DESC, p.status ASC, p.created_at DESC
					LIMIT 1
				)
				WHERE sk.penomoran_id IS NULL
			`;
			await tx`ALTER TABLE dt_umum_surat_keluar DROP COLUMN IF EXISTS penomoran_kategori_id`;
			await tx`ALTER TABLE dt_umum_surat_keluar DROP COLUMN IF EXISTS jenis_naskah_id`;
			await tx`ALTER TABLE dt_umum_surat_keluar ALTER COLUMN penomoran_id SET NOT NULL`;
			await tx`ALTER TABLE dt_umum_surat_keluar ALTER COLUMN no_template DROP NOT NULL`;
			await tx`ALTER TABLE dt_umum_surat_keluar ALTER COLUMN no_template TYPE varchar(127)`;

			// 5b. Perjalanan Dinas (memakai penomoran_id & spd_penomoran_id, tanpa jenis_naskah_id)
			await tx`ALTER TABLE dt_umum_surat_perjalanan_dinas DROP COLUMN IF EXISTS jenis_naskah_id`;
			await tx`ALTER TABLE dt_umum_surat_perjalanan_dinas DROP COLUMN IF EXISTS spd_jenis_naskah_id`;
			await tx`ALTER TABLE dt_umum_surat_perjalanan_dinas ALTER COLUMN no_template DROP NOT NULL`;
			await tx`ALTER TABLE dt_umum_surat_perjalanan_dinas ALTER COLUMN no_template TYPE varchar(127)`;
			await tx`ALTER TABLE dt_umum_surat_perjalanan_dinas ALTER COLUMN spd_no_template TYPE varchar(127)`;

			// 5c. Lab Pengujian (memakai penomoran_id & klasifikasi_id opsional, tanpa jenis_naskah_id/skpd_id)
			await tx`
				ALTER TABLE dt_layanan_lab_pengujian
				ADD COLUMN IF NOT EXISTS klasifikasi_id uuid
			`;
			await tx`
				UPDATE dt_layanan_lab_pengujian lp
				SET penomoran_id = (
					SELECT p.id FROM dt_umum_penomoran p
					ORDER BY (p.tahun = lp.tahun) DESC, p.status ASC, p.created_at DESC
					LIMIT 1
				)
				WHERE lp.penomoran_id IS NULL
			`;
			await tx`ALTER TABLE dt_layanan_lab_pengujian DROP COLUMN IF EXISTS jenis_naskah_id`;
			await tx`ALTER TABLE dt_layanan_lab_pengujian DROP COLUMN IF EXISTS skpd_id`;
			await tx`ALTER TABLE dt_layanan_lab_pengujian ALTER COLUMN penomoran_id SET NOT NULL`;

			// 6. Hapus klasifikasi_id dari penomoran dan buat index baru
			await tx`DROP INDEX IF EXISTS uq_umum_penomoran_klasifikasi_tahun_skpd`;
			await tx`ALTER TABLE dt_umum_penomoran DROP COLUMN IF EXISTS klasifikasi_id`;
			await tx`
				CREATE INDEX IF NOT EXISTS idx_umum_penomoran_jenis_naskah_id
				ON dt_umum_penomoran (jenis_naskah_id)
			`;
			await tx.unsafe(`
				CREATE UNIQUE INDEX IF NOT EXISTS uq_umum_penomoran_jenis_naskah_skpd_tahun
				ON dt_umum_penomoran (jenis_naskah_id, skpd_id, tahun)
				WHERE status = ${STATUS.ACTIVE}
			`);

			if (process.argv.includes('--dry-run')) {
				const migratedPenomoran = await tx`
					SELECT p.id, p.nama, p.kode, p.template, p.tahun, p.status, jn.nama AS jenis_naskah, jn.kode AS kode_jn
					FROM dt_umum_penomoran p
					JOIN dt_umum_jenis_naskah jn ON p.jenis_naskah_id = jn.id
					ORDER BY p.nama
				`;
				console.info('=== HASIL DRY-RUN dt_umum_penomoran ===');
				console.table(migratedPenomoran);
				throw new Error('DRY_RUN_ROLLBACK');
			}
		});

		console.info('Migrasi penomoran berbasis Jenis Naskah selesai.');
	} catch (err) {
		if (err instanceof Error && err.message === 'DRY_RUN_ROLLBACK') {
			console.info(
				'Dry-run berhasil diverifikasi dan transaksi telah di-rollback (DB tidak berubah).'
			);
			return;
		}
		throw err;
	} finally {
		await clientSql.end();
	}
};

runMigration().catch((err) => {
	console.error('Migrasi gagal dan telah di-rollback:', err);
	process.exit(1);
});
