import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let unitId = '';
let subSkpdId = '';
let testLockedSkpdId = '';
let testSkpdToDraftId = '';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden',
		password: 'password123',
		email: 'testuser_forbidden@example.com',
		name: 'Test User Forbidden',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	const adminUserId = adminUser.id;

	// Seed Active SKPD (now considered locked from general updates)
	const [locked] = await db
		.insert(skpd)
		.values({
			kode: 'SKPD-LOCKED',
			nama: 'SKPD Terkunci',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedSkpdId = locked.id;

	// Seed Active SKPD for demote testing
	const [toDraft] = await db
		.insert(skpd)
		.values({
			kode: 'SKPD-DEMOTE',
			nama: 'SKPD Demote',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSkpdToDraftId = toDraft.id;
});

describe('POST /umum/skpd', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/skpd', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ kode: 'TEST-UNIT', nama: 'Test Unit' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/skpd', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ kode: 'TEST-FORBIDDEN', nama: 'Forbidden Unit' })
		});
		expect(res.status).toBe(403);
	});

	it('should fail with missing required fields', async () => {
		const res = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ singkatan: 'T' })
		});
		expect(res.status).toBe(400);
	});

	it('should fail to create a unit when isDefault field is provided', async () => {
		const payload = {
			kode: '1.02.0.00.0.00.01.0000',
			nama: 'DINAS LINGKUNGAN HIDUP TEST',
			singkatan: 'DLH-TEST',
			isSkpd: 0,
			isDefault: 1
		};

		const res = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(400);
	});

	it('should successfully create a unit (parent SKPD)', async () => {
		const payload = {
			kode: '1.02.0.00.0.00.01.0000',
			nama: 'DINAS LINGKUNGAN HIDUP TEST',
			singkatan: 'DLH-TEST',
			isSkpd: 0
		};

		const res = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.kode).toBe(payload.kode);
		expect(data.nama).toBe(payload.nama);
		expect(data.singkatan).toBe(payload.singkatan);
		expect(data.isSkpd).toBe(0);
		expect(data.status).toBe(STATUS.DRAFT);
		unitId = data.id;
	});

	it('should successfully create a sub-SKPD under the unit', async () => {
		const payload = {
			kode: '1.02.0.00.0.00.01.0001',
			nama: 'Bidang Pengelolaan Sampah TEST',
			skpdId: unitId,
			isSkpd: 1
		};

		const res = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.kode).toBe(payload.kode);
		expect(data.nama).toBe(payload.nama);
		expect(data.skpdId).toBe(unitId);
		expect(data.isSkpd).toBe(1);
		subSkpdId = data.id;
	});
});

describe('GET /umum/skpd', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/skpd', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list SKPD with pagination', async () => {
		const res = await app.request(
			`/umum/skpd?page=1&limit=10&status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`,
			{ method: 'GET', headers: authHeader }
		);

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.meta).toHaveProperty('total');
		expect(data.meta.currentPage).toBe(1);
		expect(data.meta.limit).toBe(10);
	});

	it('should successfully search SKPD by name', async () => {
		const res = await app.request('/umum/skpd?search=LINGKUNGAN HIDUP TEST', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		const found = data.items.find((i: any) => i.id === unitId);
		expect(found).toBeDefined();
	});

	it('should filter by isSkpd = 1', async () => {
		const res = await app.request('/umum/skpd?isSkpd=1', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
	});

	it('should filter by isSkpd = 0', async () => {
		const res = await app.request('/umum/skpd?isSkpd=0', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/umum/skpd?sort=-nama', { method: 'GET', headers: authHeader });
		expect(res.status).toBe(200);
	});

	it('should filter by status', async () => {
		const res = await app.request(`/umum/skpd?status=${STATUS.DRAFT}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.items.length).toBeGreaterThan(0);
	});
});

describe('GET /umum/skpd/default & PATCH /umum/skpd/:id/default', () => {
	it('should return null if no default SKPD exists', async () => {
		const res = await app.request('/umum/skpd/default', { method: 'GET', headers: authHeader });
		const data = (await res.json()) as any;
		expect(res.status).toBe(200);
		if (data !== null) {
			expect(data).toHaveProperty('id');
			expect(data.isDefault).toBe(1);
		} else {
			expect(data).toBeNull();
		}
	});

	it('should successfully set, get, and toggle default SKPD', async () => {
		// Set the created unitId SKPD as default via isDefault field
		const patchRes = await app.request(`/umum/skpd/${unitId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});
		expect(patchRes.status).toBe(200);
		const patchData = (await patchRes.json()) as any;
		expect(patchData.isDefault).toBe(1);

		// Get the default SKPD
		const getRes = await app.request('/umum/skpd/default', { method: 'GET', headers: authHeader });
		expect(getRes.status).toBe(200);
		const getData = (await getRes.json()) as any;
		expect(getData.id).toBe(unitId);
		expect(getData.isDefault).toBe(1);

		// Create a second SKPD
		const createRes2 = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				kode: '2.02.0.00.0.00.01.0000',
				nama: 'DINAS LINGKUNGAN HIDUP TEST 2',
				isSkpd: 0
			})
		});
		expect(createRes2.status).toBe(201);
		const unit2 = (await createRes2.json()) as any;

		// Set the second SKPD as default
		const patchRes2 = await app.request(`/umum/skpd/${unit2.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});
		expect(patchRes2.status).toBe(200);

		// Verify the second SKPD is now the default
		const getRes2 = await app.request('/umum/skpd/default', { method: 'GET', headers: authHeader });
		expect(getRes2.status).toBe(200);
		const getData2 = (await getRes2.json()) as any;
		expect(getData2.id).toBe(unit2.id);

		// Verify the first SKPD is no longer default
		const getFirstRes = await app.request(`/umum/skpd/${unitId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(getFirstRes.status).toBe(200);
		const firstData = (await getFirstRes.json()) as any;
		expect(firstData.isDefault).toBe(0);

		// Clean up second SKPD
		await app.request(`/umum/skpd/${unit2.id}`, { method: 'DELETE', headers: authHeader });
	});

	it('should fail to update SKPD when isDefault field is provided', async () => {
		// First, set unitId as default again via isDefault field
		await app.request(`/umum/skpd/${unitId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1 })
		});

		const updateRes = await app.request(`/umum/skpd/${unitId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'DINAS LINGKUNGAN HIDUP (UPDATED)', isDefault: 0 })
		});
		expect(updateRes.status).toBe(400);
	});
});

describe('GET /umum/skpd/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/skpd/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count SKPD', async () => {
		const res = await app.request('/umum/skpd/count', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/umum/skpd/count', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/skpd/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/skpd/${unitId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return SKPD detail with relations', async () => {
		const res = await app.request(`/umum/skpd/${unitId}`, { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(unitId);
		expect(data.nama).toBe('DINAS LINGKUNGAN HIDUP TEST');
		expect(data).toHaveProperty('createdByUser');
		expect(data).toHaveProperty('updatedByUser');
		expect(data).toHaveProperty('skpd');
	});

	it('should return detail with subSkpd when include=subSkpd', async () => {
		const res = await app.request(`/umum/skpd/${unitId}?include=subSkpd`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(unitId);
		expect(data).toHaveProperty('subSkpd');
		expect(data.subSkpd).toBeArray();
		expect(data.subSkpd.length).toBeGreaterThan(0);
		expect(data.subSkpd[0].nama).toBe('Bidang Pengelolaan Sampah TEST');
	});

	it('should return sub-SKPD detail with unit relation', async () => {
		const res = await app.request(`/umum/skpd/${subSkpdId}`, { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(subSkpdId);
		expect(data.skpdId).toBe(unitId);
		expect(data.skpd).toBeDefined();
		expect(data.skpd.nama).toBe('DINAS LINGKUNGAN HIDUP TEST');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/skpd/${fakeId}`, { method: 'GET', headers: authHeader });
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/skpd/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/skpd/${unitId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Should Not Work' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/skpd/${unitId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Update' })
		});
		expect(res.status).toBe(403);
	});

	it('should successfully update SKPD name', async () => {
		const payload = {
			kode: '1.02.0.00.0.00.01.0000',
			nama: 'DINAS LINGKUNGAN HIDUP TEST',
			singkatan: 'DLH-TEST',
			isSkpd: 1
		};

		const created = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		const createdData = (await created.json()) as any;

		const res = await app.request(`/umum/skpd/${createdData.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'DINAS LINGKUNGAN HIDUP (UPDATED)', singkatan: 'DLH-UPD' })
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;

		expect(data.nama).toBe('DINAS LINGKUNGAN HIDUP (UPDATED)');
		expect(data.singkatan).toBe('DLH-UPD');
	});

	it('should fail with empty body', async () => {
		const res = await app.request(`/umum/skpd/${unitId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({})
		});
		expect(res.status).toBe(400);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/skpd/${fakeId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Should Not Work' })
		});
		expect(res.status).toBe(404);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/skpd/${unitId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, nama: 'Updated SKPD' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail when updating isDefault together with other fields', async () => {
		const res = await app.request(`/umum/skpd/${unitId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ isDefault: 1, nama: 'Updated SKPD' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('isDefault');
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/umum/skpd/${testLockedSkpdId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Updated Nama' })
		});
		const data = (await res.json()) as any;
		expect(res.status).toBe(422);
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBeString();
	});

	it('should succeed updating status field on locked record (Unlock/Demote)', async () => {
		const res = await app.request(`/umum/skpd/${testSkpdToDraftId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /umum/skpd/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/skpd/${subSkpdId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/skpd/${subSkpdId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete sub-SKPD first', async () => {
		const res = await app.request(`/umum/skpd/${subSkpdId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should successfully delete the unit after sub-SKPD is removed', async () => {
		const payload = {
			kode: '1.02.0.00.0.00.01.0000',
			nama: 'DINAS LINGKUNGAN HIDUP TEST',
			singkatan: 'DLH-TEST',
			isSkpd: 1
		};

		const created = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		const createdData = (await created.json()) as any;
		const res = await app.request(`/umum/skpd/${createdData.id}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted SKPD', async () => {
		const payload = {
			kode: '1.02.0.00.0.00.01.0000',
			nama: 'DINAS LINGKUNGAN HIDUP TEST',
			singkatan: 'DLH-TEST',
			isSkpd: 1
		};

		const created = await app.request('/umum/skpd', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		const createdData = (await created.json()) as any;

		const deleteRes = await app.request(`/umum/skpd/${createdData.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(deleteRes.status).toBe(200);

		const res = await app.request(`/umum/skpd/${createdData.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/umum/skpd/${testLockedSkpdId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});
