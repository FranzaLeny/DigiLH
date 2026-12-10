import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { db } from '@core/lib/db';
import { akun, mapAkunTahun } from '@modules/perencanaan/akun/akun.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';
import { TAHUN_AKUN } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_AKUN;
let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let adminUserId = '';
let akunGetId = '';
let akunPatchId = '';
let akunDeleteId = '';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_akun',
		password: 'password123',
		email: 'testuser_forbidden_akun@example.com',
		name: 'Test User Forbidden Akun',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	adminUserId = adminUser.id;

	const seedAkun = async (kodeAkun: string, namaAkun: string, years: number[]) => {
		const [row] = await db
			.insert(akun)
			.values({
				sipdId: Math.floor(Math.random() * 10000) + 2000,
				kodeAkun,
				namaAkun,
				level: 5,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		if (years.length > 0) {
			await db.insert(mapAkunTahun).values(years.map((y) => ({ tahun: y, akunId: row.id })));
		}
		return row.id;
	};

	akunGetId = await seedAkun('5.1.01.01.0001.SEED', 'Beban Gaji Pokok PNS', [TAHUN, TAHUN + 1]);
	akunPatchId = await seedAkun('5.1.01.01.0002.SEED', 'Beban Gaji Pokok PNS Patch', [
		TAHUN,
		TAHUN + 1
	]);
	akunDeleteId = await seedAkun('5.1.01.01.0003.SEED', 'Beban Gaji Pokok PNS Delete', [TAHUN]);
});

describe('POST /perencanaan/akun', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/perencanaan/akun', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				sipdId: 1001,
				kodeAkun: '5.1.01.01.0001',
				namaAkun: 'Beban Gaji Pokok PNS',
				level: 5,
				tahun: [TAHUN, TAHUN + 1]
			})
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/perencanaan/akun', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({
				sipdId: 1002,
				kodeAkun: '5.1.01.01.0002',
				namaAkun: 'Forbidden Akun',
				level: 5,
				tahun: [TAHUN]
			})
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new akun with tahun mapping', async () => {
		const payload = {
			sipdId: 1001,
			kodeAkun: '5.1.02.01.0001', // Use standard codes that pass validators if mapped
			namaAkun: 'Beban Gaji Pokok PNS',
			level: 5,
			tahun: [TAHUN, TAHUN + 1],
			isBl: 1,
			setInput: 1
		};

		const res = await app.request('/perencanaan/akun', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
	});
});

describe('GET /perencanaan/akun', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should list with default tahun when not specified', async () => {
		const res = await app.request('/perencanaan/akun', { method: 'GET', headers: authHeader });
		expect(res.status).toBe(200);
	});

	it('should successfully list akun for a specific tahun', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
		expect(data.items.length).toBeGreaterThan(0);
		const found = data.items.find((i: any) => i.id === akunGetId);
		expect(found).toBeDefined();
		expect(found.namaAkun).toBe('Beban Gaji Pokok PNS');
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with search parameter', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}&search=Beban Gaji`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}&sort=-kodeAkun`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with level filter', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}&level=5`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with setInput filter', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}&setInput=1`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should return empty list for tahun with no mapping', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN - 4}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBe(0);
	});

	it('should fail listing if maxLevel is less than minLevel', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}&maxLevel=2&minLevel=4`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('fieldErrors');
		expect(data.fieldErrors.maxLevel).toContain('maxLevel must be greater than or equal to minLevel');
	});

	it('should fail listing if more than one filter key is provided', async () => {
		const res = await app.request(`/perencanaan/akun?tahun=${TAHUN}&isBl=1&isPendapatan=1`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('formErrors');
		expect(data.formErrors[0]).toContain('Hanya salah satu dari bidang berikut yang boleh diisi');
	});
});

describe('GET /perencanaan/akun/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/akun/count?tahun=${TAHUN}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count akun', async () => {
		const res = await app.request(`/perencanaan/akun/count?tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request(`/perencanaan/akun/count?tahun=${TAHUN}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/akun/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/akun/${akunGetId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/perencanaan/akun/${akunGetId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return akun detail', async () => {
		const res = await app.request(`/perencanaan/akun/${akunGetId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(akunGetId);
		expect(data.namaAkun).toBe('Beban Gaji Pokok PNS');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '00000000-0000-0000-0000-000000000000';
		const res = await app.request(`/perencanaan/akun/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/akun/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/akun/${akunPatchId}`, {
			method: 'PATCH',
			body: JSON.stringify({ namaAkun: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/perencanaan/akun/${akunPatchId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ namaAkun: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/perencanaan/akun/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaAkun: 'Updated' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update akun name and tahun', async () => {
		const updatePayload = {
			namaAkun: 'Beban Gaji Pokok PNS (Diperbarui)',
			tahun: [TAHUN + 2, TAHUN + 3] // Previous: [2025, 2026]
		};

		const res = await app.request(`/perencanaan/akun/${akunPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify(updatePayload)
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.namaAkun).toBe(updatePayload.namaAkun);

		// Verify year mapping update
		const listTAHUN = await app.request(`/perencanaan/akun?tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});
		const dataTAHUN = (await listTAHUN.json()) as any;
		// TAHUN should now be empty because it was removed in PATCH
		const foundTAHUN = dataTAHUN.items.find((i: any) => i.id === akunPatchId);
		expect(foundTAHUN).toBeUndefined();

		const listTAHUNplus2 = await app.request(`/perencanaan/akun?tahun=${TAHUN + 2}`, {
			method: 'GET',
			headers: authHeader
		});
		const dataTAHUNplus2 = (await listTAHUNplus2.json()) as any;
		expect(dataTAHUNplus2.items.some((i: any) => i.id === akunPatchId)).toBe(true);
	});
});

describe('DELETE /perencanaan/akun/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/akun/${akunDeleteId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/perencanaan/akun/${akunDeleteId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete akun', async () => {
		const res = await app.request(`/perencanaan/akun/${akunDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);

		// Verify 404 on subsequent GET
		const getRes = await app.request(`/perencanaan/akun/${akunDeleteId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(getRes.status).toBe(404);
	});

	it('should return 404 when deleting already deleted akun', async () => {
		const res = await app.request(`/perencanaan/akun/${akunDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});
