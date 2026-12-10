import { describe, expect, it } from 'bun:test';

import { getTableColumns, getTableName } from 'drizzle-orm';

import * as schema from '@modules/schema';

// List of all tables to validate
const tables = [
	{ name: 'user', table: schema.user, expectedTableName: 'dt_auth_user' },
	{ name: 'session', table: schema.session, expectedTableName: 'dt_auth_session' },
	{ name: 'account', table: schema.account, expectedTableName: 'dt_auth_account' },
	{ name: 'verification', table: schema.verification, expectedTableName: 'dt_auth_verification' },
	{
		name: 'rateLimit',
		table: schema.rateLimit,
		expectedTableName: 'dt_auth_rate_limit',
		skipTimestamp: true
	},
	{ name: 'pengaduan', table: schema.pengaduan, expectedTableName: 'dt_layanan_pengaduan' },
	{ name: 'akun', table: schema.akun, expectedTableName: 'dt_perencanaan_akun' },
	{
		name: 'mapAkunTahun',
		table: schema.mapAkunTahun,
		expectedTableName: 'dt_perencanaan_akun_tahun',
		skipId: true,
		skipTimestamp: true
	},
	{ name: 'tahapan', table: schema.tahapan, expectedTableName: 'dt_perencanaan_tahapan' },
	{ name: 'satuan', table: schema.satuan, expectedTableName: 'dt_perencanaan_satuan' },
	{
		name: 'standarHarga',
		table: schema.standarHarga,
		expectedTableName: 'dt_perencanaan_standar_harga'
	},
	{
		name: 'mapStandarHargaAkun',
		table: schema.mapStandarHargaAkun,
		expectedTableName: 'dt_perencanaan_standar_harga_akun',
		skipId: true,
		skipTimestamp: true
	},
	{ name: 'sumberDana', table: schema.sumberDana, expectedTableName: 'dt_perencanaan_sumber_dana' },
	{
		name: 'mapSumberDanaTahun',
		table: schema.mapSumberDanaTahun,
		expectedTableName: 'dt_perencanaan_sumber_dana_tahun',
		skipId: true,
		skipTimestamp: true
	},
	{ name: 'rkaJadwal', table: schema.rkaJadwal, expectedTableName: 'dt_perencanaan_rka_jadwal' },
	{ name: 'rkaGiat', table: schema.rkaGiat, expectedTableName: 'dt_perencanaan_rka_kegiatan' },
	{
		name: 'rkaGiatCapaian',
		table: schema.rkaGiatCapaian,
		expectedTableName: 'dt_perencanaan_rka_giat_capaian'
	},
	{
		name: 'rkaGiatHasil',
		table: schema.rkaGiatHasil,
		expectedTableName: 'dt_perencanaan_rka_giat_hasil'
	},
	{
		name: 'rkaGiatOutput',
		table: schema.rkaGiatOutput,
		expectedTableName: 'dt_perencanaan_rka_giat_output'
	},
	{ name: 'rkaSubGiat', table: schema.rkaSubGiat, expectedTableName: 'dt_perencanaan_rka_sub_giat' },
	{
		name: 'rkaSubGiatDana',
		table: schema.rkaSubGiatDana,
		expectedTableName: 'dt_perencanaan_rka_sub_giat_dana'
	},
	{
		name: 'rkaSubGiatLabel',
		table: schema.rkaSubGiatLabel,
		expectedTableName: 'dt_perencanaan_rka_sub_giat_label'
	},
	{
		name: 'rkaSubGiatLokasi',
		table: schema.rkaSubGiatLokasi,
		expectedTableName: 'dt_perencanaan_rka_sub_giat_lokasi'
	},
	{
		name: 'rkaSubGiatOutput',
		table: schema.rkaSubGiatOutput,
		expectedTableName: 'dt_perencanaan_rka_sub_giat_output'
	},
	{
		name: 'rkaSubGiatTag',
		table: schema.rkaSubGiatTag,
		expectedTableName: 'dt_perencanaan_rka_sub_giat_tag'
	},
	{
		name: 'rkaSubGiatRinciKet',
		table: schema.rkaSubGiatRinciKet,
		expectedTableName: 'dt_perencanaan_rka_sub_giat_rinci_ket'
	},
	{
		name: 'rkaSubGiatRinciKel',
		table: schema.rkaSubGiatRinciKel,
		expectedTableName: 'dt_perencanaan_rka_sub_giat_rinci_kel'
	},
	{
		name: 'rkaSubGiatRinci',
		table: schema.rkaSubGiatRinci,
		expectedTableName: 'dt_perencanaan_rka_sub_giat_rinci'
	},
	{ name: 'rkaSkpd', table: schema.rkaSkpd, expectedTableName: 'dt_perencanaan_rka_skpd' },
	{ name: 'tapd', table: schema.tapd, expectedTableName: 'dt_perencanaan_tapd' },
	{
		name: 'tapdAnggota',
		table: schema.tapdAnggota,
		expectedTableName: 'dt_perencanaan_tapd_anggota',
		skipTimestamp: true
	},
	{
		name: 'rkaPembiayaan',
		table: schema.rkaPembiayaan,
		expectedTableName: 'dt_perencanaan_rka_pembiayaan'
	},
	{
		name: 'rkaPendapatan',
		table: schema.rkaPendapatan,
		expectedTableName: 'dt_perencanaan_rka_pendapatan'
	},
	{ name: 'skpd', table: schema.skpd, expectedTableName: 'dt_umum_skpd' },
	{ name: 'pegawai', table: schema.pegawai, expectedTableName: 'dt_umum_pegawai' },
	{
		name: 'pangkatGolongan',
		table: schema.pangkatGolongan,
		expectedTableName: 'dt_umum_pangkat_golongan',
		skipId: true
	},
	{
		name: 'suratKlasifikasi',
		table: schema.suratKlasifikasi,
		expectedTableName: 'dt_umum_surat_klasifikasi'
	},
	{ name: 'kopSurat', table: schema.kopSurat, expectedTableName: 'dt_umum_kop_surat' },
	{ name: 'jenisNaskah', table: schema.jenisNaskah, expectedTableName: 'dt_umum_jenis_naskah' },
	{ name: 'penomoran', table: schema.penomoran, expectedTableName: 'dt_umum_penomoran' },
	{ name: 'suratKeluar', table: schema.suratKeluar, expectedTableName: 'dt_umum_surat_keluar' },
	{
		name: 'perjalananDinas',
		table: schema.perjalananDinas,
		expectedTableName: 'dt_umum_surat_perjalanan_dinas'
	},
	{
		name: 'perjalananDinasPelaksana',
		table: schema.perjalananDinasPelaksana,
		expectedTableName: 'dt_umum_surat_perjalanan_dinas_pelaksana',
		skipTimestamp: true
	},
	{
		name: 'perjalananDinasDasar',
		table: schema.perjalananDinasDasar,
		expectedTableName: 'dt_umum_surat_perjalanan_dinas_dasar',
		skipTimestamp: true
	},
	{
		name: 'perjalananDinasTujuan',
		table: schema.perjalananDinasTujuan,
		expectedTableName: 'dt_umum_surat_perjalanan_dinas_tujuan',
		skipTimestamp: true
	}
];

describe('Schema Validation', () => {
	for (const { name, table, expectedTableName, skipId, skipTimestamp } of tables as any[]) {
		describe(name, () => {
			it(`should have table name "${expectedTableName}"`, () => {
				expect(getTableName(table)).toBe(expectedTableName);
			});

			it('should have table name with dt_ prefix', () => {
				expect(getTableName(table)).toMatch(/^dt_/);
			});

			if (!skipId) {
				it('should have id column', () => {
					const columns = getTableColumns(table);
					expect(columns).toHaveProperty('id');
				});
			}

			if (!skipTimestamp) {
				it('should have timestamp columns (createdAt and updatedAt)', () => {
					const columns = getTableColumns(table);
					expect(columns).toHaveProperty('createdAt');
					expect(columns).toHaveProperty('updatedAt');
				});
			}
		});
	}
});
