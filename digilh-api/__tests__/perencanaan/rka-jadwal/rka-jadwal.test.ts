import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../helpers/auth-helper';
import { TAHUN_RKA_JADWAL } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_RKA_JADWAL; //for unik data
let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let testTahapanId = '';
let adminUserId = '';

const baseJadwalPayload = {
	isPerubahan: 0,
	geserKhusus: 0,
	waktuMulai: '2026-01-01T00:00:00Z',
	waktuSelesai: '2026-01-31T23:59:59Z'
};

const seedJadwal = async (namaSubTahap: string, tahun: number, status: number) => {
	const [row] = await db
		.insert(rkaJadwal)
		.values({
			tahun,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap,
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	return row.id;
};

beforeAll(async () => {
	const { header: authAdminHeader, user: signedInAdmin } = await getSignedAdminUser();
	const { header } = await getSignedUserRole({
		username: 'testuser_forbidden_rkajadwal',
		password: 'password123',
		email: 'testuser_forbidden_rkajadwal@example.com',
		name: 'Test User Forbidden Rka Jadwal',
		role: 'user'
	});
	authHeader = authAdminHeader;
	adminUserId = signedInAdmin.id;
	userHeader = header;

	// Seed a Tahapan (needed for FK)
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Test Tahapan RKA',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testTahapanId = tahap.id;
});

describe('POST /perencanaan/rka/jadwal', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/perencanaan/rka/jadwal', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				...baseJadwalPayload,
				namaSubTahap: 'Penyusunan RKA SKPD',
				tahun: TAHUN,
				tahapId: testTahapanId
			})
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/perencanaan/rka/jadwal', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({
				...baseJadwalPayload,
				namaSubTahap: 'Forbidden',
				tahun: TAHUN,
				tahapId: testTahapanId
			})
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new rka jadwal', async () => {
		const payload = {
			...baseJadwalPayload,
			tahun: TAHUN, // Different year to avoid unique constraint conflict
			namaSubTahap: 'Penyusunan RKA SKPD POST',
			namaTahap: 'RKPD 2056',
			tahapId: testTahapanId,
			waktuMulai: '2056-01-01T08:00:00Z',
			waktuSelesai: '2056-01-31T17:00:00Z'
		};

		const res = await app.request('/perencanaan/rka/jadwal', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaSubTahap).toBe(payload.namaSubTahap);
		expect(data.status).toBe(0); // Default status
	});
});

describe('GET /perencanaan/rka/jadwal', () => {
	beforeAll(async () => {
		await seedJadwal('Penyusunan RKA SKPD Search', TAHUN, STATUS.DRAFT);
		await seedJadwal('Penyusunan RKA SKPD Sort', TAHUN, STATUS.DRAFT);
		await seedJadwal('Penyusunan RKA SKPD Status Filter', TAHUN, STATUS.DRAFT);
	});

	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/jadwal', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list rka jadwal', async () => {
		const res = await app.request('/perencanaan/rka/jadwal', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/rka/jadwal', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});

	it('should list with search parameter', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal?search=Search&tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal?sort=-namaSubTahap&tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should successfully filter rka jadwal by status', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal?status=${STATUS.DRAFT}&tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		data.items.forEach((item: any) => {
			expect(item.status).toBe(STATUS.DRAFT);
		});
	});
});

describe('GET /perencanaan/rka/jadwal (Pagination Edge Cases)', () => {
	it('should return nextPage: null on last page', async () => {
		const res = await app.request('/perencanaan/rka/jadwal?limit=100', {
			method: 'GET',
			headers: authHeader
		});
		const data = (await res.json()) as any;
		expect(data.meta.nextPage).toBeNull();
	});

	it('should return prevPage: null on first page', async () => {
		const res = await app.request('/perencanaan/rka/jadwal?page=1', {
			method: 'GET',
			headers: authHeader
		});
		const data = (await res.json()) as any;
		expect(data.meta.prevPage).toBeNull();
	});

	it('should return prevPage: 1 on page 2', async () => {
		const res = await app.request('/perencanaan/rka/jadwal?page=2&limit=1', {
			method: 'GET',
			headers: authHeader
		});
		const data = (await res.json()) as any;
		if (data.meta.totalPages >= 2) {
			expect(data.meta.prevPage).toBe(1);
		}
	});
});

describe('GET /perencanaan/rka/jadwal/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/jadwal/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count rka jadwal', async () => {
		const res = await app.request('/perencanaan/rka/jadwal/count', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;

		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/count?tahun=${TAHUN}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/rka/jadwal/:id', () => {
	let jadwalGetId = '';

	beforeAll(async () => {
		jadwalGetId = await seedJadwal('Penyusunan RKA SKPD Get Detail', TAHUN, STATUS.DRAFT);
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalGetId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalGetId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return rka jadwal detail', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalGetId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(jadwalGetId);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/rka/jadwal/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('GET /perencanaan/rka/jadwal/active', () => {
	let jadwalActiveId = '';
	const TAHUN_ACTIVE = TAHUN + 1;
	beforeAll(async () => {
		jadwalActiveId = await seedJadwal(
			'Penyusunan RKA SKPD Active Local',
			TAHUN_ACTIVE,
			STATUS.ACTIVE
		);
	});

	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/rka/jadwal/active', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully get active rka jadwal', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/active?tahun=${TAHUN_ACTIVE}&isSipd=0`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.ACTIVE);
		expect(data.id).toBe(jadwalActiveId);
	});

	it('should return 404 when no active jadwal found', async () => {
		const res = await app.request(
			`/perencanaan/rka/jadwal/active?tahun=${TAHUN_ACTIVE - 1}&isSipd=0`,
			{ method: 'GET', headers: authHeader }
		);

		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/rka/jadwal/:id', () => {
	let jadwalPatchId = '';
	let jadwalStatusPatchId = '';
	let jadwalDatePatchId = '';
	let jadwalLockedPatchId = '';
	const TAHUN_PATCH = TAHUN - 1;

	beforeAll(async () => {
		jadwalPatchId = await seedJadwal('Penyusunan RKA SKPD Patch Local', TAHUN_PATCH, STATUS.DRAFT);
		jadwalStatusPatchId = await seedJadwal(
			'Penyusunan RKA SKPD Status Patch Local',
			TAHUN,
			STATUS.DRAFT
		);
		jadwalDatePatchId = await seedJadwal(
			'Penyusunan RKA SKPD Date Patch Local',
			TAHUN_PATCH,
			STATUS.DRAFT
		);
		jadwalLockedPatchId = await seedJadwal(
			'Penyusunan RKA SKPD Locked Patch Local',
			TAHUN_PATCH,
			STATUS.ACTIVE
		);
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalPatchId}`, {
			method: 'PATCH',
			body: JSON.stringify({ namaSubTahap: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalPatchId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ namaSubTahap: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/perencanaan/rka/jadwal/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSubTahap: 'Updated' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update rka jadwal', async () => {
		const payload = { namaSubTahap: 'Updated RKA SKPD' };

		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.namaSubTahap).toBe(payload.namaSubTahap);
	});

	it('should successfully update status only', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalStatusPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.LOCKED })
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.LOCKED);
	});

	it('should return 404 when updating status only for non-existent id', async () => {
		const res = await app.request('/perencanaan/rka/jadwal/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(res.status).toBe(404);
	});

	it('should return 404 when updating non-existent id', async () => {
		const res = await app.request('/perencanaan/rka/jadwal/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSubTahap: 'Non-Existent' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update dates', async () => {
		const payload = { waktuMulai: '2026-02-01T08:00:00Z', waktuSelesai: '2026-02-28T17:00:00Z' };

		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalDatePatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(new Date(data.waktuMulai).toISOString()).toBe(new Date(payload.waktuMulai).toISOString());
	});

	it('should fail updating locked record', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalLockedPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaSubTahap: 'Should Fail' })
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat diubah lagi');
	});
});

describe('DELETE /perencanaan/rka/jadwal/:id', () => {
	let jadwalDeleteId = '';
	let jadwalLockedDeleteId = '';
	const TAHUN_DELETE = TAHUN - 2;
	beforeAll(async () => {
		jadwalDeleteId = await seedJadwal('Penyusunan RKA SKPD Delete Local', TAHUN_DELETE, STATUS.DRAFT);
		jadwalLockedDeleteId = await seedJadwal(
			'Penyusunan RKA SKPD Locked Delete Local',
			TAHUN_DELETE,
			STATUS.ACTIVE
		);
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalDeleteId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalDeleteId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete rka jadwal', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted rka jadwal', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/perencanaan/rka/jadwal/${jadwalLockedDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});

	it('should return 404 when deleting non-existent id', async () => {
		const res = await app.request('/perencanaan/rka/jadwal/01900000-0000-7000-8000-000000000000', {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});
