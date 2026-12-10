import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
const testKode = 'PANGKAT_IV_E';
const testKodeUpdate = 'PANGKAT_IV_F';
const testLockedKode = 'LOCKED-CODE';
const testActiveToDraftKode = 'LOCKED-DEMOTE';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_pangkat',
		password: 'password123',
		email: 'testuser_forbidden_pangkat@example.com',
		name: 'Test User Forbidden Pangkat',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	const adminUserId = adminUser.id;

	// Seed Active Pangkat Golongan (now considered locked from general updates)
	await db
		.insert(pangkatGolongan)
		.values({
			kode: testLockedKode,
			golongan: 'IV/e',
			pangkat: 'Pembina Utama',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.onConflictDoUpdate({ target: pangkatGolongan.kode, set: { status: STATUS.ACTIVE } });

	// Seed Active Pangkat Golongan for status demote testing
	await db
		.insert(pangkatGolongan)
		.values({
			kode: testActiveToDraftKode,
			golongan: 'IV/d',
			pangkat: 'Pembina Utama Muda',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.onConflictDoUpdate({ target: pangkatGolongan.kode, set: { status: STATUS.ACTIVE } });
});

describe('POST /umum/pangkat-golongan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/pangkat-golongan', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ kode: testKode, golongan: 'Pembina Utama' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/pangkat-golongan', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ kode: 'FORBIDDEN', golongan: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should fail with missing required fields', async () => {
		const res = await app.request('/umum/pangkat-golongan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ kode: 'INVALID' })
		});
		expect(res.status).toBe(400);
	});

	it('should successfully create a new pangkat golongan', async () => {
		const res = await app.request('/umum/pangkat-golongan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				kode: testKode,
				pangkat: 'Pembina Utama',
				golongan: 'IV/e',
				ruang: 'e',
				keterangan: 'Test Pangkat Golongan'
			})
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('kode');
		expect(data.kode).toBe(testKode);
		expect(data.pangkat).toBe('Pembina Utama');
	});
});

describe('GET /umum/pangkat-golongan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/pangkat-golongan', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list pangkat golongan with pagination', async () => {
		const res = await app.request('/umum/pangkat-golongan?page=1&limit=10', {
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
		const res = await app.request('/umum/pangkat-golongan?search=Utama', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/umum/pangkat-golongan?sort=-kode', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with single status parameter', async () => {
		const res = await app.request(`/umum/pangkat-golongan?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((i: any) => i.status === STATUS.ACTIVE)).toBe(true);
	});

	it('should list with multiple status parameters', async () => {
		const res = await app.request(
			`/umum/pangkat-golongan?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(
			data.items.every((i: any) => i.status === STATUS.ACTIVE || i.status === STATUS.DRAFT)
		).toBe(true);
	});
});

describe('GET /umum/pangkat-golongan/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/pangkat-golongan/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count pangkat golongan', async () => {
		const res = await app.request('/umum/pangkat-golongan/count', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should count with search parameter', async () => {
		const res = await app.request('/umum/pangkat-golongan/count?search=Utama', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.count).toBeGreaterThan(0);
	});

	it('should count with single status parameter', async () => {
		const res = await app.request(`/umum/pangkat-golongan/count?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(typeof data.count).toBe('number');
	});

	it('should count with multiple status parameters', async () => {
		const res = await app.request(
			`/umum/pangkat-golongan/count?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/umum/pangkat-golongan/count', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/pangkat-golongan/:kode', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKode}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKode}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return pangkat golongan detail', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKode}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.kode).toBe(testKode);
		expect(data.pangkat).toBe('Pembina Utama');
	});

	it('should return 404 for non-existent kode', async () => {
		const fakeKode = 'NONEXISTENT';
		const res = await app.request(`/umum/pangkat-golongan/${fakeKode}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/pangkat-golongan/:kode', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKode}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ pangkat: 'Should Not Work' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKode}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ pangkat: 'Forbidden Update' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent kode', async () => {
		const fakeKode = 'NONEXISTENT';
		const res = await app.request(`/umum/pangkat-golongan/${fakeKode}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ pangkat: 'Should Not Work' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update pangkat golongan', async () => {
		// 1. Update Data (and kode)
		const resData = await app.request(`/umum/pangkat-golongan/${testKode}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ kode: testKodeUpdate, pangkat: 'Pembina Utama Updated' })
		});
		expect(resData.status).toBe(200);
		const dataUpdate = (await resData.json()) as any;
		expect(dataUpdate.kode).toBe(testKodeUpdate);
		expect(dataUpdate.pangkat).toBe('Pembina Utama Updated');

		// 2. Update Status (using the new kode)
		const resStatus = await app.request(`/umum/pangkat-golongan/${testKodeUpdate}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.INACTIVE })
		});
		expect(resStatus.status).toBe(200);
		const statusUpdate = (await resStatus.json()) as any;
		expect(statusUpdate.status).toBe(STATUS.INACTIVE);
	});

	it('should fail when data is empty', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKodeUpdate}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({})
		});
		expect(res.status).toBe(400);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKodeUpdate}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, pangkat: 'Pembina Utama Updated' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testLockedKode}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ pangkat: 'Updated Pangkat' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat diubah lagi');
	});

	it('should succeed updating status field on locked record (Unlock/Demote)', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testActiveToDraftKode}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /umum/pangkat-golongan/:kode', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKodeUpdate}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKodeUpdate}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete pangkat golongan', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKodeUpdate}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted pangkat golongan', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testKodeUpdate}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/umum/pangkat-golongan/${testLockedKode}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});
