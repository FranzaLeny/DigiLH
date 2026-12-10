import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import {
	presensiAbsen,
	presensiHariLibur,
	presensiJadwalHarian,
	presensiLog,
	presensiPegawai,
	presensiPengaturan
} from '@modules/umum/presensi/presensi.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

let authAdmin: Record<string, string>;
let testSkpdId = '';
let testPengaturanId = '';
let testPegawaiId = '';
let testPegawai2Id = '';

let emptySkpdId = '';
let overrideSkpdId = '';

beforeAll(async () => {
	authAdmin = await getAuthAdminHeader();

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found');

	const uniq = crypto.randomUUID().split('-')[0];
	try {
		await db
			.insert(pangkatGolongan)
			.values([
				{
					kode: 'IV/a',
					pangkat: 'Pembina',
					golongan: 'IV',
					ruang: 'a',
					status: STATUS.ACTIVE,
					createdBy: adminUser.id,
					updatedBy: adminUser.id
				}
			])
			.onConflictDoNothing();
	} catch {
		// ignore
	}
	// Create test SKPD
	const [newSkpd] = await db
		.insert(skpd)
		.values({
			kode: `SKPD-TEST-REP-${uniq}`,
			nama: 'SKPD Test Presensi Report',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testSkpdId = newSkpd.id;

	// Create Active Pengaturan
	const [activePengaturan] = await db
		.insert(presensiPengaturan)
		.values({
			skpdId: testSkpdId,
			latitude: '-6.20',
			longitude: '106.81',
			radius: 100,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			status: STATUS.ACTIVE,
			tanggalMulai: '2026-06-01',
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testPengaturanId = activePengaturan.id;

	await db.insert(presensiJadwalHarian).values([
		{
			pengaturanId: testPengaturanId,
			hari: 1,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			isLibur: 0
		},
		{
			pengaturanId: testPengaturanId,
			hari: 2,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			isLibur: 0
		},
		{
			pengaturanId: testPengaturanId,
			hari: 3,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			isLibur: 0
		},
		{
			pengaturanId: testPengaturanId,
			hari: 4,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			isLibur: 0
		},
		{
			pengaturanId: testPengaturanId,
			hari: 5,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			isLibur: 0
		},
		{
			pengaturanId: testPengaturanId,
			hari: 6,
			jamMasuk: '00:00:00',
			jamPulang: '00:00:00',
			isLibur: 1
		},
		{
			pengaturanId: testPengaturanId,
			hari: 0,
			jamMasuk: '00:00:00',
			jamPulang: '00:00:00',
			isLibur: 1
		}
	]);

	const [emptySkpd] = await db
		.insert(skpd)
		.values({
			kode: `SKPD-EMPTY-${uniq}`,
			nama: 'SKPD Empty',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	emptySkpdId = emptySkpd.id;

	await db
		.insert(presensiPengaturan)
		.values({
			skpdId: emptySkpdId,
			latitude: '-6.20',
			longitude: '106.81',
			radius: 100,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			status: STATUS.ACTIVE,
			tanggalMulai: '2026-06-01',
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});

	const [overrideSkpd] = await db
		.insert(skpd)
		.values({
			kode: `SKPD-OVERRIDE-${uniq}`,
			nama: 'SKPD Override',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	overrideSkpdId = overrideSkpd.id;

	const [overridePengaturan] = await db
		.insert(presensiPengaturan)
		.values({
			skpdId: overrideSkpdId,
			latitude: '-6.20',
			longitude: '106.81',
			radius: 100,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			status: STATUS.ACTIVE,
			tanggalMulai: '2026-06-01',
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();

	await db
		.insert(presensiJadwalHarian)
		.values([
			{
				pengaturanId: overridePengaturan.id,
				hari: 3,
				jamMasuk: '00:00:00',
				jamPulang: '00:00:00',
				isLibur: 1
			}
		]);

	const [overridePegawai] = await db
		.insert(pegawai)
		.values({
			skpdId: overrideSkpdId,
			namaSkpd: overrideSkpd.nama,
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Override',
			namaTanpaGelar: 'Pegawai Override',
			jenisPegawai: 'PNS',
			nip: '888888888',
			status: STATUS.ACTIVE,
			isAsn: 1,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();

	await db
		.insert(presensiPegawai)
		.values([
			{
				pengaturanId: overridePengaturan.id,
				pegawaiId: overridePegawai.id,
				nomorUrut: 1,
				jenisPegawai: 'PNS',
				jenisKelamin: 'L',
				nama: 'Pegawai Override',
				nip: '888888888'
			}
		]);

	// Seed Pegawai
	const [newPegawai] = await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: newSkpd.nama,
			instansi: 'Pemkab',
			jenisKelamin: 'P',
			nama: 'Pegawai Test Report',
			namaTanpaGelar: 'Pegawai Test Report',
			jenisPegawai: 'PPPK',
			nip: '555555555',
			status: STATUS.ACTIVE,
			isAsn: 1,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testPegawaiId = newPegawai.id;

	const [newPegawai2] = await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: newSkpd.nama,
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Test Report 2',
			namaTanpaGelar: 'Pegawai Test Report 2',
			jenisPegawai: 'PNS',
			nip: '666666666',
			kodePangkatGolongan: 'IV/a',
			status: STATUS.ACTIVE,
			isAsn: 1,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testPegawai2Id = newPegawai2.id;

	const [newPegawai3] = await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: newSkpd.nama,
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Test Report 3',
			namaTanpaGelar: 'Pegawai Test Report 3',
			jenisPegawai: 'PNS',
			nip: '777777777',
			status: STATUS.ACTIVE,
			isAsn: 1,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	const testPegawai3Id = newPegawai3.id;

	// Snapshot to Active Pengaturan
	await db.insert(presensiPegawai).values([
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawaiId,
			nomorUrut: 1,
			jenisPegawai: 'PPPK',
			jenisKelamin: 'L',
			nama: 'Pegawai Test Report',
			nip: '555555555'
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: newPegawai2.id,
			nomorUrut: 2,
			jenisPegawai: 'PNS',
			jenisKelamin: 'P',
			nama: 'Pegawai Test Report 2',
			nip: '666666666',
			kodePangkatGolongan: 'IV/a'
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			nomorUrut: 3,
			jenisPegawai: 'PNS',
			jenisKelamin: 'L',
			nama: 'Pegawai Test Report 3',
			nip: '777777777'
		}
	]);

	// Insert Log Presensi for June 10, 2026
	await db.insert(presensiLog).values([
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawaiId,
			tanggal: '2026-06-10',
			tipe: 'masuk',
			waktu: new Date('2026-06-10T07:15:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawaiId,
			tanggal: '2026-06-10',
			tipe: 'pulang',
			waktu: new Date('2026-06-10T17:15:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawaiId,
			tanggal: '2026-06-10',
			tipe: 'mulai-istirahat',
			waktu: new Date('2026-06-10T12:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawaiId,
			tanggal: '2026-06-10',
			tipe: 'selesai-istirahat',
			waktu: new Date('2026-06-10T13:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai2Id,
			tanggal: '2026-06-11',
			tipe: 'masuk',
			waktu: new Date('2026-06-11T07:15:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai2Id,
			tanggal: '2026-06-11',
			tipe: 'pulang',
			waktu: new Date('2026-06-11T17:15:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-12',
			tipe: 'masuk',
			waktu: new Date('2026-06-12T08:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-12',
			tipe: 'pulang',
			waktu: new Date('2026-06-12T16:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-14',
			tipe: 'masuk',
			waktu: new Date('2026-06-14T08:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-14',
			tipe: 'pulang',
			waktu: new Date('2026-06-14T16:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-15',
			tipe: 'masuk',
			waktu: new Date('2026-06-15T08:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-15',
			tipe: 'mulai-istirahat',
			waktu: new Date('2026-06-15T13:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-15',
			tipe: 'selesai-istirahat',
			waktu: new Date('2026-06-15T12:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-15',
			tipe: 'pulang',
			waktu: new Date('2026-06-15T16:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai2Id,
			tanggal: '2026-06-16',
			tipe: 'masuk',
			waktu: new Date('2026-06-16T13:30:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai2Id,
			tanggal: '2026-06-16',
			tipe: 'pulang',
			waktu: new Date('2026-06-16T17:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-17',
			tipe: 'masuk',
			waktu: new Date('2026-06-17T08:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-17',
			tipe: 'mulai-istirahat',
			waktu: new Date('2026-06-17T12:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-17',
			tipe: 'pulang',
			waktu: new Date('2026-06-17T16:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-18',
			tipe: 'masuk',
			waktu: new Date('2026-06-18T08:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai2Id,
			tanggal: '2026-06-15',
			tipe: 'masuk',
			waktu: new Date('2026-06-15T13:30:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai2Id,
			tanggal: '2026-06-15',
			tipe: 'pulang',
			waktu: new Date('2026-06-15T17:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-16',
			tipe: 'masuk',
			waktu: new Date('2026-06-16T08:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-16',
			tipe: 'mulai-istirahat',
			waktu: new Date('2026-06-16T13:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-16',
			tipe: 'selesai-istirahat',
			waktu: new Date('2026-06-16T12:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		},
		{
			pengaturanId: testPengaturanId,
			pegawaiId: testPegawai3Id,
			tanggal: '2026-06-16',
			tipe: 'pulang',
			waktu: new Date('2026-06-16T16:00:00Z'),
			deviceId: 'TEST-DEVICE',
			status: 1,
			latitude: '-6.20',
			longitude: '106.81',
			isLuarRadius: 0
		}
	]);

	await db.insert(presensiAbsen).values([
		{
			id: crypto.randomUUID(),
			skpdId: testSkpdId,
			pegawaiId: testPegawaiId,
			tanggal: '2026-06-09',
			tipe: 'cuti',
			keterangan: 'Cuti Tahunan',
			status: STATUS.APPROVED,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		},
		{
			id: crypto.randomUUID(),
			skpdId: testSkpdId,
			pegawaiId: testPegawai2Id,
			tanggal: '2026-06-10',
			tipe: 'tugas',
			keterangan: 'Tugas Belajar',
			status: STATUS.APPROVED,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		},
		{
			id: crypto.randomUUID(),
			skpdId: testSkpdId,
			pegawaiId: testPegawaiId,
			tanggal: '2026-06-08',
			tipe: 'sakit',
			keterangan: 'Sakit Demam',
			status: STATUS.APPROVED,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		},
		{
			id: crypto.randomUUID(),
			skpdId: testSkpdId,
			pegawaiId: testPegawai2Id,
			tanggal: '2026-06-12',
			tipe: 'tugas',
			keterangan: 'Tugas Dinas Hari Libur',
			status: STATUS.APPROVED,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		}
	]);

	await db
		.insert(presensiHariLibur)
		.values({
			id: crypto.randomUUID(),
			tanggal: '2026-06-12',
			nama: 'Hari Libur Contoh',
			tipe: 'libur_nasional',
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});
});

describe('GET /umum/presensi/report/harian', () => {
	it('should generate Harian JSON report', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-10`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();

		expect(json.pengaturan).toBeDefined();
		expect(json.pengaturan.hariKerjaTarget).toBe(1);
		expect(json.pengaturan.jamKerjaHarianTarget).toBe(7);
		expect(json.pengaturan.jamKerjaTarget).toBe(7);
		expect(json.pengaturan.items).toBeArrayOfSize(0);

		expect(json.presensiPegawai).toBeDefined();
		expect(Array.isArray(json.presensiPegawai)).toBeTrue();
		expect(json.presensiPegawai.length).toBeGreaterThan(0);

		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawaiId);
		expect(report).toBeDefined();
		expect(report.nama).toBe('Pegawai Test Report');
		expect(report.nomorUrut).toBe(1);

		// Check presensi log
		expect(report.presensiLog).toBeDefined();
		expect(report.presensiLog.masuk).toBeDefined();
		expect(report.presensiLog.masuk.status).toBe(1);
		expect(report.presensiLog.jamKerja).toBe(9);
		expect(report.presensiLog.jamKerjaEfektif).toBe(7);
	});

	it('should generate Harian report with tugas status and calculate jam kerja', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-10`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawai2Id);
		expect(report).toBeDefined();
		expect(report.presensiLog.status.statusPegawai).toBe('tugas');
		expect(report.presensiLog.jamKerja).toBe(7);
		expect(report.presensiLog.jamKerjaEfektif).toBe(7);
	});

	it('should generate Harian report with cuti status', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-09`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawaiId);
		expect(report).toBeDefined();
		expect(report.presensiLog.status.statusPegawai).toBe('cuti');
		expect(report.presensiLog.status.keterangan).toBe('Cuti Tahunan');
		expect(report.presensiLog.jamKerja).toBe(7);
		expect(report.presensiLog.jamKerjaEfektif).toBe(7);
	});

	it('should generate Harian report with sakit status', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-08`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawaiId);
		expect(report).toBeDefined();
		expect(report.presensiLog.status.statusPegawai).toBe('sakit');
		expect(report.presensiLog.status.keterangan).toBe('Sakit Demam');
		expect(report.presensiLog.jamKerja).toBe(7);
		expect(report.presensiLog.jamKerjaEfektif).toBe(7);
	});

	it('should generate Harian report with tugas status on holiday and calculate full jam kerja', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-12`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawai2Id);
		expect(report).toBeDefined();
		expect(report.presensiLog.status.statusPegawai).toBe('tugas');
		expect(report.presensiLog.status.keterangan).toBe('Tugas Dinas Hari Libur');
		expect(report.presensiLog.jamKerja).toBe(7);
		expect(report.presensiLog.jamKerjaEfektif).toBe(0);
	});

	it('should generate Harian report on holiday and include holiday name', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-12`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawaiId);
		expect(report).toBeDefined();
		expect(report.presensiLog.status.keterangan).toBe('Hari Libur Contoh');
		expect(report.presensiLog.jamKerja).toBe(0);
		expect(report.presensiLog.jamKerjaEfektif).toBe(0);
	});

	it('should generate Harian report with presence but no break logs and fallback to default break subtraction', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-11`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawai2Id);
		expect(report).toBeDefined();
		expect(report.presensiLog.masuk).toBeDefined();
		expect(report.presensiLog.pulang).toBeDefined();
		expect(report.presensiLog.mulaiIstirahat).toBeNull();
		expect(report.presensiLog.selesaiIstirahat).toBeNull();
		expect(report.presensiLog.jamKerja).toBe(9);
		expect(report.presensiLog.jamKerjaEfektif).toBe(7);
	});

	it('should generate Harian report on Saturday (weekend) and include weekend type', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-13`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.pengaturan.hariLibur).toBeDefined();
		expect(json.pengaturan.hariLibur).toBeArrayOfSize(1);
		expect(json.pengaturan.hariLibur[0].tipe).toBe('libur_jadwal');
		expect(json.pengaturan.hariLibur[0].keterangan).toBe('Hari Sabtu');
	});

	it('should generate Harian report on Sunday (weekend) and include weekend type', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-14`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.pengaturan.hariLibur).toBeDefined();
		expect(json.pengaturan.hariLibur).toBeArrayOfSize(1);
		expect(json.pengaturan.hariLibur[0].tipe).toBe('libur_jadwal');
		expect(json.pengaturan.hariLibur[0].keterangan).toBe('Hari Minggu');
	});

	it('should fallback to default break deduction if actual rest duration is invalid (selesai <= mulai)', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-15`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.nip === '777777777');
		expect(report).toBeDefined();
		expect(report.presensiLog.jamKerja).toBe(7);
	});

	it('should calculate jam kerja when check-in is after break time without subtracting break', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-16`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawai2Id);
		expect(report).toBeDefined();
		expect(report.presensiLog.jamKerja).toBe(3.5);
	});

	it('should fallback to default break when logSelesaiIstirahat is missing', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-17`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.nip === '777777777');
		expect(report).toBeDefined();
		expect(report.presensiLog.jamKerja).toBe(7);
	});

	it('should calculate 0 jamKerja when logPulang is missing', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-18`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.nip === '777777777');
		expect(report).toBeDefined();
		expect(report.presensiLog.jamKerja).toBe(0);
	});

	it('should handle weekday holiday override without weekend or national holiday label', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${overrideSkpdId}&tanggal=2026-06-10`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.nip === '888888888');
		expect(report).toBeDefined();
		expect(report.presensiLog.status.statusHari).toBe('hari_libur');
		expect(report.presensiLog.status.statusPegawai).toBe('libur');
		expect(report.presensiLog.status.keterangan).toBeNull();
	});

	it('should handle presensi log on national holiday with hadir status', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-12`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.nip === '777777777');
		expect(report).toBeDefined();
		expect(report.presensiLog.status.statusHari).toBe('hari_libur');
		expect(report.presensiLog.status.statusPegawai).toBe('hadir');
	});
});

describe('GET /umum/presensi/report/bulanan', () => {
	it('should generate Bulanan JSON report', async () => {
		const res = await app.request(
			`/umum/presensi/report/bulanan?skpdId=${testSkpdId}&bulan=6&tahun=2026`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();

		expect(json.pengaturan).toBeDefined();
		expect(json.pengaturan.hariKerjaTarget).toBe(21);
		expect(json.pengaturan.jamKerjaHarianTarget).toBe(7);
		expect(json.pengaturan.jamKerjaTarget).toBe(147);
		expect(json.pengaturan.items).toBeArrayOfSize(1);
		expect(json.pengaturan.items[0].hariKerjaTarget).toBe(21);
		expect(json.pengaturan.items[0].jamKerjaHarianTarget).toBe(7);
		expect(json.pengaturan.items[0].jamKerjaTarget).toBe(147);

		expect(json.presensiPegawai).toBeDefined();
		expect(Array.isArray(json.presensiPegawai)).toBeTrue();
		expect(json.presensiPegawai.length).toBeGreaterThan(0);

		const report = json.presensiPegawai.find((r: any) => r.pegawaiId === testPegawaiId);
		expect(report).toBeDefined();
		expect(report.nama).toBe('Pegawai Test Report');
		expect(report.jumlahPresensi.jamKerja).toBe(23);
		expect(report.jumlahPresensi.jamKerjaEfektif).toBe(147);

		// Check presensiLogs map
		expect(report.presensiLogs).toBeDefined();
		const dateKey = '2026-06-10';
		expect(report.presensiLogs[dateKey]).toBeDefined();
		expect(report.presensiLogs[dateKey].masuk).toBeDefined();
		expect(report.presensiLogs[dateKey].masuk.status).toBe(1);
	});
});

describe('GET /umum/presensi/report/harian', () => {
	it('should return 400 if skpdId and pengaturanId missing in Harian', async () => {
		const res = await app.request(`/umum/presensi/report/harian?tanggal=2026-06-10`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(400);
	});
});

describe('GET /umum/presensi/report/bulanan', () => {
	it('should return 400 if skpdId and pengaturanId missing in Bulanan', async () => {
		const res = await app.request(`/umum/presensi/report/bulanan?bulan=6&tahun=2026`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(400);
	});
});

describe('GET /umum/presensi/report/harian', () => {
	it('should generate Harian report with default tanggal (today)', async () => {
		const res = await app.request(`/umum/presensi/report/harian?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/presensi/report/bulanan', () => {
	it('should generate Bulanan report with default bulan and tahun', async () => {
		const res = await app.request(`/umum/presensi/report/bulanan?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
	});

	it('should return 404 for Bulanan if SKPD has no pengaturan', async () => {
		const res = await app.request(
			`/umum/presensi/report/bulanan?skpdId=019f098e-b8d6-77a7-a2d4-7eb791ccded9`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(404);
	});
});

describe('GET /umum/presensi/report/harian', () => {
	it('should return 404 for Harian if SKPD has no active pengaturan', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=019f098e-b8d6-77a7-a2d4-7eb791ccded9`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(404);
	});
});

describe('GET /umum/presensi/report/bulanan', () => {
	it('should return 404 if no pengaturan found in month', async () => {
		const res = await app.request(
			`/umum/presensi/report/bulanan?skpdId=${emptySkpdId}&bulan=1&tahun=2024`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(404);
		const json: any = await res.json();
		expect(json.errorCode).toBe('PENGATURAN_NOT_FOUND');
	});

	it('should set status to belum_presensi and not count as alpa for future dates', async () => {
		const futureYear = new Date().getFullYear() + 1;
		const futureDate = new Date(Date.UTC(futureYear, 0, 1));
		while (futureDate.getUTCDay() === 0 || futureDate.getUTCDay() === 6) {
			futureDate.setUTCDate(futureDate.getUTCDate() + 1);
		}
		const futureDateKey = futureDate.toISOString().slice(0, 10);

		const res = await app.request(
			`/umum/presensi/report/bulanan?skpdId=${testSkpdId}&bulan=1&tahun=${futureYear}`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.presensiPegawai).toBeDefined();
		expect(json.presensiPegawai.length).toBeGreaterThan(0);

		const pegawaiReport = json.presensiPegawai[0];
		expect(pegawaiReport.presensiLogs).toBeDefined();

		const log = pegawaiReport.presensiLogs[futureDateKey];
		expect(log).toBeDefined();
		expect(log.status.statusPegawai).toBe('belum_presensi');

		expect(pegawaiReport.jumlahPresensi.hariAlpa).toBe(0);
	});

	it('should return empty list of pegawai for Bulanan report if no pegawai has pengaturan', async () => {
		const res = await app.request(
			`/umum/presensi/report/bulanan?skpdId=${emptySkpdId}&bulan=6&tahun=2026`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.presensiPegawai).toBeDefined();
		expect(json.presensiPegawai).toBeArrayOfSize(0);
	});

	it('should generate Bulanan report filtered by pegawaiId', async () => {
		const res = await app.request(
			`/umum/presensi/report/bulanan?skpdId=${testSkpdId}&bulan=6&tahun=2026&pegawaiId=${testPegawaiId}`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.presensiPegawai).toBeDefined();
		expect(json.presensiPegawai).toBeArrayOfSize(1);
		expect(json.presensiPegawai[0].pegawaiId).toBe(testPegawaiId);
	});

	it('should handle presensi log on holiday with hadir status', async () => {
		const res = await app.request(
			`/umum/presensi/report/harian?skpdId=${testSkpdId}&tanggal=2026-06-14`,
			{ method: 'GET', headers: authAdmin }
		);

		expect(res.status).toBe(200);
		const json: any = await res.json();
		const report = json.presensiPegawai.find((r: any) => r.nip === '777777777');
		expect(report).toBeDefined();
		expect(report.presensiLog.status.statusHari).toBe('hari_libur');
		expect(report.presensiLog.status.statusPegawai).toBe('hadir');
	});
});
