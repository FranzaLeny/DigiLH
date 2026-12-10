import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let klasifikasiId = '';
let testLockedKlasId = '';
let testActiveToDraftKlasId = '';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_klasifikasi',
		password: 'password123',
		email: 'testuser_forbidden_klasifikasi@example.com',
		name: 'Test User Forbidden Klasifikasi',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	const adminUserId = adminUser.id;

	// Seed Active Klasifikasi (now considered locked from general updates)
	const [locked] = await db
		.insert(suratKlasifikasi)
		.values({
			kode: 'LOCKED-KLAS',
			nama: 'Klasifikasi Terkunci',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedKlasId = locked.id;

	// Seed Active Klasifikasi for status demote testing
	const [activeToDraft] = await db
		.insert(suratKlasifikasi)
		.values({
			kode: 'LOCKED-KLAS-DEMOTE',
			nama: 'Klasifikasi Terkunci Demote',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testActiveToDraftKlasId = activeToDraft.id;
});

describe('POST /umum/surat/klasifikasi', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/klasifikasi', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ kode: '005', nama: 'Undangan' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/surat/klasifikasi', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ kode: 'FORBIDDEN', nama: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should fail with missing required fields', async () => {
		const res = await app.request('/umum/surat/klasifikasi', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ keterangan: 'Test' })
		});
		expect(res.status).toBe(400);
	});

	it('should successfully create a klasifikasi', async () => {
		const payload = {
			kode: '005',
			nama: 'Undangan',
			keterangan: 'Surat Undangan',
			kodefikasi: 'UND',
			pertimbangan: 'Penting'
		};

		const res = await app.request('/umum/surat/klasifikasi', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.kode).toBe(payload.kode);
		expect(data.nama).toBe(payload.nama);
		klasifikasiId = data.id;
	});

	it('should successfully create a sub-klasifikasi', async () => {
		const payload = { kode: '005.1', nama: 'Undangan Rapat', parentId: klasifikasiId };

		const res = await app.request('/umum/surat/klasifikasi', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data.parentId).toBe(klasifikasiId);
	});
});

describe('GET /umum/surat/klasifikasi', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/klasifikasi', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list klasifikasi', async () => {
		const res = await app.request(
			`/umum/surat/klasifikasi?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`,
			{ method: 'GET', headers: authHeader }
		);

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.items[0]).toHaveProperty('kode');
		expect(data.meta).toBeDefined();
	});

	it('should search klasifikasi by name or code', async () => {
		const res = await app.request('/umum/surat/klasifikasi?search=Undangan', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/umum/surat/klasifikasi?sort=-kode', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with single status filter', async () => {
		const res = await app.request(`/umum/surat/klasifikasi?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.status === STATUS.ACTIVE)).toBe(true);
	});

	it('should filter by kategori', async () => {
		const createRes = await app.request('/umum/surat/klasifikasi', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				kode: '090.1',
				nama: 'Klasifikasi Perjadin & LHU',
				kategori: ['SPD', 'LHU']
			})
		});
		expect(createRes.status).toBe(201);
		const created = (await createRes.json()) as any;
		expect(created.kategori).toEqual(['SPD', 'LHU']);

		const resSpd = await app.request('/umum/surat/klasifikasi?kategori=SPD', {
			method: 'GET',
			headers: authHeader
		});
		expect(resSpd.status).toBe(200);
		const dataSpd = (await resSpd.json()) as any;
		expect(dataSpd.items.some((item: any) => item.id === created.id)).toBe(true);

		const resArray = await app.request('/umum/surat/klasifikasi?kategori=SPD&kategori=LHU', {
			method: 'GET',
			headers: authHeader
		});
		expect(resArray.status).toBe(200);
		const dataArray = (await resArray.json()) as any;
		expect(dataArray.items.some((item: any) => item.id === created.id)).toBe(true);

		const countSpd = await app.request('/umum/surat/klasifikasi/count?kategori=SPD', {
			method: 'GET',
			headers: authHeader
		});
		expect(countSpd.status).toBe(200);
		const countData = (await countSpd.json()) as any;
		expect(countData.count).toBeGreaterThanOrEqual(1);
	});

	it('should fail when kategori is invalid', async () => {
		const res = await app.request('/umum/surat/klasifikasi', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ kode: '099', nama: 'Invalid Kategori', kategori: ['INVALID'] })
		});
		expect(res.status).toBe(400);
	});
});

describe('GET /umum/surat/klasifikasi/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/klasifikasi/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count klasifikasi', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/count?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/umum/surat/klasifikasi/count', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/surat/klasifikasi/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return detail with relations', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(klasifikasiId);
		expect(data).toHaveProperty('createdByUser');
		expect(data).toHaveProperty('updatedByUser');
		expect(data).not.toHaveProperty('penomoran');
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/umum/surat/klasifikasi/01900000-0000-7000-8000-000000000000', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/surat/klasifikasi/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'PATCH',
			body: JSON.stringify({ nama: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Update' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/umum/surat/klasifikasi/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Updated' })
		});
		expect(res.status).toBe(404);
	});

	it('should update klasifikasi', async () => {
		const payload = { nama: 'Undangan Updated' };
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe(payload.nama);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, nama: 'Undangan Updated' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should succeed updating kategori on active record', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${testLockedKlasId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ kategori: ['SPD', 'LHU'] })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.kategori).toEqual(['SPD', 'LHU']);
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${testLockedKlasId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Updated Nama' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat diubah lagi');
	});

	it('should succeed updating status field on locked record (Unlock/Demote)', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${testActiveToDraftKlasId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /umum/surat/klasifikasi/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should delete klasifikasi', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted klasifikasi', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${klasifikasiId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/umum/surat/klasifikasi/${testLockedKlasId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});
