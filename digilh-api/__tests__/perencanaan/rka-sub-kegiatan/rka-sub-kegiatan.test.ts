import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaGiat } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { rkaSubGiat } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { sumberDana } from '@modules/perencanaan/sumber-dana/sumber-dana.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../helpers/auth-helper';
import { TAHUN_RKA_SUB_GIAT } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_RKA_SUB_GIAT; //for unik data

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let adminUserId = '';
let testTahapanId = '';
let testJadwalId = '';
let testLockedJadwalId = '';
let testRkaGiatId = '';
let testLockedRkaGiatId = '';
let testRkaSubGiatJadwalLockedId = '';
let testExpiredJadwalId = '';
let testExpiredRkaGiatId = '';
let testRkaSubGiatExpiredId = '';

let testRkaSubGiatId = '';
let testSumberDanaId = '';

const getBasePayload = (rkaGiatId: string, jadwalId: string) => ({
	daerahId: '00000000-0000-7000-8000-000000000001',
	bidurId: '00000000-0000-7000-8000-000000000001',
	skpdId: '00000000-0000-7000-8000-000000000001',
	rkaSkpdId: '00000000-0000-7000-8000-000000000001',
	subSkpdId: '00000000-0000-7000-8000-000000000001',
	programId: '00000000-0000-7000-8000-000000000001',
	giatId: '00000000-0000-7000-8000-000000000001',
	subGiatId: '00000000-0000-7000-8000-000000000001',
	rkaGiatId,
	jadwalId,
	waktuAwal: 1,
	waktuAkhir: 1,
	kodeUrusan: 'X',
	namaUrusan: 'Urusan Test',
	kodeBidur: 'X',
	namaBidur: 'Bidang Urusan Test',
	kodeSkpd: 'X.XX',
	namaSkpd: 'SKPD Test',
	kodeProgram: 'X.XX.XX',
	namaProgram: 'Program Test',
	kodeGiat: 'X.XX.XX.X.XX',
	namaGiat: 'Kegiatan Test',
	kodeSubGiat: 'X.XX.XX.X.XX.XXXX',
	namaSubGiat: 'Sub Kegiatan Test',
	kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X',
	pagu: 0,
	paguMurni: 0,
	paguIndikatif: 0,
	paguNDepan: 0,
	paguNLalu: 0,
	paguN2Depan: 0,
	paguN2Lalu: 0,
	rkpdMurni: 0,
	rkpdPak: 0,
	kuaMurni: 0,
	kuaPak: 0
});

const getDbInsertData = (
	rkaGiatId: string,
	jadwalId: string,
	createdBy: string,
	extra: Partial<typeof rkaSubGiat.$inferInsert> = {}
) => ({
	daerahId: '00000000-0000-7000-8000-000000000001',
	bidurId: '00000000-0000-7000-8000-000000000001',
	skpdId: '00000000-0000-7000-8000-000000000001',
	rkaSkpdId: '00000000-0000-7000-8000-000000000001',
	subSkpdId: '00000000-0000-7000-8000-000000000001',
	programId: '00000000-0000-7000-8000-000000000001',
	giatId: '00000000-0000-7000-8000-000000000001',
	subGiatId: '00000000-0000-7000-8000-000000000001',
	rkaGiatId,
	jadwalId,
	waktuAwal: 1,
	waktuAkhir: 1,
	kodeUrusan: 'X',
	namaUrusan: 'Urusan Test',
	kodeBidur: 'X',
	namaBidur: 'Bidang Urusan Test',
	kodeSkpd: 'X.XX',
	namaSkpd: 'SKPD Test',
	kodeProgram: 'X.XX.XX',
	namaProgram: 'Program Test',
	kodeGiat: 'X.XX.XX.X.XX',
	namaGiat: 'Kegiatan Test',
	kodeSubGiat: 'X.XX.XX.X.XX.XXXX',
	namaSubGiat: 'Sub Kegiatan Test',
	kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X',
	pagu: 0,
	paguMurni: 0,
	paguIndikatif: 0,
	paguNDepan: 0,
	paguNLalu: 0,
	paguN2Depan: 0,
	paguN2Lalu: 0,
	rkpdMurni: 0,
	rkpdPak: 0,
	kuaMurni: 0,
	kuaPak: 0,
	createdBy,
	updatedBy: createdBy,
	...extra
});

beforeAll(async () => {
	const { header: authAdminHeader, user: signedInAdmin } = await getSignedAdminUser();
	const { header } = await getSignedUserRole({
		username: 'testuser_forbidden_rkasubgiat',
		password: 'password123',
		email: 'testuser_forbidden_rkasubgiat@example.com',
		name: 'Test User Forbidden Rka Sub Giat',
		role: 'user'
	});
	authHeader = authAdminHeader;
	adminUserId = signedInAdmin.id;
	userHeader = header;

	// Seed Dependencies
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Test Tahapan RKA Sub Giat',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testTahapanId = tahap.id;

	const [jadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan RKA Sub Giat',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalId = jadwal.id;

	await db
		.insert(skpd)
		.values({
			id: '00000000-0000-7000-8000-000000000001',
			kode: 'X.XX',
			nama: 'SKPD Test',
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.onConflictDoNothing();

	await db
		.insert(rkaSkpd)
		.values({
			id: '00000000-0000-7000-8000-000000000001',
			tahun: TAHUN,
			daerahId: '00000000-0000-7000-8000-000000000001',
			skpdId: '00000000-0000-7000-8000-000000000001',
			unitId: '00000000-0000-7000-8000-000000000001',
			batasanPagu: 10000000,
			paguMurni: 10000000,
			pagu: 10000000,
			jadwalId: testJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.onConflictDoNothing();

	const [giat] = await db
		.insert(rkaGiat)
		.values({
			sipdBlId: 101,
			giatId: '00000000-0000-7000-8000-000000000001',
			kodeBl: '5.1.01.01',
			sasaran: 'Sasaran Test',
			jadwalId: testJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRkaGiatId = giat.id;

	const [lockedJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan RKA Sub Giat (Locked)',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.LOCKED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedJadwalId = lockedJadwal.id;

	const [lockedGiat] = await db
		.insert(rkaGiat)
		.values({
			sipdBlId: 102,
			giatId: '00000000-0000-7000-8000-000000000002',
			kodeBl: '5.1.01.02',
			sasaran: 'Sasaran Test Locked',
			jadwalId: testLockedJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedRkaGiatId = lockedGiat.id;

	const [sd] = await db
		.insert(sumberDana)
		.values({
			kodeDana: '5.1.1.1',
			namaDana: 'Sumber Dana Test',
			level: 1,
			status: 1,
			setInput: 1,
			setKabKota: 1,
			setProv: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSumberDanaId = sd.id;

	// Seed RKA Sub Kegiatan for independent test cases
	const [subGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getDbInsertData(testRkaGiatId, testJadwalId, adminUserId, {
				kodeSubGiat: 'X.XX.XX.X.XX.XXXX.SEED',
				kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X.SEED',
				namaSubGiat: 'Sub Giat Seeded'
			})
		)
		.returning();
	testRkaSubGiatId = subGiat.id;

	const [subGiatJadwalLocked] = await db
		.insert(rkaSubGiat)
		.values(
			getDbInsertData(testRkaGiatId, testLockedJadwalId, adminUserId, {
				kodeSubGiat: 'X.XX.XX.X.XX.XXXX.SUBGIA',
				kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X.SUBGIA',
				namaSubGiat: 'Sub Giat Jadwal Locked',
				kunciBl: 0
			})
		)
		.returning();
	testRkaSubGiatJadwalLockedId = subGiatJadwalLocked.id;

	const [expiredJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN + 1,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan RKA Sub Giat (Expired)',
			tahapId: testTahapanId,
			waktuMulai: new Date(Date.now() - 7200000),
			waktuSelesai: new Date(Date.now() - 3600000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testExpiredJadwalId = expiredJadwal.id;

	const [expiredGiat] = await db
		.insert(rkaGiat)
		.values({
			sipdBlId: 103,
			giatId: '00000000-0000-7000-8000-000000000001',
			kodeBl: '5.1.01.03',
			sasaran: 'Sasaran Expired Test',
			jadwalId: testExpiredJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testExpiredRkaGiatId = expiredGiat.id;

	const [subGiatExpired] = await db
		.insert(rkaSubGiat)
		.values(
			getDbInsertData(testExpiredRkaGiatId, testExpiredJadwalId, adminUserId, {
				kodeSubGiat: 'X.XX.XX.X.XX.XXXX.EXPIRED',
				kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X.EXPIRED',
				namaSubGiat: 'Sub Giat Jadwal Expired',
				kunciBl: 0
			})
		)
		.returning();
	testRkaSubGiatExpiredId = subGiatExpired.id;
});

describe('POST /perencanaan/rka/sub-kegiatan', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(getBasePayload(testRkaGiatId, testJadwalId))
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify(getBasePayload(testRkaGiatId, testJadwalId))
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new rka sub giat', async () => {
		const payload = { ...getBasePayload(testRkaGiatId, testJadwalId), namaSubGiat: 'Sub Giat Test' };

		const res = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaSubGiat).toBe(payload.namaSubGiat);
	});

	it('should successfully create a new rka sub giat with details (dana, label, lokasi, output, tag)', async () => {
		const payload = {
			...getBasePayload(testRkaGiatId, testJadwalId),
			namaSubGiat: 'Sub Giat Test With Details',
			kodeSubGiat: 'X.XX.XX.X.XX.XXXX.WITH.DET',
			kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X.DET',
			dana: [
				{ sumberDanaId: testSumberDanaId, pagu: 1500000, kode: '5.1.1.1', nama: 'Sumber Dana Test' }
			],
			label: [
				{
					namaLabelPusat: 'Label Pusat Test',
					namaLabelProv: 'Label Prov Test',
					namaLabelKabKota: 'Label Kab Kota Test'
				}
			],
			lokasi: [
				{
					namaKabKota: 'Kabupaten Test',
					namaCamat: 'Kecamatan Test',
					namaLurah: 'Kelurahan Test',
					kabKotaId: '01900000-0000-7000-8000-000000000001',
					camatId: '01900000-0000-7000-8000-000000000002',
					lurahId: '01900000-0000-7000-8000-000000000003'
				}
			],
			output: [
				{ tolakUkur: 'Tolak Ukur Test', target: '10', satuan: 'Dokumen', targetTeks: '10 Dokumen' }
			],
			tag: [{ tag: 'Tag Test' }]
		};

		const res = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaSubGiat).toBe(payload.namaSubGiat);
		expect(data.rkaSubGiatDana).toHaveLength(1);
		expect(Number(data.rkaSubGiatDana[0].pagu)).toBe(1500000);
		expect(data.rkaSubGiatLabel).toHaveLength(1);
		expect(data.rkaSubGiatLabel[0].namaLabelPusat).toBe('Label Pusat Test');
		expect(data.rkaSubGiatLokasi).toHaveLength(1);
		expect(data.rkaSubGiatLokasi[0].namaKabKota).toBe('Kabupaten Test');
		expect(data.rkaSubGiatLokasi[0].kabKotaId).toBe('01900000-0000-7000-8000-000000000001');
		expect(data.rkaSubGiatLokasi[0].camatId).toBe('01900000-0000-7000-8000-000000000002');
		expect(data.rkaSubGiatLokasi[0].lurahId).toBe('01900000-0000-7000-8000-000000000003');
		expect(data.rkaSubGiatOutput).toHaveLength(1);
		expect(data.rkaSubGiatOutput[0].tolakUkur).toBe('Tolak Ukur Test');
		expect(data.rkaSubGiatTag).toHaveLength(1);
		expect(data.rkaSubGiatTag[0].tag).toBe('Tag Test');
	});

	it('should return 422 when creating on locked jadwal', async () => {
		const payload = {
			...getBasePayload(testLockedRkaGiatId, testLockedJadwalId),
			namaSubGiat: 'Sub Giat on Locked Jadwal'
		};

		const res = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should return 422 when creating on expired jadwal', async () => {
		const payload = {
			...getBasePayload(testExpiredRkaGiatId, testExpiredJadwalId),
			namaSubGiat: 'Sub Giat on Expired Jadwal'
		};

		const res = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		);
	});
});

describe('GET /perencanaan/rka/sub-kegiatan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 400 when query parameters violate validation rules', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('INVALID_QUERY_PARAM');
	});

	it('should successfully list rka sub giat', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?tahun=${TAHUN}&skpdId=00000000-0000-7000-8000-000000000001`,
			{ method: 'GET', headers: authHeader }
		);

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?tahun=${TAHUN}&skpdId=00000000-0000-7000-8000-000000000001`,
			{ method: 'GET', headers: userHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should list with search parameter', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?search=Sub Giat&tahun=${TAHUN}&skpdId=00000000-0000-7000-8000-000000000001`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?sort=-namaSubGiat&tahun=${TAHUN}&skpdId=00000000-0000-7000-8000-000000000001`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should filter by skpdId', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?skpdId=00000000-0000-7000-8000-000000000001&tahun=${TAHUN}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should filter by subSkpdId', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?subSkpdId=00000000-0000-7000-8000-000000000001&tahun=${TAHUN}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should filter by tahun', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?tahun=${TAHUN}&skpdId=00000000-0000-7000-8000-000000000001`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should filter by jadwalId', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?jadwalId=${testJadwalId}&skpdId=00000000-0000-7000-8000-000000000001`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should filter by rkaGiatId', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan?rkaGiatId=${testRkaGiatId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});
	it('should filter by rkaSkpdId', async () => {
		const testRkaSkpdId = '00000000-0000-7000-8000-000000000001';
		const res = await app.request(`/perencanaan/rka/sub-kegiatan?rkaSkpdId=${testRkaSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should return only items from active schedules when no specific ID is provided', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan?tahun=${TAHUN}&skpdId=00000000-0000-7000-8000-000000000001`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});
});

describe('GET /perencanaan/rka/sub-kegiatan/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count rka sub kegiatan by tahun (active jadwal)', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/count?tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should count with jadwalId', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/count?jadwalId=${testJadwalId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.count).toBeGreaterThan(0);
	});

	it('should count with rkaGiatId', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/count?rkaGiatId=${testRkaGiatId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.count).toBeGreaterThan(0);
	});

	it('should count with rkaSkpdId', async () => {
		const testRkaSkpdId = '00000000-0000-7000-8000-000000000001';
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/count?rkaSkpdId=${testRkaSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.count).toBeGreaterThan(0);
	});
});

describe('GET /perencanaan/rka/sub-kegiatan/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'GET'
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return rka sub giat detail', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(testRkaSubGiatId);
		expect(data).toHaveProperty('rkaGiat');
		expect(data.rkaJadwal).toHaveProperty('isSipd');
	});

	it('should return rka sub giat detail without relations when withRelations=false', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}?withRelations=false`,
			{ method: 'GET', headers: authHeader }
		);

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(testRkaSubGiatId);
		expect(data.rkaGiat).toBeUndefined();
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/rka/sub-kegiatan/:id', () => {
	let testRkaSubGiatKunciBlId = '';
	let testRkaSubGiatOpenedJadwalLocked = '';
	beforeAll(async () => {
		const [subGiatRecordLocked] = await db
			.insert(rkaSubGiat)
			.values(
				getDbInsertData(testRkaGiatId, testJadwalId, adminUserId, {
					kodeSubGiat: 'X.XX.XX.X.XX.XXXX.REC',
					kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X.REC',
					namaSubGiat: 'Sub Giat Record Locked',
					kunciBl: 1
				})
			)
			.returning();
		testRkaSubGiatKunciBlId = subGiatRecordLocked.id;
		const [subGiatOpenedRecord] = await db
			.insert(rkaSubGiat)
			.values(
				getDbInsertData(testRkaGiatId, testLockedJadwalId, adminUserId, {
					kodeSubGiat: 'X.XX.XX.X.XX.XXXX.REC',
					kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X.REC',
					namaSubGiat: 'Sub Giat Opened Record',
					kunciBl: 0
				})
			)
			.returning();
		testRkaSubGiatOpenedJadwalLocked = subGiatOpenedRecord.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'PATCH',
			body: JSON.stringify({ namaSubGiat: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ namaSubGiat: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request(
			'/perencanaan/rka/sub-kegiatan/01900000-0000-7000-8000-000000000000',
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ namaSubGiat: 'Updated' }) }
		);
		expect(res.status).toBe(404);
	});

	it('should successfully update rka sub giat', async () => {
		const payload = { namaSubGiat: 'Updated Sub Giat' };

		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		const data = (await res.json()) as any;
		expect(res.status).toBe(200);
		expect(data.namaSubGiat).toBe(payload.namaSubGiat);
	});

	it('should successfully update rka sub giat with details (dana, label, lokasi, output, tag)', async () => {
		const payload = {
			namaSubGiat: 'Updated Sub Giat With Details',
			dana: [
				{
					sumberDanaId: testSumberDanaId,
					pagu: 2000000,
					kode: '5.1.1.1',
					nama: 'Sumber Dana Test Updated'
				}
			],
			label: [
				{
					namaLabelPusat: 'Label Pusat Test Updated',
					namaLabelProv: 'Label Prov Test Updated',
					namaLabelKabKota: 'Label Kab Kota Test Updated'
				}
			],
			lokasi: [
				{
					namaKabKota: 'Kabupaten Test Updated',
					namaCamat: 'Kecamatan Test Updated',
					namaLurah: 'Kelurahan Test Updated',
					kabKotaId: '01900000-0000-7000-8000-000000000004',
					camatId: '01900000-0000-7000-8000-000000000005',
					lurahId: '01900000-0000-7000-8000-000000000006'
				}
			],
			output: [
				{
					tolakUkur: 'Tolak Ukur Test Updated',
					target: '20',
					satuan: 'Dokumen',
					targetTeks: '20 Dokumen'
				}
			],
			tag: [{ tag: 'Tag Test Updated' }]
		};

		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		const updated = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'GET',
			headers: authHeader
		});
		const data = (await updated.json()) as any;
		expect(res.status).toBe(200);
		expect(data.namaSubGiat).toBe(payload.namaSubGiat);
		expect(data.rkaSubGiatDana).toHaveLength(1);
		expect(Number(data.rkaSubGiatDana[0].pagu)).toBe(2000000);
		expect(data.rkaSubGiatLabel).toHaveLength(1);
		expect(data.rkaSubGiatLabel[0].namaLabelPusat).toBe('Label Pusat Test Updated');
		expect(data.rkaSubGiatLokasi).toHaveLength(1);
		expect(data.rkaSubGiatLokasi[0].namaKabKota).toBe('Kabupaten Test Updated');
		expect(data.rkaSubGiatLokasi[0].kabKotaId).toBe('01900000-0000-7000-8000-000000000004');
		expect(data.rkaSubGiatLokasi[0].camatId).toBe('01900000-0000-7000-8000-000000000005');
		expect(data.rkaSubGiatLokasi[0].lurahId).toBe('01900000-0000-7000-8000-000000000006');
		expect(data.rkaSubGiatOutput).toHaveLength(1);
		expect(data.rkaSubGiatOutput[0].tolakUkur).toBe('Tolak Ukur Test Updated');
		expect(data.rkaSubGiatTag).toHaveLength(1);
		expect(data.rkaSubGiatTag[0].tag).toBe('Tag Test Updated');
	});

	it('should successfully clear child arrays if empty array is provided', async () => {
		const payload = { dana: [], label: [], lokasi: [], output: [], tag: [] };

		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		const updated = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'GET',
			headers: authHeader
		});
		const data: any = await updated.json();
		expect(res.status).toBe(200);
		expect(data.rkaSubGiatDana).toHaveLength(0);
		expect(data.rkaSubGiatLabel).toHaveLength(0);
		expect(data.rkaSubGiatLokasi).toHaveLength(0);
		expect(data.rkaSubGiatOutput).toHaveLength(0);
		expect(data.rkaSubGiatTag).toHaveLength(0);
	});

	it('should return 422 when updating sub kegiatan on locked jadwal', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatJadwalLockedId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSubGiat: 'Should Fail' })
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should return 422 when updating sub kegiatan on expired jadwal', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatExpiredId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSubGiat: 'Should Fail Expired' })
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		);
	});

	it('should fail updating budget field on locked record (kunciBl: 1)', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatKunciBlId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSubGiat: 'Budget Update Attempt' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');
	});

	it('should fail updating kunciBl field on locked record (kunciBl: 1)', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatKunciBlId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ kunciBl: 1 })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');
	});

	it('should successfully unlock locked sub kegiatan on record (set kunciBl: 0)', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatKunciBlId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ kunciBl: 0 })
		});
		const data = (await res.json()) as any;
		expect(res.status).toBe(200);
		expect(data.kunciBl).toBe(0);
	});

	it('should fail unlock locked sub kegiatan on jadwal locked (set kunciBl: 0)', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatOpenedJadwalLocked}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ kunciBl: 0 }) }
		);
		const data = (await res.json()) as any;
		expect(res.status).toBe(422);
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should successfully locked sub kegiatan on jadwal locked (set kunciBl: 1)', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatOpenedJadwalLocked}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ kunciBl: 1 }) }
		);
		const data = (await res.json()) as any;
		expect(res.status).toBe(200);
		expect(data.kunciBl).toBe(1);
	});

	it('should fail when combining lock fields and data fields in update', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ kunciBl: 1, namaSubGiat: 'Combine Lock and Data Attempt' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('formErrors');
		expect(data.formErrors).toContain('Pembaruan kunci tidak boleh digabung dengan bidang data lain');
	});

	it('should fail when updating more than one lock field at the same time', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ kunciBl: 1, kunciBlRinci: 1 })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('formErrors');
		expect(data.formErrors).toContain('Hanya boleh mengubah salah satu field kunci');
	});
});

describe('DELETE /perencanaan/rka/sub-kegiatan/:id', () => {
	let lockedSubGiatDeleteId = '';
	let expiredSubGiatDeleteId = '';
	let lockedRecordSubGiatDeleteId = '';

	beforeAll(async () => {
		const [lockedSubGiat] = await db
			.insert(rkaSubGiat)
			.values(
				getDbInsertData(testLockedRkaGiatId, testLockedJadwalId, adminUserId, {
					kodeSubGiat: '5.1.01.01.999',
					kodeSbl: '5.1.01.01.999',
					namaSubGiat: 'Locked Sub Giat for Delete'
				})
			)
			.returning();
		lockedSubGiatDeleteId = lockedSubGiat.id;

		// Locked record (kunciBl: 1)
		const [lockedRecord] = await db
			.insert(rkaSubGiat)
			.values(
				getDbInsertData(testRkaGiatId, testJadwalId, adminUserId, {
					kodeSubGiat: '5.1.01.01.777',
					kodeSbl: '5.1.01.01.777',
					namaSubGiat: 'Locked Sub Giat Record for Delete',
					kunciBl: 1
				})
			)
			.returning();
		lockedRecordSubGiatDeleteId = lockedRecord.id;

		// Expired jadwal sub giat
		const [expiredJadwal] = await db
			.insert(rkaJadwal)
			.values({
				tahun: TAHUN - 1,
				isPerubahan: 0,
				isSipd: 0,
				geserKhusus: 0,
				namaSubTahap: 'Penyusunan RKA Sub Giat (Expired)',
				tahapId: testTahapanId,
				waktuMulai: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
				waktuSelesai: new Date(Date.now() - 24 * 60 * 60 * 1000),
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const [expiredGiat] = await db
			.insert(rkaGiat)
			.values({
				sipdBlId: 103,
				giatId: '00000000-0000-7000-8000-000000000003',
				kodeBl: '5.1.01.03',
				sasaran: 'Sasaran Test Expired',
				jadwalId: expiredJadwal.id,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const [expiredSubGiat] = await db
			.insert(rkaSubGiat)
			.values(
				getDbInsertData(expiredGiat.id, expiredJadwal.id, adminUserId, {
					kodeSubGiat: '5.1.01.01.888',
					kodeSbl: '5.1.01.01.888',
					namaSubGiat: 'Expired Sub Giat for Delete'
				})
			)
			.returning();
		expiredSubGiatDeleteId = expiredSubGiat.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'DELETE'
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete rka sub giat', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted rka sub giat', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${testRkaSubGiatId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should return 422 when deleting sub kegiatan on locked jadwal', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${lockedSubGiatDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should return 422 when deleting sub kegiatan on expired jadwal', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${expiredSubGiatDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
	});

	it('should fail deleting locked record (kunciBl: 1)', async () => {
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/${lockedRecordSubGiatDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');
	});
});
