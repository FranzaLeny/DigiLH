import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { satuan } from '@modules/perencanaan/satuan/satuan.schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../helpers/auth-helper';

// Globals
let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let adminUserId = '';

const seedSatuan = async (namaSatuan: string) => {
	const [row] = await db
		.insert(satuan)
		.values({ namaSatuan, status: 0, createdBy: adminUserId, updatedBy: adminUserId })
		.returning();
	return row.id;
};

beforeAll(async () => {
	const { header: authAdminHeader, user: signedInAdmin } = await getSignedAdminUser();
	const { header } = await getSignedUserRole({
		username: 'testuser_forbidden_satuan',
		password: 'password123',
		email: 'testuser_forbidden_satuan@example.com',
		name: 'Test User Forbidden Satuan',
		role: 'user'
	});
	authHeader = authAdminHeader;
	adminUserId = signedInAdmin.id;
	userHeader = header;
});

describe('POST /perencanaan/satuan', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/perencanaan/satuan', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ namaSatuan: 'Kilogram' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/perencanaan/satuan', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ namaSatuan: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new satuan', async () => {
		const payload = { namaSatuan: 'Kilogram POST' };

		const res = await app.request('/perencanaan/satuan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaSatuan).toBe(payload.namaSatuan);
	});
});

describe('GET /perencanaan/satuan', () => {
	beforeAll(async () => {
		await seedSatuan('Kilogram Get List Test');
	});

	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/satuan', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list satuan', async () => {
		const res = await app.request('/perencanaan/satuan', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/satuan', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});

	it('should list with search parameter', async () => {
		const res = await app.request('/perencanaan/satuan?search=Kilogram Get List Test', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/perencanaan/satuan?sort=-namaSatuan', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with status filter', async () => {
		const res = await app.request('/perencanaan/satuan?status=0', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/satuan/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/satuan/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count satuan', async () => {
		const res = await app.request('/perencanaan/satuan/count', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/satuan/count', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/satuan/:id', () => {
	let satuanGetId = '';

	beforeAll(async () => {
		satuanGetId = await seedSatuan('Kilogram Get Detail Test');
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanGetId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanGetId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return satuan detail', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanGetId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(satuanGetId);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '00000000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/satuan/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/satuan/:id', () => {
	let satuanPatchId = '';
	let testLockedSatuanId = '';
	let testUnlockSatuanId = '';

	beforeAll(async () => {
		satuanPatchId = await seedSatuan('Kilogram Patch Test');

		const [locked] = await db
			.insert(satuan)
			.values({
				namaSatuan: 'Satuan Terkunci',
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedSatuanId = locked.id;

		const [unlockable] = await db
			.insert(satuan)
			.values({
				namaSatuan: 'Satuan Bisa Unlock',
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testUnlockSatuanId = unlockable.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanPatchId}`, {
			method: 'PATCH',
			body: JSON.stringify({ namaSatuan: 'Kilogram (Diperbarui)' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanPatchId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ namaSatuan: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/perencanaan/satuan/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSatuan: 'Kilogram (Diperbarui)' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update satuan', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSatuan: 'Kilogram (Diperbarui)' })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.namaSatuan).toBe('Kilogram (Diperbarui)');
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, namaSatuan: 'Kilogram (Diperbarui)' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/perencanaan/satuan/${testLockedSatuanId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSatuan: 'Updated Nama' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat diubah lagi');
	});

	it('should succeed updating status field on locked record (Unlock/Demote)', async () => {
		const res = await app.request(`/perencanaan/satuan/${testUnlockSatuanId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /perencanaan/satuan/:id', () => {
	let satuanDeleteId = '';
	let testLockedSatuanId = '';

	beforeAll(async () => {
		satuanDeleteId = await seedSatuan('Kilogram Delete Test');

		const [locked] = await db
			.insert(satuan)
			.values({
				namaSatuan: 'Satuan Terkunci Delete',
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedSatuanId = locked.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanDeleteId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanDeleteId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id on delete', async () => {
		const fakeId = '00000000-0000-0000-0000-000000000000';
		const res = await app.request(`/perencanaan/satuan/${fakeId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should successfully delete satuan', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted satuan', async () => {
		const res = await app.request(`/perencanaan/satuan/${satuanDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/perencanaan/satuan/${testLockedSatuanId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});
