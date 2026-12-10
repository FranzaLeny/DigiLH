import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { daerah } from '@modules/umum/daerah/daerah.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;

let testDaerahId = '';
let testDaerahIdUpdate = '';
let testLockedDaerahId = '';
let testActiveToDraftDaerahId = '';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_daerah',
		password: 'password123',
		email: 'testuser_forbidden_daerah@example.com',
		name: 'Test User Forbidden Daerah',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	const adminUserId = adminUser.id;

	// Seed Active Daerah (now considered locked from general updates)
	const [lockedRow] = await db
		.insert(daerah)
		.values({
			namaDaerah: 'Provinsi Nusa Tenggara Timur (Locked)',
			level: 2,
			isDesa: 0,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedDaerahId = lockedRow.id;

	// Seed Active Daerah for status demote testing
	const [activeToDraftRow] = await db
		.insert(daerah)
		.values({
			namaDaerah: 'Kabupaten Lembata (Active to Draft)',
			level: 3,
			propId: lockedRow.id,
			isDesa: 0,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testActiveToDraftDaerahId = activeToDraftRow.id;
});

describe('POST /umum/daerah', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/daerah', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ namaDaerah: 'Provinsi Bali', level: 2 })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/daerah', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ namaDaerah: 'Provinsi Bali', level: 2 })
		});
		expect(res.status).toBe(403);
	});

	it('should fail with missing required fields', async () => {
		const res = await app.request('/umum/daerah', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ level: 2 })
		});
		expect(res.status).toBe(400);
	});

	it('should successfully create a new daerah', async () => {
		const res = await app.request('/umum/daerah', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ namaDaerah: 'Provinsi Bali', level: 2, isDesa: 0 })
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaDaerah).toBe('Provinsi Bali');
		expect(data.level).toBe(2);
		expect(data.isDesa).toBe(0);
		testDaerahId = data.id;
	});
});

describe('GET /umum/daerah', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/daerah', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list daerah with pagination', async () => {
		const res = await app.request('/umum/daerah?page=1&limit=10', {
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
		const res = await app.request('/umum/daerah?search=Nusa', { method: 'GET', headers: authHeader });
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.items[0].namaDaerah).toContain('Nusa');
	});

	it('should list with level filter', async () => {
		const res = await app.request('/umum/daerah?level=2', { method: 'GET', headers: authHeader });
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.level === 2)).toBe(true);
	});

	it('should list with sort parameter (ascending)', async () => {
		const res = await app.request('/umum/daerah?sort=namaDaerah', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with sort parameter (descending)', async () => {
		const res = await app.request('/umum/daerah?sort=-namaDaerah', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with status filter as a single value', async () => {
		const res = await app.request(`/umum/daerah?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with status filter as an array', async () => {
		const res = await app.request(`/umum/daerah?status=${STATUS.DRAFT}&status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	describe('Level parameter validation', () => {
		const validUuid = '01900000-0000-7000-8000-000000000001';

		it('Level 2 should fail if propId is sent', async () => {
			const res = await app.request(`/umum/daerah?level=2&propId=${validUuid}`, {
				method: 'GET',
				headers: authHeader
			});
			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(JSON.stringify(data)).toContain('Tingkat 2 tidak boleh mengirim propId');
		});

		it('Level 3 should fail if propId is missing', async () => {
			const res = await app.request('/umum/daerah?level=3', { method: 'GET', headers: authHeader });
			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(JSON.stringify(data)).toContain('Tingkat 3 wajib mengirim propId');
		});

		// it('Level 3 should fail if kabKotaId is sent', async () => {
		// 	const res = await app.request(
		// 		`/umum/daerah?level=3&propId=${validUuid}&kabKotaId=${validUuid}`,
		// 		{ method: 'GET', headers: authHeader }
		// 	);
		// 	expect(res.status).toBe(400);
		// 	const data = (await res.json()) as any;
		// 	expect(JSON.stringify(data)).toContain('Tingkat 3 tidak boleh mengirim kabKotaId');
		// });

		it('Level 3 should succeed if only propId is sent', async () => {
			const res = await app.request(`/umum/daerah?level=3&propId=${validUuid}`, {
				method: 'GET',
				headers: authHeader
			});
			expect(res.status).toBe(200);
		});

		it('Level 4 should fail if propId is missing', async () => {
			const res = await app.request(`/umum/daerah?level=4&kabKotaId=${validUuid}`, {
				method: 'GET',
				headers: authHeader
			});
			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(JSON.stringify(data)).toContain('Tingkat 4 wajib mengirim propId');
		});

		it('Level 4 should fail if kabKotaId is missing', async () => {
			const res = await app.request(`/umum/daerah?level=4&propId=${validUuid}`, {
				method: 'GET',
				headers: authHeader
			});
			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(JSON.stringify(data)).toContain('Tingkat 4 wajib mengirim kabKotaId');
		});

		// it('Level 4 should fail if camatId is sent', async () => {
		// 	const res = await app.request(
		// 		`/umum/daerah?level=4&propId=${validUuid}&kabKotaId=${validUuid}&camatId=${validUuid}`,
		// 		{ method: 'GET', headers: authHeader }
		// 	);
		// 	expect(res.status).toBe(400);
		// 	const data = (await res.json()) as any;
		// 	expect(JSON.stringify(data)).toContain('Tingkat 4 tidak boleh mengirim camatId');
		// });

		it('Level 4 should succeed if propId and kabKotaId are sent', async () => {
			const res = await app.request(
				`/umum/daerah?level=4&propId=${validUuid}&kabKotaId=${validUuid}`,
				{ method: 'GET', headers: authHeader }
			);
			expect(res.status).toBe(200);
		});

		it('Level 5 should fail if propId is missing', async () => {
			const res = await app.request(
				`/umum/daerah?level=5&kabKotaId=${validUuid}&camatId=${validUuid}`,
				{ method: 'GET', headers: authHeader }
			);
			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(JSON.stringify(data)).toContain('Tingkat 5 wajib mengirim propId');
		});

		it('Level 5 should fail if kabKotaId is missing', async () => {
			const res = await app.request(`/umum/daerah?level=5&propId=${validUuid}&camatId=${validUuid}`, {
				method: 'GET',
				headers: authHeader
			});
			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(JSON.stringify(data)).toContain('Tingkat 5 wajib mengirim kabKotaId');
		});

		it('Level 5 should fail if camatId is missing', async () => {
			const res = await app.request(
				`/umum/daerah?level=5&propId=${validUuid}&kabKotaId=${validUuid}`,
				{ method: 'GET', headers: authHeader }
			);
			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(JSON.stringify(data)).toContain('Tingkat 5 wajib mengirim camatId');
		});

		it('Level 5 should succeed if propId, kabKotaId, and camatId are sent', async () => {
			const res = await app.request(
				`/umum/daerah?level=5&propId=${validUuid}&kabKotaId=${validUuid}&camatId=${validUuid}`,
				{ method: 'GET', headers: authHeader }
			);
			expect(res.status).toBe(200);
		});
	});
});

describe('GET /umum/daerah/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/daerah/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count daerah', async () => {
		const res = await app.request('/umum/daerah/count', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
		expect(data.count).toBeGreaterThan(0);
	});

	it('should count with status filter as a single value', async () => {
		const res = await app.request(`/umum/daerah/count?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(data.count).toBeGreaterThan(0);
	});

	it('should count with status filter as an array', async () => {
		const res = await app.request(
			`/umum/daerah/count?status=${STATUS.DRAFT}&status=${STATUS.ACTIVE}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(data.count).toBeGreaterThan(0);
	});
});

describe('GET /umum/daerah/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return daerah detail', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(testDaerahId);
		expect(data.namaDaerah).toBe('Provinsi Bali');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000999';
		const res = await app.request(`/umum/daerah/${fakeId}`, { method: 'GET', headers: authHeader });
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/daerah/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ namaDaerah: 'Provinsi Bali Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ namaDaerah: 'Forbidden Update' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000999';
		const res = await app.request(`/umum/daerah/${fakeId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaDaerah: 'Should Not Work' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update daerah name', async () => {
		// 1. Update Data
		const resData = await app.request(`/umum/daerah/${testDaerahId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaDaerah: 'Provinsi Bali Updated' })
		});
		expect(resData.status).toBe(200);
		const dataUpdate = (await resData.json()) as any;
		expect(dataUpdate.namaDaerah).toBe('Provinsi Bali Updated');
		testDaerahIdUpdate = dataUpdate.id;

		// 2. Update Status
		const resStatus = await app.request(`/umum/daerah/${testDaerahIdUpdate}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.INACTIVE })
		});
		expect(resStatus.status).toBe(200);
		const statusUpdate = (await resStatus.json()) as any;
		expect(statusUpdate.status).toBe(STATUS.INACTIVE);
	});

	it('should fail when data is empty', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahIdUpdate}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({})
		});
		expect(res.status).toBe(400);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahIdUpdate}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE, namaDaerah: 'Failed Combined' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/umum/daerah/${testLockedDaerahId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaDaerah: 'Updated Daerah Name' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});

	it('should succeed updating status field on locked record (Unlock/Demote)', async () => {
		const res = await app.request(`/umum/daerah/${testActiveToDraftDaerahId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /umum/daerah/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahIdUpdate}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahIdUpdate}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete daerah', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahIdUpdate}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted daerah', async () => {
		const res = await app.request(`/umum/daerah/${testDaerahIdUpdate}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/umum/daerah/${testLockedDaerahId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});
});
