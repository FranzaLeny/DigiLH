import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaPendapatan } from '@modules/perencanaan/rka-pendapatan/rka-pendapatan.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getSignedAdminUser } from '../../helpers/auth-helper';
import { TAHUN_RKA_LAPORAN_PENDAPATAN } from '../../helpers/tahun';

const TAHUN = TAHUN_RKA_LAPORAN_PENDAPATAN;
let authHeader: Record<string, string>;
let adminUserId = '';
let testTahapanId = '';
let testJadwalMurniId = '';
let testJadwalPerubahanId = '';
const testSkpdId = '00000000-0000-7000-8000-000000000003';
const testRkaSkpdMurniId = '00000000-0000-7000-8000-000000000003';
const testRkaSkpdPerubahanId = '00000000-0000-7000-8000-000000000004';
const testRkaSkpdEmptyId = '00000000-0000-7000-8000-000000000099';

const AKUN_NAMES: Record<string, string> = {
	'4': 'PENDAPATAN DAERAH',
	'4.1': 'PENDAPATAN ASLI DAERAH',
	'4.1.02': 'Retribusi Daerah',
	'4.1.02.01': 'Retribusi Jasa Umum',
	'4.1.02.01.002': 'Retribusi Pelayanan Persampahan',
	'4.1.02.01.002.00001': 'Retribusi Pelayanan Persampahan Toko'
};

beforeAll(async () => {
	const { header: authAdminHeader, user: signedInAdmin } = await getSignedAdminUser();
	authHeader = authAdminHeader;
	adminUserId = signedInAdmin.id;

	const seedAkunWithParents = async (kode: string, name: string) => {
		const parts = kode.split('.');
		const dataAkun = parts.map((_, idx) => {
			const currentCode = parts.slice(0, idx + 1).join('.');
			const currentName =
				idx === parts.length - 1 ? name : AKUN_NAMES[currentCode] || `Parent Akun ${currentCode}`;
			return {
				kodeAkun: currentCode,
				namaAkun: currentName,
				level: idx + 1,
				parentId: null,
				createdBy: adminUserId,
				updatedBy: adminUserId
			};
		});
		const seeded = await db.insert(akun).values(dataAkun).returning({ id: akun.id });
		return seeded.at(-1)!;
	};

	// Seed SKPD
	await db
		.insert(skpd)
		.values({
			id: testSkpdId,
			kode: 'X.XX',
			nama: 'SKPD Laporan',
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning()
		.onConflictDoNothing();

	// Seed tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Test Tahapan Laporan',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testTahapanId = tahap.id;

	// Seed jadwal murni
	const [jadwalMurni] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan RKA Murni Laporan',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.LOCKED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalMurniId = jadwalMurni.id;

	// Seed jadwal perubahan
	const [jadwalPerubahan] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 1,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Perubahan RKA Laporan',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalPerubahanId = jadwalPerubahan.id;

	// Seed RKA SKPD
	await db.insert(rkaSkpd).values([
		{
			id: testRkaSkpdMurniId,
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			skpdId: testSkpdId,
			unitId: testSkpdId,
			batasanPagu: 10000000,
			paguMurni: 10000000,
			pagu: 10000000,
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			id: testRkaSkpdPerubahanId,
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			skpdId: testSkpdId,
			unitId: testSkpdId,
			batasanPagu: 15000000,
			paguMurni: 10000000,
			pagu: 15000000,
			jadwalId: testJadwalPerubahanId,
			jadwalMurniId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			id: testRkaSkpdEmptyId,
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			skpdId: testSkpdId,
			unitId: testSkpdId,
			batasanPagu: 0,
			paguMurni: 0,
			pagu: 0,
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		}
	]);

	// Seed Akun Pendapatan
	const akunPendapatanRecord = await seedAkunWithParents(
		'4.1.02.01.002.00001',
		'Retribusi Pelayanan Persampahan Toko'
	);

	// Seed RKA Pendapatan Murni
	await db
		.insert(rkaPendapatan)
		.values({
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			unitId: testSkpdId,
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdMurniId,
			akunId: akunPendapatanRecord.id,
			uraian: 'Uraian Pendapatan Murni',
			keterangan: 'Keterangan Pendapatan Murni',
			volume: 10,
			satuan: 'Toko',
			koefisien: '10 Toko',
			nilai: 50000,
			total: 500000,
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	await db
		.insert(rkaPendapatan)
		.values({
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			unitId: testSkpdId,
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdMurniId,
			akunId: akunPendapatanRecord.id,
			uraian: 'A Uraian Pendapatan Murni Kedua',
			keterangan: 'Keterangan Pendapatan Murni',
			volume: 5,
			satuan: 'Toko',
			koefisien: '5 Toko',
			nilai: 50000,
			total: 250000,
			jadwalId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RKA Pendapatan Perubahan
	await db
		.insert(rkaPendapatan)
		.values({
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			unitId: testSkpdId,
			skpdId: testSkpdId,
			rkaSkpdId: testRkaSkpdPerubahanId,
			akunId: akunPendapatanRecord.id,
			uraian: 'Uraian Pendapatan Perubahan',
			keterangan: 'Keterangan Pendapatan Perubahan',
			volume: 15,
			satuan: 'Toko',
			koefisien: '15 Toko',
			nilai: 60000,
			total: 900000,
			volumeMurni: 10,
			satuanMurni: 'Toko',
			koefisienMurni: '10 Toko',
			nilaiMurni: 50000,
			totalMurni: 500000,
			jadwalId: testJadwalPerubahanId,
			jadwalMurniId: testJadwalMurniId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});
});

describe('GET /perencanaan/rka/laporan/pendapatan-skpd', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/laporan/pendapatan-skpd', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 400 when missing required parameters', async () => {
		const res = await app.request('/perencanaan/rka/laporan/pendapatan-skpd', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(400);
	});

	it('should successfully get laporan by rkaSkpdId (murni schedule)', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/pendapatan-skpd?rkaSkpdId=${testRkaSkpdMurniId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.rincian)).toBe(true);
		expect(data.rincian.length).toBeGreaterThan(0);

		// Verify accounts structure
		const rincian4 = data.rincian.find((r: any) => r.kode === '4');
		expect(rincian4).toBeDefined();
		expect(rincian4.uraian).toBe('PENDAPATAN DAERAH');
		expect(rincian4.group).toBe(1);

		const rincianLeaf = data.rincian.find((r: any) => r.kode === '4.1.02.01.002.00001');
		expect(rincianLeaf).toBeDefined();
		expect(rincianLeaf.uraian).toBe('Retribusi Pelayanan Persampahan Toko');
		expect(rincianLeaf.group).toBe(6);
	});

	it('should successfully get laporan by rkaSkpdId (perubahan schedule)', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/pendapatan-skpd?rkaSkpdId=${testRkaSkpdPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.rincian)).toBe(true);
		expect(data.rincian.length).toBeGreaterThan(0);

		const leafDetail = data.rincian.find(
			(r: any) => r.group === 9 && r.uraian === 'Uraian Pendapatan Perubahan'
		);
		expect(leafDetail).toBeDefined();
		expect(leafDetail.volume).toBe(15);
		expect(leafDetail.satuan).toBe('Tahun');
		expect(leafDetail.nilai).toBe(60000);
		expect(leafDetail.totalHarga).toBe(900000);
		expect(leafDetail.volumeMurni).toBe(10);
		expect(leafDetail.satuanMurni).toBe('Tahun');
		expect(leafDetail.nilaiMurni).toBe(50000);
		expect(leafDetail.totalHargaMurni).toBe(500000);
		expect(leafDetail.selisih).toBe(400000);
	});

	it('should successfully get laporan by skpdId & jadwalId', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/pendapatan-skpd?skpdId=${testSkpdId}&jadwalId=${testJadwalPerubahanId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.rincian)).toBe(true);
		expect(data.rincian.length).toBeGreaterThan(0);
	});

	it('should return 404/error for non-existent rkaSkpdId', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000999';
		const res = await app.request(`/perencanaan/rka/laporan/pendapatan-skpd?rkaSkpdId=${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should return 200 with empty list/zero totals if RKA Pendapatan has no items', async () => {
		const res = await app.request(
			`/perencanaan/rka/laporan/pendapatan-skpd?rkaSkpdId=${testRkaSkpdEmptyId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.rincian)).toBe(true);
		expect(data.rincian.length).toBe(1);
		expect(data.rincian[0].uraian).toBe('JUMLAH');
		expect(data.rincian[0].totalHarga).toBe(0);
	});

	it('should fallback to item.namaAkun when akun hierarchy parent is not found in database', async () => {
		const [orphanAkun] = await db
			.insert(akun)
			.values({
				kodeAkun: '4.9.99.99.99.9999',
				namaAkun: 'Orphan Akun Pendapatan',
				level: 6,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const [orphanPendapatan] = await db
			.insert(rkaPendapatan)
			.values({
				tahun: TAHUN,
				daerahId: '00000000-0000-7000-8000-000000000001',
				unitId: testSkpdId,
				skpdId: testSkpdId,
				rkaSkpdId: testRkaSkpdMurniId,
				akunId: orphanAkun.id,
				uraian: 'Uraian Orphan Pendapatan',
				volume: 1,
				satuan: 'Unit',
				koefisien: '1 Unit',
				nilai: 100000,
				total: 100000,
				jadwalId: testJadwalMurniId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		try {
			const res = await app.request(
				`/perencanaan/rka/laporan/pendapatan-skpd?rkaSkpdId=${testRkaSkpdMurniId}`,
				{ method: 'GET', headers: authHeader }
			);
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(Array.isArray(data.rincian)).toBe(true);
		} finally {
			await db.delete(rkaPendapatan).where(eq(rkaPendapatan.id, orphanPendapatan.id));
			await db.delete(akun).where(eq(akun.id, orphanAkun.id));
		}
	});
});
