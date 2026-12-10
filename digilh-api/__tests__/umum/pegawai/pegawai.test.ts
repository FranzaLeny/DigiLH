import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let adminUserId: string;
let testSkpdId: string;
let testPegawaiId: string;
let testLockedPegawaiId = '';
let testPegawaiToDraftId = '';
const testPangkatKode = 'PANGKAT_TEST';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_pegawai',
		password: 'password123',
		email: 'testuser_forbidden_pegawai@example.com',
		name: 'Test User Forbidden Pegawai',
		role: 'user'
	});

	// Fetch admin user ID for seeding (email from auth-helper)
	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	adminUserId = adminUser.id;

	// Seed Pangkat Golongan
	await db
		.insert(pangkatGolongan)
		.values({
			kode: testPangkatKode,
			pangkat: 'Pembina Utama',
			golongan: 'IV/e',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed SKPD
	const skpdResult = await db
		.insert(skpd)
		.values({
			kode: 'SKPD_TEST',
			nama: 'Dinas Lingkungan Hidup Test',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSkpdId = skpdResult[0].id;

	// Seed Active Pegawai (remains active for lock testing)
	const [locked] = await db
		.insert(pegawai)
		.values({
			nama: 'Pegawai Terkunci',
			namaTanpaGelar: 'Pegawai Terkunci',
			nip: '1234567890',
			instansi: 'DLH',
			jenisPegawai: 'PNS',
			jenisKelamin: 'L',
			skpdId: testSkpdId,
			namaSkpd: 'Dinas Lingkungan Hidup Test',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedPegawaiId = locked.id;

	// Seed Active Pegawai for demote testing
	const [toDraft] = await db
		.insert(pegawai)
		.values({
			nama: 'Pegawai Demote',
			namaTanpaGelar: 'Pegawai Demote',
			nip: '0987654321',
			instansi: 'DLH',
			jenisPegawai: 'PNS',
			jenisKelamin: 'L',
			skpdId: testSkpdId,
			namaSkpd: 'Dinas Lingkungan Hidup Test',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testPegawaiToDraftId = toDraft.id;
});

describe('POST /umum/pegawai', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/pegawai', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Pegawai Tanpa Auth' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/pegawai', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Pegawai' })
		});
		expect(res.status).toBe(403);
	});

	it('should fail with missing required fields', async () => {
		const res = await app.request('/umum/pegawai', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Pegawai Incomplete' })
		});
		expect(res.status).toBe(400);
	});

	it('should successfully create a new pegawai', async () => {
		const res = await app.request('/umum/pegawai', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Budi Santoso, S.Kom',
				namaTanpaGelar: 'Budi Santoso',
				instansi: 'Pemerintah Kota Bandung',
				jenisPegawai: 'PNS',
				jenisKelamin: 'L',
				tempatLahir: 'Bandung',
				tanggalLahir: '1985-05-20',
				skpdId: testSkpdId,
				namaSkpd: 'Dinas Lingkungan Hidup Test',
				kodePangkatGolongan: testPangkatKode,
				jabatan: 'Pranata Komputer Madya',
				nip: '198505202010011001',
				isTtd: 1
			})
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.nama).toBe('Budi Santoso, S.Kom');
		testPegawaiId = data.id;
	});
});

describe('GET /umum/pegawai', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/pegawai', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list pegawai with pagination', async () => {
		const res = await app.request(`/umum/pegawai?page=1&limit=10&status=${STATUS.DRAFT}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.meta).toHaveProperty('total');
		expect(data.items.length).toBeGreaterThanOrEqual(1);
	});

	it('should filter by skpdId', async () => {
		const res = await app.request(`/umum/pegawai?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.skpdId === testSkpdId)).toBe(true);
	});

	it('should list with search parameter', async () => {
		const res = await app.request('/umum/pegawai?search=Budi Santoso', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/umum/pegawai?sort=-nama', { method: 'GET', headers: authHeader });
		expect(res.status).toBe(200);
	});

	it('should fallback to default sort when invalid sort parameter provided', async () => {
		const res = await app.request('/umum/pegawai?sort=invalid_column_name', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with multiple status', async () => {
		const res = await app.request(`/umum/pegawai?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with multiple skpdId', async () => {
		const res = await app.request(`/umum/pegawai?skpdId=${testSkpdId}&skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/pegawai/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/pegawai/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count pegawai', async () => {
		const res = await app.request('/umum/pegawai/count', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/umum/pegawai/count', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});

	it('should count with multiple status and skpdId', async () => {
		const res = await app.request(
			`/umum/pegawai/count?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}&skpdId=${testSkpdId}&skpdId=${testSkpdId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/pegawai/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return pegawai detail', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(testPegawaiId);
		expect(data.nama).toBe('Budi Santoso, S.Kom');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/pegawai/${fakeId}`, { method: 'GET', headers: authHeader });
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/pegawai/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Should Not Work' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Update' })
		});
		expect(res.status).toBe(403);
	});

	it('should fail with empty body', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({})
		});
		expect(res.status).toBe(400);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/pegawai/${fakeId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Should Not Work' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update pegawai', async () => {
		// 1. Update Data
		const resData = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Budi Santoso, M.Kom' })
		});
		expect(resData.status).toBe(200);
		const dataUpdate = (await resData.json()) as any;
		expect(dataUpdate.nama).toBe('Budi Santoso, M.Kom');

		// 2. Update Status
		const resStatus = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.INACTIVE })
		});
		expect(resStatus.status).toBe(200);
		const statusUpdate = (await resStatus.json()) as any;
		expect(statusUpdate.status).toBe(STATUS.INACTIVE);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, nama: 'Budi Santoso, M.Kom' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/umum/pegawai/${testLockedPegawaiId}`, {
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
		const res = await app.request(`/umum/pegawai/${testPegawaiToDraftId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /umum/pegawai/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete pegawai', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted pegawai', async () => {
		const res = await app.request(`/umum/pegawai/${testPegawaiId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/umum/pegawai/${testLockedPegawaiId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});
