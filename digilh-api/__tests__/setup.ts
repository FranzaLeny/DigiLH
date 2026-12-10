/** biome-ignore-all lint/suspicious/noEmptyBlockStatements: <skip> */
import { execSync } from 'node:child_process';

import postgres from 'postgres';

import {
	applyCustomConstraints,
	applyExtensions,
	applySlugCollisionTrigger
} from '../scripts/db/lib/db-setup-core';

const DB_URL_DEFAULT = process.env.DB_URL_DEFAULT;
const DB_URL_TEST = process.env.DB_URL_TEST;

if (!DB_URL_TEST) {
	console.error('❌ Error: DB_URL_TEST belum disetel di variabel lingkungan!');
	console.error('   DB_URL_TEST wajib disetel saat menjalankan test (tanpa nilai default).');
	process.exit(1);
}

// Pastikan DB_URL mengarah ke DB_URL_TEST selama pengujian
process.env.DB_URL = DB_URL_TEST;

const isNeon = DB_URL_TEST.toLowerCase().includes('neon');

const setup = async () => {
	// 1. Penanganan Database (Hanya untuk Lokal)
	if (!isNeon) {
		if (!DB_URL_DEFAULT) {
			console.error('❌ Error: DB_URL_DEFAULT belum disetel di variabel lingkungan!');
			console.error('   DB_URL_DEFAULT wajib disetel untuk membuat ulang database pengujian lokal.');
			process.exit(1);
		}
		const sql = postgres(DB_URL_DEFAULT);
		try {
			console.info('1. Menghapus database "digilh_test"...');

			// Gunakan FORCE jika didukung (Postgres 13+) atau terminasi manual
			try {
				await sql`DROP DATABASE IF EXISTS digilh_test WITH (FORCE)`;
			} catch {
				await sql`
				SELECT pg_terminate_backend(pg_stat_activity.pid)
				FROM pg_stat_activity
				WHERE pg_stat_activity.datname = 'digilh_test'
				  AND pid <> pg_backend_pid()
			`;
				await sql`DROP DATABASE IF EXISTS digilh_test`;
			}
			console.info('   ✅ Berhasil menghapus database.');
		} catch (error: any) {
			console.error('   ❌ Gagal menghapus database:', error);
			process.exit(1);
		}

		try {
			console.info('1. Memastikan database "digilh_test" tersedia...');
			await sql`CREATE DATABASE digilh_test`;
			console.info('   ✅ Berhasil membuat database baru.');
		} catch (error: any) {
			if (error.message.includes('already exists')) {
				console.info('   ✅ Database sudah ada.');
			} else {
				console.error('   ❌ Gagal membuat database:', error);
				process.exit(1);
			}
		} finally {
			await sql.end();
		}
	} else {
		console.info('1. [Neon] Cleaning database cloud tables...');
		const sql = postgres(DB_URL_TEST);
		try {
			await sql`
				DO $$ DECLARE
					r RECORD;
				BEGIN
					FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
						EXECUTE 'DROP TABLE IF EXISTS public.' || quote_ident(r.tablename) || ' CASCADE';
					END LOOP;
				END $$;
			`;
			console.info('   ✅ Database cloud dibersihkan.');
		} catch (error) {
			console.error('   ❌ Gagal membersihkan database Neon:', error);
		} finally {
			await sql.end();
		}
	}

	const testDbSql = postgres(DB_URL_TEST, { onnotice: () => {} });

	try {
		console.info('2. Menyiapkan ekstensi dan fungsi uuidv7()...');
		await applyExtensions(testDbSql);
		console.info('   ✅ Ekstensi siap digunakan.');
	} catch (e: any) {
		console.error('   ❌ Gagal setup ekstensi/alias:', e.message);
	}

	try {
		console.info('3. Menyinkronkan skema (drizzle-kit push)...');
		execSync('bunx drizzle-kit push', {
			env: { ...process.env, DB_URL: DB_URL_TEST },
			stdio: 'inherit'
		});
		console.info('   ✅ Skema sinkron.');
	} catch (e: any) {
		console.error('   ❌ Gagal sinkron skema:', e.message);
		process.exit(1);
	}

	try {
		console.info('3.5 Menyiapkan exclusion constraint dan dynamic slug triggers...');
		await applyCustomConstraints(testDbSql);
		const slugTables = await applySlugCollisionTrigger(testDbSql);
		console.info(`   ✅ Exclusion constraint & slug trigger aktif (${slugTables.length} tabel).`);
	} catch (e: any) {
		console.error('   ❌ Gagal setup constraint/trigger:', e.message);
		process.exit(1);
	}

	try {
		console.info('4. Menyiapkan mock data dan trigger untuk lingkungan pengujian...');

		// 1. Seed mock user
		await testDbSql`
			INSERT INTO "dt_auth_user" (id, name, email, email_verified, created_at, updated_at)
			VALUES ('00000000-0000-0000-0000-000000000000', 'Mock User', 'mock-user@example.com', true, now(), now())
			ON CONFLICT (id) DO NOTHING
		`;

		// 2. Seed mock daerah
		await testDbSql`
			INSERT INTO "dt_umum_daerah" (id, nama_daerah, level, is_desa, created_by, updated_by, created_at, updated_at)
			VALUES ('00000000-0000-7000-8000-000000000001', 'Mock Daerah', 2, 0, '00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', now(), now())
			ON CONFLICT (id) DO NOTHING
		`;

		// 3. Create PL/pgSQL function to auto-create missing daerah
		await testDbSql`
			CREATE OR REPLACE FUNCTION check_or_insert_mock_daerah()
			RETURNS TRIGGER AS $$
			BEGIN
				IF NEW.daerah_id IS NOT NULL THEN
					IF NOT EXISTS (SELECT 1 FROM dt_umum_daerah WHERE id = NEW.daerah_id) THEN
						INSERT INTO dt_umum_daerah (id, nama_daerah, level, is_desa, created_by, updated_by, created_at, updated_at)
						VALUES (NEW.daerah_id, 'Mock Daerah', 2, 0, '00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', now(), now())
						ON CONFLICT (id) DO NOTHING;
					END IF;
				END IF;
				RETURN NEW;
			END;
			$$ LANGUAGE plpgsql;
		`;

		// 4. Create trigger on tables with daerah_id
		const tablesWithDaerahId = [
			'dt_perencanaan_rka_sub_giat',
			'dt_perencanaan_rka_skpd',
			'dt_perencanaan_rka_pembiayaan',
			'dt_perencanaan_rka_pendapatan'
		];
		for (const tbl of tablesWithDaerahId) {
			await testDbSql.unsafe(`
				CREATE OR REPLACE TRIGGER trg_check_daerah_id_${tbl}
				BEFORE INSERT OR UPDATE ON "${tbl}"
				FOR EACH ROW
				EXECUTE FUNCTION check_or_insert_mock_daerah();
			`);
		}

		// 5. Create PL/pgSQL function to auto-create missing daerah locations
		await testDbSql`
			CREATE OR REPLACE FUNCTION check_or_insert_mock_daerah_lokasi()
			RETURNS TRIGGER AS $$
			BEGIN
				IF NEW.kab_kota_id IS NOT NULL THEN
					IF NOT EXISTS (SELECT 1 FROM dt_umum_daerah WHERE id = NEW.kab_kota_id) THEN
						INSERT INTO dt_umum_daerah (id, nama_daerah, level, is_desa, created_by, updated_by, created_at, updated_at)
						VALUES (NEW.kab_kota_id, 'Mock Kabupaten/Kota', 3, 0, '00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', now(), now())
						ON CONFLICT (id) DO NOTHING;
					END IF;
				END IF;
				IF NEW.camat_id IS NOT NULL THEN
					IF NOT EXISTS (SELECT 1 FROM dt_umum_daerah WHERE id = NEW.camat_id) THEN
						INSERT INTO dt_umum_daerah (id, nama_daerah, level, is_desa, created_by, updated_by, created_at, updated_at)
						VALUES (NEW.camat_id, 'Mock Kecamatan', 4, 0, '00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', now(), now())
						ON CONFLICT (id) DO NOTHING;
					END IF;
				END IF;
				IF NEW.lurah_id IS NOT NULL THEN
					IF NOT EXISTS (SELECT 1 FROM dt_umum_daerah WHERE id = NEW.lurah_id) THEN
						INSERT INTO dt_umum_daerah (id, nama_daerah, level, is_desa, created_by, updated_by, created_at, updated_at)
						VALUES (NEW.lurah_id, 'Mock Kelurahan', 5, 1, '00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', now(), now())
						ON CONFLICT (id) DO NOTHING;
					END IF;
				END IF;
				RETURN NEW;
			END;
			$$ LANGUAGE plpgsql;
		`;

		// 6. Create trigger on dt_perencanaan_rka_sub_giat_lokasi
		await testDbSql`
			CREATE OR REPLACE TRIGGER trg_check_daerah_lokasi_dt_perencanaan_rka_sub_giat_lokasi
			BEFORE INSERT OR UPDATE ON "dt_perencanaan_rka_sub_giat_lokasi"
			FOR EACH ROW
			EXECUTE FUNCTION check_or_insert_mock_daerah_lokasi();
		`;

		console.info('   ✅ Mock data dan trigger berhasil disiapkan.');
	} catch (error: any) {
		console.error('   ❌ Gagal menyiapkan mock data / trigger:', error.message);
		process.exit(1);
	}

	console.info('\n✨ Setup selesai!');
	await testDbSql.end();
};

await setup();
