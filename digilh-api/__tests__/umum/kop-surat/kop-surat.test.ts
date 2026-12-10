import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let kopSuratId = '';
let testActiveKopId = '';
let testDefaultKopId = '';
let testActiveDemoteKopId = '';
let testDefaultDemoteKopId = '';
let testSkpdId1 = '';
let testSkpdId2 = '';
let globalDefaultKopId = '';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_kop',
		password: 'password123',
		email: 'testuser_forbidden_kop@example.com',
		name: 'Test User Forbidden Kop',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	const adminUserId = adminUser.id;

	// Seed SKPD 1 (non-default initially)
	const [sk1] = await db
		.insert(skpd)
		.values({
			id: '019e4910-d449-78f8-bfca-335a5ea1d001',
			kode: 'SKPD1',
			nama: 'SKPD 1',
			isSkpd: 1,
			isDefault: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSkpdId1 = sk1.id;

	// Seed SKPD 2 (non-default initially)
	const [sk2] = await db
		.insert(skpd)
		.values({
			id: '019e4910-d449-78f8-bfca-335a5ea1d002',
			kode: 'SKPD2',
			nama: 'SKPD 2',
			isSkpd: 1,
			isDefault: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSkpdId2 = sk2.id;

	// Seed Global Default (skpdId is null)
	const [globalDefault] = await db
		.insert(kopSurat)
		.values({
			nama: 'Kop Surat Default Global',
			isDefault: 1,
			skpdId: null,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	globalDefaultKopId = globalDefault.id;

	// Seed SKPD Specific Default (skpdId is testSkpdId1)
	await db
		.insert(kopSurat)
		.values({
			nama: 'Kop Surat Default SKPD 1',
			isDefault: 1,
			skpdId: testSkpdId1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed Active Kop Surat
	const [activeKop] = await db
		.insert(kopSurat)
		.values({
			nama: 'Kop Surat Aktif Terkunci',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testActiveKopId = activeKop.id;

	// Seed Active Demote Kop Surat
	const [activeDemoteKop] = await db
		.insert(kopSurat)
		.values({
			nama: 'Kop Surat Aktif Demote',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testActiveDemoteKopId = activeDemoteKop.id;

	// Seed Default Kop Surat (which is also ACTIVE and default)
	const [defaultKop] = await db
		.insert(kopSurat)
		.values({
			nama: 'Kop Surat Default Terkunci',
			status: STATUS.ACTIVE,
			isDefault: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testDefaultKopId = defaultKop.id;

	// Seed Default Demote Kop Surat
	const [defaultDemoteKop] = await db
		.insert(kopSurat)
		.values({
			nama: 'Kop Surat Default Demote',
			status: STATUS.ACTIVE,
			isDefault: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testDefaultDemoteKopId = defaultDemoteKop.id;
});

describe('POST /umum/kop-surat', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/kop-surat', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Kop Surat 1' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/kop-surat', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Kop' })
		});
		expect(res.status).toBe(403);
	});

	it('should fail with missing required fields', async () => {
		const res = await app.request('/umum/kop-surat', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kop Surat Incomplete' }) // missing jenis, status, topBaris1
		});
		expect(res.status).toBe(400);
	});

	it('should successfully create a new kop surat', async () => {
		const res = await app.request('/umum/kop-surat', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kop Surat Dinas Lingkungan Hidup',
				jenis: 1,
				topBaris1: 'PEMERINTAH KOTA BANDUNG',
				topBaris1Style: { fontSize: 14, fontWeight: 'bold', textAlign: 'center' },
				skpdId: null,
				bottomPemisah: null,
				bottomLogo1: null,
				bottomLogo2: null
			})
		});

		const data = (await res.json()) as any;
		expect(res.status).toBe(201);
		expect(data).toHaveProperty('id');
		expect(data.nama).toBe('Kop Surat Dinas Lingkungan Hidup');
		expect(data.topBaris1).toBe('PEMERINTAH KOTA BANDUNG');
		expect(data.topBaris1Style).toBeObject();
		expect(data.topBaris1Style.fontSize).toBe(14);
		kopSuratId = data.id;
	});

	it('should unset existing default when setting a new default kop surat via PATCH /:id', async () => {
		// 1. Set current kopSuratId to default first via PATCH /:id
		const resSet1 = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});
		expect(resSet1.status).toBe(200);
		const dataSet1 = (await resSet1.json()) as any;
		expect(dataSet1.isDefault).toBe(1);

		// 2. Create a NEW kop surat
		const resCreate = await app.request('/umum/kop-surat', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kop Surat Default Baru',
				jenis: 1,
				topBaris1: 'DINAS KESEHATAN',
				topBaris1Style: { fontSize: 12, textAlign: 'center' }
			})
		});
		expect(resCreate.status).toBe(201);
		const newKop = (await resCreate.json()) as any;
		expect(newKop.isDefault).toBe(0); // Should default to 0

		// 3. Set the new kop surat as default
		const resSet2 = await app.request(`/umum/kop-surat/${newKop.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});
		expect(resSet2.status).toBe(200);
		const dataSet2 = (await resSet2.json()) as any;
		expect(dataSet2.isDefault).toBe(1);

		// 4. Verify the old kop surat is no longer default
		const resOld = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'GET',
			headers: authHeader
		});
		const oldData = (await resOld.json()) as any;
		expect(oldData.isDefault).toBe(0);
	});

	it('should fail to create a new kop surat when isDefault field is provided', async () => {
		const res = await app.request('/umum/kop-surat', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kop Surat Test isDefault Ignore',
				jenis: 1,
				isDefault: 1,
				topBaris1: 'TEST IGNORE',
				topBaris1Style: { fontSize: 12, textAlign: 'center' }
			})
		});
		expect(res.status).toBe(400);
	});
});

describe('GET /umum/kop-surat', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/kop-surat', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list kop surat with pagination', async () => {
		const res = await app.request('/umum/kop-surat?page=1&limit=10', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.meta).toHaveProperty('total');
		expect(data.items.length).toBeGreaterThanOrEqual(1);
	});

	it('should list with search parameter', async () => {
		const res = await app.request(
			`/umum/kop-surat?search=Dinas Lingkungan Hidup&status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/umum/kop-surat?sort=-nama', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with status filter', async () => {
		const res = await app.request(`/umum/kop-surat?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.status === STATUS.ACTIVE)).toBe(true);
	});
});

describe('GET /umum/kop-surat/default', () => {
	it('should successfully get default kop surat', async () => {
		// First set one to default
		await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});

		const res = await app.request('/umum/kop-surat/default', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(kopSuratId);
		expect(data.isDefault).toBe(1);
	});

	it('should handle default with skpdId set', async () => {
		// create a SKPD unit
		const skpdRes = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ kode: 'TEST-SKPD', nama: 'Test SKPD', singkatan: 'TSKPD', isSkpd: 0 })
		});
		const skpdData: any = await skpdRes.json();
		// create kop surat with skpdId

		const kopRes = await app.request('/umum/kop-surat', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kop Surat with SKPD',
				jenis: 1,
				topBaris1: 'HEADER',
				skpdId: skpdData.id,
				topBaris1Style: { fontSize: 12, textAlign: 'center' }
			})
		});
		const kopData: any = await kopRes.json();
		// set as default
		const setRes = await app.request(`/umum/kop-surat/${kopData.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1, skpdId: skpdData.id })
		});
		expect(setRes.status).toBe(200);
		// get default
		const getRes = await app.request(`/umum/kop-surat/default?skpdId=${skpdData.id}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(getRes.status).toBe(200);
		const defData: any = await getRes.json();
		expect(defData.id).toBe(kopData.id);
		expect(defData.skpdId).toBe(skpdData.id);
	});

	it('should return global default when skpdId is not provided', async () => {
		// Reset global default to our seeded one first
		await app.request(`/umum/kop-surat/${globalDefaultKopId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});

		const res = await app.request('/umum/kop-surat/default', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe('Kop Surat Default Global');
		expect(data.skpdId).toBeNull();
	});

	it("should return the default SKPD's default kopSurat when skpdId is not provided but a default SKPD exists", async () => {
		// Set testSkpdId1 as default SKPD via API
		const makeDefaultRes = await app.request(`/umum/skpd/${testSkpdId1}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});
		expect(makeDefaultRes.status).toBe(200);

		const res = await app.request('/umum/kop-surat/default', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe('Kop Surat Default SKPD 1');
		expect(data.skpdId).toBe(testSkpdId1);

		// Reset default SKPD back to testSkpdId2 via API to avoid affecting other tests
		const resetDefaultRes = await app.request(`/umum/skpd/${testSkpdId2}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});
		expect(resetDefaultRes.status).toBe(200);
	});

	it('should return SKPD specific default when skpdId matches', async () => {
		const res = await app.request(`/umum/kop-surat/default?skpdId=${testSkpdId1}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe('Kop Surat Default SKPD 1');
		expect(data.skpdId).toBe(testSkpdId1);
	});

	it('should fallback to global default when skpdId has no specific default', async () => {
		const res = await app.request(`/umum/kop-surat/default?skpdId=${testSkpdId2}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe('Kop Surat Default Global');
		expect(data.skpdId).toBeNull();
	});

	it('should return 400 Bad Request when skpdId is not a valid UUID', async () => {
		const res = await app.request('/umum/kop-surat/default?skpdId=invalid-uuid', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('INVALID_QUERY_PARAM');
		expect(data.message).toBeDefined();
	});
});

describe('GET /umum/kop-surat/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/kop-surat/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count kop surat', async () => {
		const res = await app.request('/umum/kop-surat/count', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/umum/kop-surat/count', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/kop-surat/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return kop surat detail', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(kopSuratId);
		expect(data.nama).toBe('Kop Surat Dinas Lingkungan Hidup');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/kop-surat/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/kop-surat/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Should Not Work' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Update' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/kop-surat/${fakeId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Should Not Work' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update kop surat', async () => {
		// Demote to DRAFT first to allow data updates
		await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});

		// 1. Update Data
		const resData = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kop Surat Updated' })
		});
		expect(resData.status).toBe(200);
		const dataUpdate = (await resData.json()) as any;
		expect(dataUpdate.nama).toBe('Kop Surat Updated');

		// 2. Update Status
		const resStatus = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.INACTIVE })
		});
		expect(resStatus.status).toBe(200);
		const statusUpdate = (await resStatus.json()) as any;
		expect(statusUpdate.status).toBe(STATUS.INACTIVE);
	});

	it('should fail when data type is invalid', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: '' })
		});
		expect(res.status).toBe(400);
	});

	it('should fail to update kop surat when isDefault field is provided', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kop Surat Test isDefault Ignore Update', isDefault: 1 })
		});
		expect(res.status).toBe(400);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, nama: 'Kop Surat Updated' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on active record', async () => {
		const res = await app.request(`/umum/kop-surat/${testActiveKopId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Updated Nama Aktif' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});

	it('should fail updating data field on default record', async () => {
		const res = await app.request(`/umum/kop-surat/${testDefaultKopId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Updated Nama Default' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});

	it('should succeed updating status field on active record (Demote to Draft)', async () => {
		const res = await app.request(`/umum/kop-surat/${testActiveDemoteKopId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});

	it('should succeed updating status field on default record (Demote to Draft)', async () => {
		const res = await app.request(`/umum/kop-surat/${testDefaultDemoteKopId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /umum/kop-surat/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete kop surat', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted kop surat', async () => {
		const res = await app.request(`/umum/kop-surat/${kopSuratId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting active record', async () => {
		const res = await app.request(`/umum/kop-surat/${testActiveKopId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});

	it('should fail deleting default record', async () => {
		const res = await app.request(`/umum/kop-surat/${testDefaultKopId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});
});
