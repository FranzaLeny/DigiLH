import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../helpers/auth-helper';

// Globals
let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let adminUserId = '';

const seedTahapan = async (namaTahap: string) => {
	const [row] = await db
		.insert(tahapan)
		.values({
			namaTahap,
			statusTahap: 'Aktif',
			tipeTahap: 'Murni',
			status: STATUS.DRAFT,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	return row.id;
};

beforeAll(async () => {
	const { header: authAdminHeader, user: signedInAdmin } = await getSignedAdminUser();
	const { header } = await getSignedUserRole({
		username: 'testuser_forbidden_tahapan',
		password: 'password123',
		email: 'testuser_forbidden_tahapan@example.com',
		name: 'Test User Forbidden Tahapan',
		role: 'user'
	});
	authHeader = authAdminHeader;
	adminUserId = signedInAdmin.id;
	userHeader = header;
});

describe('POST /perencanaan/tahapan', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/perencanaan/tahapan', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ namaTahap: 'Penyusunan RKPD' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/perencanaan/tahapan', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ namaTahap: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new tahapan', async () => {
		const payload = { namaTahap: 'Penyusunan RKPD POST', statusTahap: 'Aktif', tipeTahap: 'Murni' };

		const res = await app.request('/perencanaan/tahapan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaTahap).toBe(payload.namaTahap);
	});
});

describe('GET /perencanaan/tahapan', () => {
	beforeAll(async () => {
		await seedTahapan('Penyusunan RKPD Get List');
	});

	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/tahapan', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list tahapan', async () => {
		const res = await app.request('/perencanaan/tahapan', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/tahapan', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});

	it('should list with search parameter', async () => {
		const res = await app.request('/perencanaan/tahapan?search=Penyusunan RKPD Get List', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/perencanaan/tahapan?sort=-namaTahap', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with status filter', async () => {
		const res = await app.request(`/perencanaan/tahapan?status=${STATUS.DRAFT}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/tahapan/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/tahapan/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count tahapan', async () => {
		const res = await app.request('/perencanaan/tahapan/count', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/tahapan/count', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/tahapan/:id', () => {
	let tahapanGetId = '';

	beforeAll(async () => {
		tahapanGetId = await seedTahapan('Penyusunan RKPD Get Detail');
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanGetId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanGetId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return tahapan detail', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanGetId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(tahapanGetId);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '00000000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/tahapan/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/tahapan/:id', () => {
	let tahapanPatchId = '';
	let testLockedTahapanId = '';
	let testUnlockTahapanId = '';

	beforeAll(async () => {
		tahapanPatchId = await seedTahapan('Penyusunan RKPD Patch');

		const [locked] = await db
			.insert(tahapan)
			.values({
				namaTahap: 'Tahapan Terkunci',
				statusTahap: 'Final',
				tipeTahap: 'Murni',
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedTahapanId = locked.id;

		const [unlockable] = await db
			.insert(tahapan)
			.values({
				namaTahap: 'Tahapan Bisa Unlock',
				statusTahap: 'Final',
				tipeTahap: 'Murni',
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testUnlockTahapanId = unlockable.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanPatchId}`, {
			method: 'PATCH',
			body: JSON.stringify({ namaTahap: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanPatchId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ namaTahap: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/perencanaan/tahapan/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaTahap: 'Updated' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update tahapan', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaTahap: 'Updated Tahap' })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.namaTahap).toBe('Updated Tahap');
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, namaTahap: 'Updated Tahap' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/perencanaan/tahapan/${testLockedTahapanId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaTahap: 'Updated Nama' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat diubah lagi');
	});

	it('should succeed updating status field on locked record (Unlock/Demote)', async () => {
		const res = await app.request(`/perencanaan/tahapan/${testUnlockTahapanId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /perencanaan/tahapan/:id', () => {
	let tahapanDeleteId = '';
	let testLockedTahapanId = '';

	beforeAll(async () => {
		tahapanDeleteId = await seedTahapan('Penyusunan RKPD Delete');

		const [locked] = await db
			.insert(tahapan)
			.values({
				namaTahap: 'Tahapan Terkunci Delete',
				statusTahap: 'Final',
				tipeTahap: 'Murni',
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedTahapanId = locked.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanDeleteId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanDeleteId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id on delete', async () => {
		const fakeId = '00000000-0000-0000-0000-000000000000';
		const res = await app.request(`/perencanaan/tahapan/${fakeId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should successfully delete tahapan', async () => {
		const res = await app.request(`/perencanaan/tahapan/${tahapanDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/perencanaan/tahapan/${testLockedTahapanId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});
