import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { getCurrentYear } from '@core/utils/date';
import { user } from '@modules/sistem/auth/auth.schema';
import { jenisNaskah, penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let skpdId = '';
let jenisNaskahId = '';
let inactiveJenisNaskahId = '';
let penomoranId = '';
let testJenisNaskahId = '';
let testLockedNomorId = '';
let testNomorToDemoteId = '';
let testDraftNomorId = '';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_penomoran',
		password: 'password123',
		email: 'testuser_forbidden_penomoran@example.com',
		name: 'Test User Forbidden Penomoran',
		role: 'user'
	});

	// Prepare Jenis Naskah
	const [jn] = await db
		.insert(jenisNaskah)
		.values({
			nama: 'Surat Keputusan Penomoran Test',
			kode: 'SK',
			isTerpusat: false,
			deskripsi: 'Test Jenis Naskah',
			status: STATUS.ACTIVE
		})
		.returning();
	jenisNaskahId = jn.id;

	const [jnInactive] = await db
		.insert(jenisNaskah)
		.values({
			nama: 'Jenis Naskah Nonaktif Test',
			kode: 'JN-OFF',
			isTerpusat: false,
			status: STATUS.INACTIVE
		})
		.returning();
	inactiveJenisNaskahId = jnInactive.id;

	// Ensure SKPD exists
	const existingSkpd = await db.query.skpd.findFirst();
	if (existingSkpd) {
		skpdId = existingSkpd.id;
	} else {
		const adminUser = await db.query.user.findFirst();
		const [newSkpd] = await db
			.insert(skpd)
			.values({
				nama: 'Dinas Kebersihan',
				kode: 'DK-001',
				createdBy: adminUser!.id,
				updatedBy: adminUser!.id,
				status: STATUS.ACTIVE
			})
			.returning();
		skpdId = newSkpd.id;
	}

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	const adminUserId = adminUser.id;

	// Seed Active Penomoran (tahun 2022)
	const [locked] = await db
		.insert(penomoran)
		.values({
			nama: 'Penomoran Terkunci',
			jenisNaskahId,
			skpdId,
			tahun: 2022,
			template: '{klasifikasi}/{nomor}/DLH/{tahun}',
			nomorUrut: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedNomorId = locked.id;

	// Seed Active Penomoran for demote (tahun 2023)
	const [toDemote] = await db
		.insert(penomoran)
		.values({
			nama: 'Penomoran Terkunci Demote',
			jenisNaskahId,
			skpdId,
			tahun: 2023,
			nomorUrut: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testNomorToDemoteId = toDemote.id;

	// Seed Draft Penomoran for invalid counter update test (tahun 2024)
	const [draftNomor] = await db
		.insert(penomoran)
		.values({
			nama: 'Penomoran Draft Counter Test',
			jenisNaskahId,
			skpdId,
			tahun: 2024,
			nomorUrut: 1,
			status: STATUS.DRAFT,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testDraftNomorId = draftNomor.id;
});

describe('POST /umum/penomoran', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Test Penomoran' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Penomoran' })
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new penomoran', async () => {
		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Penomoran SK Walikota',
				tahun: getCurrentYear(),
				skpdId,
				jenisNaskahId,
				template: '{klasifikasi}/{nomor}/{kodeSkpd}/{bulanRomawi}/{tahun}'
			})
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.nama).toBe('Penomoran SK Walikota');
		expect(data.kategori).toBe('SURAT-KELUAR');
		expect(data.tahun).toBe(getCurrentYear());
		expect(data.template).toBe('{klasifikasi}/{nomor}/{kodeSkpd}/{bulanRomawi}/{tahun}');
		penomoranId = data.id;
	});

	it('should return 400 when kategori is invalid', async () => {
		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Penomoran Invalid Kategori',
				tahun: getCurrentYear(),
				skpdId,
				jenisNaskahId,
				kategori: 'INVALID-KATEGORI'
			})
		});
		expect(res.status).toBe(400);
	});

	it('should fail 409 when activating duplicate (jenisNaskahId, skpdId, tahun)', async () => {
		const resCreate = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Penomoran Duplikat',
				tahun: getCurrentYear(),
				skpdId,
				jenisNaskahId
			})
		});
		expect(resCreate.status).toBe(201);
		const dup = (await resCreate.json()) as any;

		// Activate first penomoran
		const act1 = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(act1.status).toBe(200);

		// Activating second penomoran with same (jenisNaskahId, skpdId, tahun) should fail 409
		const act2 = await app.request(`/umum/penomoran/${dup.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(act2.status).toBe(409);
		const data = (await act2.json()) as any;
		expect(data.errorCode).toBe('DUPLICATE_DATA');

		// Restore first penomoran back to DRAFT and delete duplicate draft
		await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		await app.request(`/umum/penomoran/${dup.id}`, { method: 'DELETE', headers: authHeader });
	});

	it('should fail 422 when jenisNaskah is inactive', async () => {
		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Penomoran Nonaktif',
				tahun: getCurrentYear(),
				skpdId,
				jenisNaskahId: inactiveJenisNaskahId
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JENIS_NASKAH_INACTIVE');
	});

	it('should fail 404 when jenisNaskah does not exist', async () => {
		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Penomoran JN Hilang',
				tahun: getCurrentYear(),
				skpdId,
				jenisNaskahId: '01900000-0000-7000-8000-000000000000'
			})
		});
		expect(res.status).toBe(404);
	});

	it('should succeed creating counter when previous counter for same (jenisNaskahId, skpdId, tahun) is ARCHIVED', async () => {
		const [archivedJn] = await db
			.insert(jenisNaskah)
			.values({ nama: 'JN Archived Counter Test', status: STATUS.ACTIVE })
			.returning();
		const adminUser = await db.query.user.findFirst({
			where: eq(user.email, 'admin_counter_test@example.com')
		});
		await db
			.insert(penomoran)
			.values({
				nama: 'Counter Lama Arsip',
				jenisNaskahId: archivedJn.id,
				skpdId,
				tahun: getCurrentYear(),
				nomorUrut: 5,
				status: STATUS.ARCHIVED,
				createdBy: adminUser!.id,
				updatedBy: adminUser!.id
			});

		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Counter Baru Pengganti Arsip',
				tahun: getCurrentYear(),
				skpdId,
				jenisNaskahId: archivedJn.id
			})
		});
		expect(res.status).toBe(201);
	});

	it('should fail with missing required fields', async () => {
		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Incomplete Penomoran' })
		});
		expect(res.status).toBe(400);
	});

	it('should fail with invalid UUID format', async () => {
		const res = await app.request('/umum/penomoran', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Invalid UUID Penomoran',
				tahun: getCurrentYear(),
				skpdId: 'invalid-uuid',
				jenisNaskahId
			})
		});
		expect(res.status).toBe(400);
	});
});

describe('POST /umum/penomoran/salin-tahun', () => {
	it('should fail 400 when tahunTujuan <= tahunSumber', async () => {
		const res = await app.request('/umum/penomoran/salin-tahun', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ tahunSumber: 2024, tahunTujuan: 2024 })
		});
		expect(res.status).toBe(400);
	});

	it('should copy active counters to next year with nomorUrut = 0 and skip existing', async () => {
		const targetYear = getCurrentYear() + 5;
		const res = await app.request('/umum/penomoran/salin-tahun', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ tahunSumber: 2022, tahunTujuan: targetYear, skpdId })
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.items.length).toBeGreaterThanOrEqual(1);
		expect(data.items[0].tahun).toBe(targetYear);
		expect(data.items[0].nomorUrut).toBe(0);
		expect(data.items[0].template).toBe('{klasifikasi}/{nomor}/DLH/{tahun}');

		const resAgain = await app.request('/umum/penomoran/salin-tahun', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ tahunSumber: 2022, tahunTujuan: targetYear, skpdId })
		});
		expect(resAgain.status).toBe(201);
		const dataAgain = (await resAgain.json()) as any;
		expect(dataAgain.items.length).toBe(0);
	});
});

describe('GET /umum/penomoran', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/penomoran', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list penomorans with pagination', async () => {
		const res = await app.request('/umum/penomoran?page=1&limit=10', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.meta).toHaveProperty('total');
		expect(data.meta.currentPage).toBe(1);
		expect(data.meta.limit).toBe(10);
	});

	it('should successfully filter by tahun', async () => {
		const res = await app.request(`/umum/penomoran?tahun=${getCurrentYear()}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(
			data.items.every((item: any) => item.tahun === undefined || item.tahun === getCurrentYear())
		).toBe(true);
	});

	it('should list with search parameter', async () => {
		const res = await app.request('/umum/penomoran?search=SK Walikota', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/umum/penomoran?sort=-nama', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with status filter', async () => {
		const res = await app.request(`/umum/penomoran?status=${STATUS.DRAFT}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.status === STATUS.DRAFT)).toBe(true);
	});

	it('should list with multiple status', async () => {
		const res = await app.request(`/umum/penomoran?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with multiple skpdId', async () => {
		const res = await app.request(`/umum/penomoran?skpdId=${skpdId}&skpdId=${skpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with single skpdId', async () => {
		const res = await app.request(`/umum/penomoran?skpdId=${skpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with single kategori filter', async () => {
		const res = await app.request('/umum/penomoran?kategori=SURAT-KELUAR', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.kategori === 'SURAT-KELUAR')).toBe(true);
	});

	it('should list with multiple kategori filters', async () => {
		const res = await app.request('/umum/penomoran?kategori=SURAT-KELUAR&kategori=SPD', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with multiple jenisNaskahId', async () => {
		const res = await app.request(
			`/umum/penomoran?jenisNaskahId=${jenisNaskahId}&jenisNaskahId=${jenisNaskahId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should list with single jenisNaskahId', async () => {
		const res = await app.request(`/umum/penomoran?jenisNaskahId=${jenisNaskahId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/penomoran/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/penomoran/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return total count', async () => {
		const res = await app.request('/umum/penomoran/count', { method: 'GET', headers: authHeader });
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/umum/penomoran/count', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});

	it('should count with multiple filters', async () => {
		const res = await app.request(
			`/umum/penomoran/count?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}&tahun=${getCurrentYear()}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should count with other multiple filters', async () => {
		const res = await app.request(
			`/umum/penomoran/count?skpdId=${skpdId}&skpdId=${skpdId}&jenisNaskahId=${jenisNaskahId}&jenisNaskahId=${jenisNaskahId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should count with single filters', async () => {
		const res = await app.request(
			`/umum/penomoran/count?skpdId=${skpdId}&jenisNaskahId=${jenisNaskahId}&tahun=${getCurrentYear()}&status=${STATUS.ACTIVE}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/penomoran/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return penomoran detail with relations', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(penomoranId);
		expect(data).toHaveProperty('skpd');
		expect(data).toHaveProperty('jenisNaskah');
		expect(data.jenisNaskah.nama).toBe('Surat Keputusan Penomoran Test');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/penomoran/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/penomoran/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'PATCH',
			body: JSON.stringify({ nama: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Update' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/umum/penomoran/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Updated' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update penomoran', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Penomoran SK Walikota Updated', nomorUrut: 10 })
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe('Penomoran SK Walikota Updated');
		expect(data.nomorUrut).toBe(10);
	});

	it('should allow updating jenisNaskahId on draft penomoran', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ jenisNaskahId })
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.jenisNaskahId).toBe(jenisNaskahId);
	});

	it('should fail when data type is invalid', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: '', tahun: 'not-a-number' })
		});
		expect(res.status).toBe(400);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, nama: 'Penomoran SK Walikota Updated' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating general data field on active record', async () => {
		const res = await app.request(`/umum/penomoran/${testLockedNomorId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Updated Nama' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat diubah lagi');
	});

	it('should succeed updating counter (nomorUrut) field on active record', async () => {
		const res = await app.request(`/umum/penomoran/${testLockedNomorId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nomorUrut: 10 })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nomorUrut).toBe(10);
	});

	it('should succeed updating status field (Unlock/Demote)', async () => {
		const res = await app.request(`/umum/penomoran/${testNomorToDemoteId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});

	it('should fail updating counter (nomorUrut) field when status is not active (e.g. Draft)', async () => {
		const res = await app.request(`/umum/penomoran/${testDraftNomorId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nomorUrut: 20 })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.message).toBe('Data counter hanya dapat diubah saat status aktif.');
	});
});

describe('DELETE /umum/penomoran/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete penomoran', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting deleted/non-existent penomoran', async () => {
		const res = await app.request(`/umum/penomoran/${penomoranId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting active record', async () => {
		const res = await app.request(`/umum/penomoran/${testLockedNomorId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});

describe('POST /umum/penomoran/jenis-naskah', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/penomoran/jenis-naskah', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Test Jenis Naskah' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/penomoran/jenis-naskah', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Forbidden Jenis Naskah' })
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new jenis naskah', async () => {
		const res = await app.request('/umum/penomoran/jenis-naskah', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Jenis Naskah Test Baru',
				kode: 'JNTB',
				isTerpusat: true,
				deskripsi: 'Deskripsi Jenis Naskah Test Baru'
			})
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.nama).toBe('Jenis Naskah Test Baru');
		expect(data.kode).toBe('JNTB');
		expect(data.isTerpusat).toBe(true);
		testJenisNaskahId = data.id;
	});

	it('should fail 409 when nama is duplicate', async () => {
		const res = await app.request('/umum/penomoran/jenis-naskah', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Jenis Naskah Test Baru' })
		});
		expect(res.status).toBe(409);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DUPLICATE_DATA');
	});
});

describe('GET /umum/penomoran/jenis-naskah', () => {
	it('should successfully list jenis naskah', async () => {
		const res = await app.request('/umum/penomoran/jenis-naskah', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(Array.isArray(data.items)).toBe(true);
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should successfully list jenis naskah with search and isTerpusat filter', async () => {
		const res = await app.request(
			'/umum/penomoran/jenis-naskah?search=Jenis Naskah Test Baru&isTerpusat=true',
			{ method: 'GET', headers: authHeader }
		);

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.items.every((item: any) => item.isTerpusat === true)).toBe(true);
	});

	it('should successfully list jenis naskah with sort', async () => {
		const res = await app.request('/umum/penomoran/jenis-naskah?sort=-nama', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
	});

	it('should filter jenis naskah by single status', async () => {
		const res = await app.request(`/umum/penomoran/jenis-naskah?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.status === STATUS.ACTIVE)).toBe(true);
	});

	it('should filter jenis naskah by array of statuses', async () => {
		const res = await app.request(
			`/umum/penomoran/jenis-naskah?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`,
			{ method: 'GET', headers: authHeader }
		);

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(
			data.items.every((item: any) => item.status === STATUS.ACTIVE || item.status === STATUS.DRAFT)
		).toBe(true);
	});
});

describe('GET /umum/penomoran/jenis-naskah/:id', () => {
	it('should return 404 for non-existent jenis naskah', async () => {
		const res = await app.request(
			'/umum/penomoran/jenis-naskah/018f0a0a-0a0a-7a0a-8a0a-0a0a0a0a0a0a',
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(404);
	});

	it('should return jenis naskah detail', async () => {
		const res = await app.request(`/umum/penomoran/jenis-naskah/${testJenisNaskahId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(testJenisNaskahId);
	});
});

describe('PATCH /umum/penomoran/jenis-naskah/:id', () => {
	it('should return 400 when updating status together with other fields', async () => {
		const res = await app.request(`/umum/penomoran/jenis-naskah/${testJenisNaskahId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT, nama: 'Invalid Update' })
		});

		expect(res.status).toBe(400);
	});

	it('should return 404 for non-existent jenis naskah on update', async () => {
		const res = await app.request(
			'/umum/penomoran/jenis-naskah/018f0a0a-0a0a-7a0a-8a0a-0a0a0a0a0a0a',
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ nama: 'Tidak Ada' }) }
		);

		expect(res.status).toBe(404);
	});

	it('should return 409 DUPLICATE_DATA when updating nama to an existing one', async () => {
		const existingRes = await app.request(`/umum/penomoran/jenis-naskah/${jenisNaskahId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(existingRes.status).toBe(200);
		const existing = (await existingRes.json()) as any;

		const res = await app.request(`/umum/penomoran/jenis-naskah/${testJenisNaskahId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: existing.nama })
		});

		expect(res.status).toBe(409);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DUPLICATE_DATA');
	});

	it('should successfully update jenis naskah', async () => {
		const res = await app.request(`/umum/penomoran/jenis-naskah/${testJenisNaskahId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Jenis Naskah Test Updated' })
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe('Jenis Naskah Test Updated');
	});
});

describe('DELETE /umum/penomoran/jenis-naskah/:id', () => {
	it('should return 409 DATA_IN_USE when jenis naskah is used by penomoran', async () => {
		const res = await app.request(`/umum/penomoran/jenis-naskah/${jenisNaskahId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(409);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_IN_USE');
	});

	it('should successfully delete unused jenis naskah', async () => {
		const res = await app.request(`/umum/penomoran/jenis-naskah/${testJenisNaskahId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});
});
