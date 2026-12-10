import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaGiat } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import {
	rkaSubGiat,
	rkaSubGiatDana
} from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { rkaSubGiatRinci } from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';
import { rkaSubGiatRinciKel } from '@modules/perencanaan/rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.schema';
import { rkaSubGiatRinciKet } from '@modules/perencanaan/rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.schema';
import { sumberDana } from '@modules/perencanaan/sumber-dana/sumber-dana.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';
import { TAHUN_RKA_SUB_GIAT_KELOMPOK } from '../../helpers/tahun';

const TAHUN = TAHUN_RKA_SUB_GIAT_KELOMPOK;

const generateUUIDv7 = () => {
	const hex = (len: number) =>
		Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join('');
	return `019${hex(5)}-${hex(4)}-7${hex(3)}-8${hex(3)}-${hex(12)}`;
};

// Globals
let authHeader: Record<string, string>;
let adminUserId = '';
let testTahapanId = '';
let testJadwalId = '';
let testRkaGiatId = '';
let testRkaSubGiatId = '';
let testLockedRinciRkaSubGiatId = '';
let testLockedJadwalRkaSubGiatId = '';
let testExpiredRkaSubGiatId = '';
let testJadwalIdForLocked = '';
let testJadwalIdForExpired = '';

const testSubGiatId = generateUUIDv7();
const testLockedSubGiatIdVal = generateUUIDv7();
const testLockedJadwalSubGiatIdVal = generateUUIDv7();
const testExpiredSubGiatIdVal = generateUUIDv7();
const testDaerahId = generateUUIDv7();
const testBidurId = generateUUIDv7();
const testSkpdId = generateUUIDv7();
const testRkaSkpdId = generateUUIDv7();
const testSubSkpdId = generateUUIDv7();
const testProgramId = generateUUIDv7();
const testGiatId = generateUUIDv7();

const getSubGiatDbInsertData = (
	rkaGiatId: string,
	jadwalId: string,
	createdBy: string,
	subGiatIdVal: string,
	extra: Partial<typeof rkaSubGiat.$inferInsert> = {}
) => {
	const generatedId = extra.id || generateUUIDv7();
	return {
		id: generatedId,
		rkaSubGiatAktifId: extra.rkaSubGiatAktifId || generatedId,
		daerahId: testDaerahId,
		bidurId: testBidurId,
		skpdId: testSkpdId,
		rkaSkpdId: testRkaSkpdId,
		subSkpdId: testSubSkpdId,
		programId: testProgramId,
		giatId: testGiatId,
		subGiatId: subGiatIdVal,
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
	};
};

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	adminUserId = adminUser.id;

	// 1. Seed Tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Tahap Rinci Test Tahapan Kel',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testTahapanId = tahap.id;

	// 2. Seed Jadwal Active
	const [jadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan Rka Rinci Kel',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000), // Future date
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	testJadwalId = jadwal.id;

	// 3. Seed Jadwal Locked
	const [jadwalLocked] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan Rka Rinci Kel (Locked)',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000), // Future date
			status: STATUS.LOCKED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalIdForLocked = jadwalLocked.id;

	// 3.5. Seed Jadwal Expired
	const [jadwalExpired] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN + 1,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan Rka Rinci Kel (Expired)',
			tahapId: testTahapanId,
			waktuMulai: new Date(Date.now() - 48 * 60 * 60 * 1000),
			waktuSelesai: new Date(Date.now() - 24 * 60 * 60 * 1000), // Past date
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalIdForExpired = jadwalExpired.id;

	// 4. Seed Rka Giat
	const [giat] = await db
		.insert(rkaGiat)
		.values({
			sipdBlId: 3011,
			giatId: generateUUIDv7(),
			kodeBl: '5.2.01.01.1',
			sasaran: 'Sasaran Rinci Test Kel',
			jadwalId: testJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRkaGiatId = giat.id;

	// Seed SKPD
	await db
		.insert(skpd)
		.values({
			id: testSkpdId,
			kode: 'X.XX',
			nama: 'SKPD Test',
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.onConflictDoNothing();

	// Seed RKA SKPD
	await db
		.insert(rkaSkpd)
		.values({
			id: testRkaSkpdId,
			tahun: TAHUN,
			daerahId: testDaerahId,
			skpdId: testSkpdId,
			unitId: testSkpdId,
			batasanPagu: 10000000,
			paguMurni: 10000000,
			pagu: 10000000,
			jadwalId: testJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.onConflictDoNothing();

	// 5. Seed Rka Sub Giat (Active)
	const [subGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, testSubGiatId, {
				kodeSubGiat: '5.2.01.01.001.E.L',
				kodeSbl: '5.2.01.01.001.E.L',
				namaSubGiat: 'Sub Giat Rinci Kel Active'
			})
		)
		.returning();
	testRkaSubGiatId = subGiat.id;

	// 6. Seed Rka Sub Giat (Locked by kunciBlRinci)
	const [lockedRinciSubGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, testLockedSubGiatIdVal, {
				kodeSubGiat: '5.2.01.01.002.E.L',
				kodeSbl: '5.2.01.01.002.E.L',
				namaSubGiat: 'Sub Giat Rinci Kel Locked',
				kunciBlRinci: 1
			})
		)
		.returning();

	testLockedRinciRkaSubGiatId = lockedRinciSubGiat.id;
	// 7. Seed Rka Sub Giat (Locked by kunciBlRinci)
	await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, testLockedSubGiatIdVal, {
				kodeSubGiat: '5.2.01.01.002.E.L',
				kodeSbl: '5.2.01.01.002.E.L',
				namaSubGiat: 'Sub Giat Rinci Kel Locked',
				kunciBl: 1
			})
		);

	// 7.5. Seed Rka Sub Giat (Locked by locked jadwal)
	const [lockedJadwalSubGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(
				testRkaGiatId,
				testJadwalIdForLocked,
				adminUserId,
				testLockedJadwalSubGiatIdVal,
				{
					kodeSubGiat: '5.2.01.01.003.E.L',
					kodeSbl: '5.2.01.01.003.E.L',
					namaSubGiat: 'Sub Giat Rinci Kel Locked Jadwal',
					kunciBlRinci: 0
				}
			)
		)
		.returning();
	testLockedJadwalRkaSubGiatId = lockedJadwalSubGiat.id;

	// 8. Seed Rka Sub Giat (Expired)
	const [expiredSubGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(
				testRkaGiatId,
				testJadwalIdForExpired,
				adminUserId,
				testExpiredSubGiatIdVal,
				{
					kodeSubGiat: '5.2.01.01.004.E.L',
					kodeSbl: '5.2.01.01.004.E.L',
					namaSubGiat: 'Sub Giat Rinci Kel Expired',
					kunciBlRinci: 0
				}
			)
		)
		.returning();

	testExpiredRkaSubGiatId = expiredSubGiat.id;
});

describe('POST /perencanaan/rka/sub-kegiatan/kelompok', () => {
	it('should successfully create kategori', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kategori Test Baru', isPaket: 1, rkaSubGiatId: testRkaSubGiatId })
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.nama).toBe('Kategori Test Baru');
	});

	it('should fail creating on expired jadwal', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kategori Fail Expired',
				isPaket: 1,
				rkaSubGiatId: testExpiredRkaSubGiatId
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
	});

	it('should fail creating on locked jadwal', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kategori Fail Locked Jadwal',
				isPaket: 1,
				rkaSubGiatId: testLockedJadwalRkaSubGiatId
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should fail creating on locked RINCIAN RKA Sub Giat', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kategori Fail Locked',
				isPaket: 1,
				rkaSubGiatId: testLockedRinciRkaSubGiatId
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('RKA_SUB_KEGIATAN_RINCI_LOCKED');
	});
});

describe('GET /perencanaan/rka/sub-kegiatan/kelompok', () => {
	it('should verify testRkaSubGiatId exists in DB', async () => {
		const found = await db.query.rkaSubGiat.findFirst({ where: eq(rkaSubGiat.id, testRkaSubGiatId) });
		expect(found).toBeDefined();
		expect(found?.id).toBe(testRkaSubGiatId);
	});

	it('should list kategori by rkaSubGiatAktifId (without pagination)', async () => {
		const resCreated = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kategori List Test', isPaket: 1, rkaSubGiatId: testRkaSubGiatId })
		});
		expect(resCreated.status).toBe(201);

		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok?rkaSubGiatAktifId=${testRkaSubGiatId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.meta).toBeUndefined();
	});

	it('should list kategori with pagination when limit is a number', async () => {
		const resCreated = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kategori Test Detail',
				isPaket: 1,
				rkaSubGiatId: testRkaSubGiatId
			})
		});
		expect(resCreated.status).toBe(201);

		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok?rkaSubGiatAktifId=${testRkaSubGiatId}&limit=1&page=1&search=Detail`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBe(1);
		expect(data.items[0].nama).toBe('Kategori Test Detail');
		expect(data).toHaveProperty('meta');
		expect(data.meta.limit).toBe(1);
		expect(data.meta.currentPage).toBe(1);
		expect(data.meta.total).toBe(1);
	});

	it('should list kategori without pagination when limit is a string (e.g. all)', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok?rkaSubGiatAktifId=${testRkaSubGiatId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.meta).toBeUndefined();
	});

	it('should search and sort kategori records', async () => {
		const tempSubGiatIdVal = generateUUIDv7();
		const {
			id: _,
			rkaSubGiatAktifId: __,
			createdBy: ___,
			updatedBy: ____,
			...payload
		} = getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, tempSubGiatIdVal, {
			kodeSubGiat: '5.2.01.01.995.E.L',
			kodeSbl: '5.2.01.01.995.E.L',
			namaSubGiat: 'Temp Sub Giat Kat Search'
		});
		const resSubGiat = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		expect(resSubGiat.status).toBe(201);
		const tempSubGiat = (await resSubGiat.json()) as any;

		const resApple = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kategori Apple', isPaket: 1, rkaSubGiatId: tempSubGiat.id })
		});
		expect(resApple.status).toBe(201);

		const resBanana = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kategori Banana', isPaket: 1, rkaSubGiatId: tempSubGiat.id })
		});
		expect(resBanana.status).toBe(201);

		// Search for "Apple"
		const resSearch = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok?rkaSubGiatAktifId=${tempSubGiat.rkaSubGiatAktifId}&search=Apple`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resSearch.status).toBe(200);
		const dataSearch = (await resSearch.json()) as any;
		expect(dataSearch.items.length).toBe(1);
		expect(dataSearch.items[0].nama).toBe('Kategori Apple');

		// Sort by nama ascending
		const resSortAsc = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok?rkaSubGiatAktifId=${tempSubGiat.rkaSubGiatAktifId}&sort=nama`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resSortAsc.status).toBe(200);
		const dataSortAsc = (await resSortAsc.json()) as any;
		expect(dataSortAsc.items.length).toBe(2);
		expect(dataSortAsc.items[0].nama).toBe('Kategori Apple');
		expect(dataSortAsc.items[1].nama).toBe('Kategori Banana');

		// Sort by nama descending
		const resSortDesc = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok?rkaSubGiatAktifId=${tempSubGiat.rkaSubGiatAktifId}&sort=-nama`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resSortDesc.status).toBe(200);
		const dataSortDesc = (await resSortDesc.json()) as any;
		expect(dataSortDesc.items.length).toBe(2);
		expect(dataSortDesc.items[0].nama).toBe('Kategori Banana');
		expect(dataSortDesc.items[1].nama).toBe('Kategori Apple');
	});
});

describe('GET /perencanaan/rka/sub-kegiatan/kelompok/:id', () => {
	it('should return kategori detail by id', async () => {
		const resCreated = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kategori Test Detail 2',
				isPaket: 1,
				rkaSubGiatId: testRkaSubGiatId
			})
		});
		expect(resCreated.status).toBe(201);
		const created = (await resCreated.json()) as any;

		const res = await app.request(`/perencanaan/rka/sub-kegiatan/kelompok/${created.id}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(created.id);
		expect(data.nama).toBe('Kategori Test Detail 2');
	});
});

describe('PATCH /perencanaan/rka/sub-kegiatan/kelompok/:id', () => {
	it('should successfully update kategori', async () => {
		const resCreated = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kategori Test Baru 2',
				isPaket: 1,
				rkaSubGiatId: testRkaSubGiatId
			})
		});
		const createdKat = (await resCreated.json()) as any;
		const res = await app.request(`/perencanaan/rka/sub-kegiatan/kelompok/${createdKat.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kategori Test Terupdate' })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe('Kategori Test Terupdate');
	});
});

describe('PATCH & DELETE /perencanaan/rka/sub-kegiatan/kelompok/:id (Lock/Expired Enforcement)', () => {
	let testLockedRinciKelId = '';
	let testLockedJadwalKelId = '';
	let testExpiredKelId = '';
	let testNormalKelId = '';

	beforeAll(async () => {
		const [lockedKel] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kelompok Locked',
				isPaket: 1,
				rkaSubGiatAktifId: testLockedRinciRkaSubGiatId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedRinciKelId = lockedKel.id;

		const [lockedJadwalKel] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kelompok Locked Jadwal',
				isPaket: 1,
				rkaSubGiatAktifId: testLockedJadwalRkaSubGiatId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedJadwalKelId = lockedJadwalKel.id;

		const [expiredKel] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kelompok Expired',
				isPaket: 1,
				rkaSubGiatAktifId: testExpiredRkaSubGiatId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testExpiredKelId = expiredKel.id;

		const [normalKel] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kelompok Normal Deletion',
				isPaket: 1,
				rkaSubGiatAktifId: testRkaSubGiatId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testNormalKelId = normalKel.id;
	});

	it('should fail updating and deleting kelompok on locked/expired schedules', async () => {
		// 1. Try updating locked rinci (should fail with RKA_SUB_KEGIATAN_RINCI_LOCKED)
		const resUpdateLockedRinci = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok/${testLockedRinciKelId}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ nama: 'Updated locked' }) }
		);
		expect(resUpdateLockedRinci.status).toBe(422);
		expect(((await resUpdateLockedRinci.json()) as any).errorCode).toBe(
			'RKA_SUB_KEGIATAN_RINCI_LOCKED'
		);

		// 2. Try deleting locked rinci (should fail with RKA_SUB_KEGIATAN_RINCI_LOCKED)
		const resDeleteLockedRinci = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok/${testLockedRinciKelId}`,
			{ method: 'DELETE', headers: authHeader }
		);
		expect(resDeleteLockedRinci.status).toBe(422);
		expect(((await resDeleteLockedRinci.json()) as any).errorCode).toBe(
			'RKA_SUB_KEGIATAN_RINCI_LOCKED'
		);

		// 3. Try updating locked jadwal (should fail with JADWAL_LOCKED)
		const resUpdateLockedJadwal = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok/${testLockedJadwalKelId}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ nama: 'Updated locked jadwal' }) }
		);
		expect(resUpdateLockedJadwal.status).toBe(422);
		expect(((await resUpdateLockedJadwal.json()) as any).errorCode).toBe('JADWAL_LOCKED');

		// 4. Try updating expired (should fail with JADWAL_EXPIRED)
		const resUpdateExpired = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok/${testExpiredKelId}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ nama: 'Updated expired' }) }
		);
		expect(resUpdateExpired.status).toBe(422);
		expect(((await resUpdateExpired.json()) as any).errorCode).toBe('JADWAL_EXPIRED');

		// 5. Try deleting expired (should fail with JADWAL_EXPIRED)
		const resDeleteExpired = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok/${testExpiredKelId}`,
			{ method: 'DELETE', headers: authHeader }
		);
		expect(resDeleteExpired.status).toBe(422);
		expect(((await resDeleteExpired.json()) as any).errorCode).toBe('JADWAL_EXPIRED');

		// 6. Successfully delete normal kelompok
		const resDeleteNormal = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok/${testNormalKelId}`,
			{ method: 'DELETE', headers: authHeader }
		);
		expect(resDeleteNormal.status).toBe(200);
		expect((await resDeleteNormal.json()) as any).toEqual({ deleted: true });
	});

	it('should enforce kunciBl=1, JADWAL_NOT_ACTIVE, and DATA_IN_USE on delete', async () => {
		const [kunciBlSubGiat] = await db
			.insert(rkaSubGiat)
			.values(
				getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, generateUUIDv7(), {
					kodeSubGiat: '5.2.01.01.991.KBL',
					kodeSbl: '5.2.01.01.991.KBL',
					namaSubGiat: 'Sub Giat Kunci BL Kelompok',
					kunciBl: 1
				})
			)
			.returning();

		const resKunciBl = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kelompok Kunci BL', isPaket: 0, rkaSubGiatId: kunciBlSubGiat.id })
		});
		expect(resKunciBl.status).toBe(422);
		expect(((await resKunciBl.json()) as any).errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');

		const [kunciBlKel] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kelompok Kunci BL Patch/Delete',
				isPaket: 0,
				rkaSubGiatAktifId: kunciBlSubGiat.rkaSubGiatAktifId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const resPatchKunciBl = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok/${kunciBlKel.id}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ nama: 'Updated Kunci BL' }) }
		);
		expect(resPatchKunciBl.status).toBe(422);
		expect(((await resPatchKunciBl.json()) as any).errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');

		const resDelKunciBl = await app.request(
			`/perencanaan/rka/sub-kegiatan/kelompok/${kunciBlKel.id}`,
			{ method: 'DELETE', headers: authHeader }
		);
		expect(resDelKunciBl.status).toBe(422);
		expect(((await resDelKunciBl.json()) as any).errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');

		const [draftJadwal] = await db
			.insert(rkaJadwal)
			.values({
				tahun: TAHUN + 1,
				isPerubahan: 0,
				isSipd: 0,
				geserKhusus: 0,
				namaSubTahap: 'Jadwal Draft Kelompok',
				tahapId: testTahapanId,
				waktuMulai: new Date(),
				waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [draftSubGiat] = await db
			.insert(rkaSubGiat)
			.values(
				getSubGiatDbInsertData(testRkaGiatId, draftJadwal.id, adminUserId, generateUUIDv7(), {
					kodeSubGiat: '5.2.01.01.992.DRF',
					kodeSbl: '5.2.01.01.992.DRF',
					namaSubGiat: 'Sub Giat Draft Kelompok'
				})
			)
			.returning();

		const resDraft = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kelompok Draft Jadwal',
				isPaket: 0,
				rkaSubGiatId: draftSubGiat.id
			})
		});
		expect(resDraft.status).toBe(422);
		expect(((await resDraft.json()) as any).errorCode).toBe('JADWAL_NOT_ACTIVE');

		const [draftKel] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kelompok Draft Patch/Delete',
				isPaket: 0,
				rkaSubGiatAktifId: draftSubGiat.rkaSubGiatAktifId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const resPatchDraft = await app.request(`/perencanaan/rka/sub-kegiatan/kelompok/${draftKel.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Updated Draft' })
		});
		expect(resPatchDraft.status).toBe(422);
		expect(((await resPatchDraft.json()) as any).errorCode).toBe('JADWAL_NOT_ACTIVE');

		const resDelDraft = await app.request(`/perencanaan/rka/sub-kegiatan/kelompok/${draftKel.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resDelDraft.status).toBe(422);
		expect(((await resDelDraft.json()) as any).errorCode).toBe('JADWAL_NOT_ACTIVE');

		// Seed a rincian item referencing a kelompok and verify DELETE returns 422 DATA_IN_USE
		const [inUseKel] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kelompok In Use',
				isPaket: 0,
				rkaSubGiatAktifId: testRkaSubGiatId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [inUseKet] = await db
			.insert(rkaSubGiatRinciKet)
			.values({
				nama: 'Ket For Kel In Use',
				rkaSubGiatAktifId: testRkaSubGiatId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [sd] = await db
			.insert(sumberDana)
			.values({
				kodeDana: '9.9.1',
				namaDana: 'Dana In Use Test Kel',
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [danaRow] = await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: testRkaSubGiatId,
				sumberDanaId: sd.id,
				nama: 'Dana In Use Kel',
				kode: '9.9.1',
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [akunRow] = await db
			.insert(akun)
			.values({
				kodeAkun: '5.1.01.01.01.0001',
				namaAkun: 'Akun In Use Test Kel',
				level: 6,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		await db
			.insert(rkaSubGiatRinci)
			.values({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: inUseKet.id,
				kelompokId: inUseKel.id,
				akunId: akunRow.id,
				rkaSubGiatDanaId: danaRow.id,
				jenisBl: 'BTL-GAJI',
				kodeAkun: '5.1.01.01.01.0001',
				hargaSatuan: 1000,
				totalHarga: 1000,
				setSisaKontrak: 0,
				sshLocked: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			});

		const resInUse = await app.request(`/perencanaan/rka/sub-kegiatan/kelompok/${inUseKel.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resInUse.status).toBe(409);
		expect(((await resInUse.json()) as any).errorCode).toBe('DATA_IN_USE');
	});
});
