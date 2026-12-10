import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import {
	rkaGiat,
	rkaGiatCapaian,
	rkaGiatHasil,
	rkaGiatOutput
} from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';
import { TAHUN_RKA_KEGIATAN } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_RKA_KEGIATAN;
let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let testTahapanId = '';
let testJadwalId = '';
let testLockedJadwalId = '';
let testExpiredJadwalId = '';
let adminUserId = '';

let giatGetId = '';
let giatPatchId = '';
let giatDeleteId = '';
let giatLockedJadwalId = '';
let giatExpiredJadwalId = '';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_rkagiat',
		password: 'password123',
		email: 'testuser_forbidden_rkagiat@example.com',
		name: 'Test User Forbidden Rka Giat',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	adminUserId = adminUser.id;

	// Seed Tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Test Tahapan RKA Giat',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testTahapanId = tahap.id;

	// Seed Active Jadwal
	const [jadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan RKA Giat',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000), // Future date
			status: STATUS.ACTIVE,
			createdBy: tahap.createdBy,
			updatedBy: tahap.updatedBy
		})
		.returning();
	testJadwalId = jadwal.id;

	// Seed Locked Jadwal (different year to avoid unique constraint)
	const [lockedJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Locked Jadwal',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.LOCKED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedJadwalId = lockedJadwal.id;

	// Seed Expired Jadwal (different year)
	const [expiredJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN + 1,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Expired Jadwal',
			tahapId: testTahapanId,
			waktuMulai: new Date(Date.now() - 48 * 60 * 60 * 1000),
			waktuSelesai: new Date(Date.now() - 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testExpiredJadwalId = expiredJadwal.id;

	// Helper to seed RKA Giat
	const seedRkaGiat = async (
		sipdBlId: number,
		giatId: string,
		kodeBl: string,
		sasaran: string,
		jid: string
	) => {
		const [row] = await db
			.insert(rkaGiat)
			.values({
				sipdBlId,
				giatId,
				kodeBl,
				sasaran,
				jadwalId: jid,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		await db
			.insert(rkaGiatCapaian)
			.values({
				rkaGiatId: row.id,
				tolakUkur: 'Tolak ukur capaian test',
				target: '100',
				satuan: '%',
				targetTeks: '100%',
				createdBy: adminUserId,
				updatedBy: adminUserId
			});

		await db
			.insert(rkaGiatHasil)
			.values({
				rkaGiatId: row.id,
				tolakUkur: 'Tolak ukur hasil test',
				target: 95,
				satuan: 'poin',
				targetTeks: '95 poin',
				createdBy: adminUserId,
				updatedBy: adminUserId
			});

		await db
			.insert(rkaGiatOutput)
			.values({
				rkaGiatId: row.id,
				tolakUkur: 'Tolak ukur output test',
				target: '10',
				satuan: 'dokumen',
				targetTeks: '10 dokumen',
				createdBy: adminUserId,
				updatedBy: adminUserId
			});

		return row.id;
	};

	giatGetId = await seedRkaGiat(
		101,
		'00000000-0000-7000-8000-000000000001',
		'5.1.01.01',
		'Sasaran Test',
		testJadwalId
	);
	giatPatchId = await seedRkaGiat(
		102,
		'00000000-0000-7000-8000-000000000002',
		'5.1.01.02',
		'Sasaran Test PATCH',
		testJadwalId
	);
	giatDeleteId = await seedRkaGiat(
		103,
		'00000000-0000-7000-8000-000000000003',
		'5.1.01.03',
		'Sasaran Test DELETE',
		testJadwalId
	);
	giatLockedJadwalId = await seedRkaGiat(
		104,
		'00000000-0000-7000-8000-000000000004',
		'5.1.01.04',
		'Sasaran Locked Jadwal Test',
		testLockedJadwalId
	);
	giatExpiredJadwalId = await seedRkaGiat(
		105,
		'00000000-0000-7000-8000-000000000005',
		'5.1.01.05',
		'Sasaran Expired Jadwal Test',
		testExpiredJadwalId
	);
});

describe('POST /perencanaan/rka/kegiatan', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				sipdBlId: 101,
				giatId: '00000000-0000-0000-0000-000000000001',
				kodeBl: '5.1.01.01',
				sasaran: 'Sasaran Test',
				jadwalId: testJadwalId
			})
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({
				sipdBlId: 102,
				giatId: '00000000-0000-0000-0000-000000000002',
				kodeBl: '5.1.01.02',
				sasaran: 'Forbidden',
				jadwalId: testJadwalId
			})
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new rka giat with child arrays', async () => {
		const payload = {
			sipdBlId: 999,
			giatId: '00000000-0000-7000-8000-000000000999',
			kodeBl: '5.1.01.99',
			sasaran: 'Sasaran Test POST',
			jadwalId: testJadwalId,
			capaian: [
				{ tolakUkur: 'Tolak ukur capaian test', target: '100', satuan: '%', targetTeks: '100%' }
			],
			hasil: [
				{ tolakUkur: 'Tolak ukur hasil test', target: 95, satuan: 'poin', targetTeks: '95 poin' }
			],
			output: [
				{
					tolakUkur: 'Tolak ukur output test',
					target: '10',
					satuan: 'dokumen',
					targetTeks: '10 dokumen'
				}
			]
		};

		const res = await app.request('/perencanaan/rka/kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.kodeBl).toBe(payload.kodeBl);
	});
});

describe('POST /perencanaan/rka/kegiatan (Lock Enforcement)', () => {
	it('should fail creating when jadwal is locked', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				sipdBlId: 999,
				giatId: '00000000-0000-7000-8000-000000000999',
				kodeBl: '5.1.01.99',
				sasaran: 'Locked Test',
				jadwalId: testLockedJadwalId
			})
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should fail creating when jadwal is expired', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				sipdBlId: 888,
				giatId: '00000000-0000-7000-8000-000000000888',
				kodeBl: '5.1.01.88',
				sasaran: 'Expired Test',
				jadwalId: testExpiredJadwalId
			})
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
	});
});

describe('GET /perencanaan/rka/kegiatan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list rka giat', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with search parameter', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan?search=Sasaran Test', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan?sort=-kodeBl', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/rka/kegiatan/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count rka kegiatan', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan/count', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan/count', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/rka/kegiatan/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatGetId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatGetId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return rka giat detail with nested children', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatGetId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(giatGetId);
		expect(data).toHaveProperty('rkaGiatCapaian');
		expect(data).toHaveProperty('rkaGiatHasil');
		expect(data).toHaveProperty('rkaGiatOutput');
		expect(data.rkaGiatCapaian.length).toBeGreaterThan(0);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/rka/kegiatan/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/rka/kegiatan/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatPatchId}`, {
			method: 'PATCH',
			body: JSON.stringify({ sasaran: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatPatchId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ sasaran: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/perencanaan/rka/kegiatan/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ sasaran: 'Updated' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update rka giat and child arrays (capaian, hasil, output)', async () => {
		const payload = {
			sasaran: 'Updated Sasaran',
			capaian: [
				{ tolakUkur: 'Updated Tolak Ukur Capaian', target: '80', satuan: '%', targetTeks: '80%' }
			],
			hasil: [
				{ tolakUkur: 'Updated Tolak Ukur Hasil', target: 90, satuan: 'poin', targetTeks: '90 poin' }
			],
			output: [
				{
					tolakUkur: 'Updated Tolak Ukur Output',
					target: '5',
					satuan: 'dokumen',
					targetTeks: '5 dokumen'
				}
			]
		};

		const res = await app.request(`/perencanaan/rka/kegiatan/${giatPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
	});

	it('should retain existing child arrays if not provided in update payload', async () => {
		const payload = { sasaran: 'Updated Sasaran Again' };

		const res = await app.request(`/perencanaan/rka/kegiatan/${giatPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.sasaran).toBe(payload.sasaran);
	});

	it('should clear child arrays if empty array is provided', async () => {
		const payload = { sasaran: 'Updated Sasaran Empty Array', capaian: [] };

		const res = await app.request(`/perencanaan/rka/kegiatan/${giatPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		expect(res.status).toBe(200);
	});
});

describe('DELETE /perencanaan/rka/kegiatan/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatDeleteId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatDeleteId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete rka giat', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted rka giat', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/rka/kegiatan/:id (Lock Enforcement)', () => {
	it('should fail updating when jadwal is locked', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatLockedJadwalId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ sasaran: 'Should Fail' })
		});
		expect(res.status).toBe(422);
		const err: any = await res.json();
		expect(err.errorCode).toBe('JADWAL_LOCKED');
	});
});

describe('DELETE /perencanaan/rka/kegiatan/:id (Expired Enforcement)', () => {
	it('should fail deleting when jadwal is expired', async () => {
		const res = await app.request(`/perencanaan/rka/kegiatan/${giatExpiredJadwalId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const err: any = await res.json();
		expect(err.errorCode).toBe('JADWAL_EXPIRED');
	});
});
