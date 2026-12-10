import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import {
	mapSumberDanaTahun,
	sumberDana
} from '@modules/perencanaan/sumber-dana/sumber-dana.schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../helpers/auth-helper';
import { TAHUN_SUMBER_DANA } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_SUMBER_DANA;
let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let adminUserId = '';

const seedSD = async (kodeDana: string, namaDana: string) => {
	const [row] = await db
		.insert(sumberDana)
		.values({
			kodeDana,
			namaDana,
			level: 1,
			setInput: 1,
			setKabKota: 1,
			setProv: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	await db.insert(mapSumberDanaTahun).values([
		{ sumberDanaId: row.id, tahun: TAHUN },
		{ sumberDanaId: row.id, tahun: TAHUN + 1 }
	]);

	return row.id;
};

beforeAll(async () => {
	const { header: authAdminHeader, user: signedInAdmin } = await getSignedAdminUser();
	const { header } = await getSignedUserRole({
		username: 'testuser_forbidden_sdana',
		password: 'password123',
		email: 'testuser_forbidden_sdana@example.com',
		name: 'Test User Forbidden Sumber Dana',
		role: 'user'
	});
	authHeader = authAdminHeader;
	adminUserId = signedInAdmin.id;
	userHeader = header;
});

describe('POST /perencanaan/sumber-dana', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/perencanaan/sumber-dana', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				kodeDana: 'DAU-001',
				namaDana: 'Dana Alokasi Umum',
				level: 1,
				setInput: 1,
				setKabKota: 1,
				setProv: 0,
				tahun: [TAHUN, TAHUN + 1]
			})
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/perencanaan/sumber-dana', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({
				kodeDana: 'DAU-002',
				namaDana: 'Forbidden Sumber Dana',
				level: 1,
				setInput: 1,
				setKabKota: 1,
				setProv: 0,
				tahun: [TAHUN]
			})
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new sumber dana with tahun mapping', async () => {
		const payload = {
			kodeDana: 'DAU-POST-01',
			namaDana: 'Dana Alokasi Umum POST',
			level: 1,
			setInput: 1,
			setKabKota: 1,
			setProv: 0,
			tahun: [TAHUN, TAHUN + 1]
		};

		const res = await app.request('/perencanaan/sumber-dana', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaDana).toBe(payload.namaDana);
		expect(data.tahun).toBeArray();
		expect(data.tahun.length).toBe(2);
		expect(data.tahun).toContain(TAHUN);
		expect(data.tahun).toContain(TAHUN + 1);
	});

	it('should successfully create without tahun', async () => {
		const payload = {
			kodeDana: 'DAK-POST-02',
			namaDana: 'Dana Alokasi Khusus POST',
			level: 1,
			setInput: 1,
			setKabKota: 1,
			setProv: 0
		};

		const res = await app.request('/perencanaan/sumber-dana', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaDana).toBe(payload.namaDana);
		expect(data.tahun.length).toBe(0);

		// Clean up immediately
		await app.request(`/perencanaan/sumber-dana/${data.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
	});
});

describe('GET /perencanaan/sumber-dana', () => {
	let sdGetListId = '';

	beforeAll(async () => {
		sdGetListId = await seedSD('DAU-001-LIST', 'Dana Get List Test');
	});

	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/sumber-dana', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list sumber dana', async () => {
		const res = await app.request('/perencanaan/sumber-dana', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/sumber-dana', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});

	it('should list with search parameter', async () => {
		const res = await app.request(
			`/perencanaan/sumber-dana?search=Dana Get List Test&tahun=${TAHUN}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/perencanaan/sumber-dana?sort=-namaDana', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with tahun filter', async () => {
		const res = await app.request(`/perencanaan/sumber-dana?tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with level filter', async () => {
		const res = await app.request('/perencanaan/sumber-dana?level=1', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should return empty list for tahun with no mapping', async () => {
		const res = await app.request(`/perencanaan/sumber-dana?tahun=${TAHUN - 4}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		const found = data.items.find((i: any) => i.id === sdGetListId);
		expect(found).toBeUndefined();
	});
});

describe('GET /perencanaan/sumber-dana/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/sumber-dana/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count sumber dana', async () => {
		const res = await app.request('/perencanaan/sumber-dana/count', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/sumber-dana/count', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /perencanaan/sumber-dana/:id', () => {
	let sdGetId = '';

	beforeAll(async () => {
		sdGetId = await seedSD('DAU-001-GET', 'Dana Get Test');
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdGetId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdGetId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return sumber dana detail with relations', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdGetId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(sdGetId);
		expect(data).toHaveProperty('createdBy');
		expect(data.createdBy).toHaveProperty('name');
		expect(data.createdBy).toHaveProperty('username');
		expect(data).toHaveProperty('tahun');
		expect(data.tahun).toBeArray();
		expect(data.tahun.length).toBe(2);
		expect(data.tahun).toContain(TAHUN);
		expect(data.tahun).toContain(TAHUN + 1);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '00000000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/sumber-dana/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/sumber-dana/:id', () => {
	let sdPatchId = '';
	let testLockedSumberDanaId = '';
	let testUnlockSumberDanaId = '';

	beforeAll(async () => {
		sdPatchId = await seedSD('DAU-001-PATCH', 'Dana Patch Test');

		const [locked] = await db
			.insert(sumberDana)
			.values({
				kodeDana: 'DAU-LOCKED',
				namaDana: 'Dana Alokasi Terkunci',
				level: 1,
				setInput: 1,
				setKabKota: 1,
				setProv: 0,
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedSumberDanaId = locked.id;

		const [unlockable] = await db
			.insert(sumberDana)
			.values({
				kodeDana: 'DAU-UNLOCKABLE',
				namaDana: 'Dana Alokasi Bisa Unlock',
				level: 1,
				setInput: 1,
				setKabKota: 1,
				setProv: 0,
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testUnlockSumberDanaId = unlockable.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdPatchId}`, {
			method: 'PATCH',
			body: JSON.stringify({ namaDana: 'Dana Alokasi Umum (Diperbarui)' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdPatchId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ namaDana: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/perencanaan/sumber-dana/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaDana: 'Dana Alokasi Umum (Diperbarui)' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update sumber dana name and tahun', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({
				namaDana: 'Dana Alokasi Umum (Diperbarui)',
				tahun: [TAHUN + 1, TAHUN + 2]
			})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.namaDana).toBe('Dana Alokasi Umum (Diperbarui)');
		expect(data.tahun).not.toContain(TAHUN);
		expect(data.tahun).toContain(TAHUN + 1);
		expect(data.tahun).toContain(TAHUN + 2);

		const list2025 = await app.request(`/perencanaan/sumber-dana?tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});
		const data2025 = (await list2025.json()) as any;
		const found2025 = data2025.items.find((i: any) => i.id === sdPatchId);
		expect(found2025).toBeUndefined();

		const list2027 = await app.request(`/perencanaan/sumber-dana?tahun=${TAHUN + 2}`, {
			method: 'GET',
			headers: authHeader
		});
		const data2027 = (await list2027.json()) as any;
		const found2027 = data2027.items.find((i: any) => i.id === sdPatchId);
		expect(found2027).toBeDefined();
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, namaDana: 'Dana Alokasi Umum (Diperbarui)' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${testLockedSumberDanaId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaDana: 'Updated Nama' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat diubah lagi');
	});

	it('should succeed updating status field on locked record (Unlock/Demote)', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${testUnlockSumberDanaId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /perencanaan/sumber-dana/:id', () => {
	let sdDeleteId = '';
	let testLockedSumberDanaId = '';

	beforeAll(async () => {
		sdDeleteId = await seedSD('DAU-001-DELETE', 'Dana Delete Test');

		const [locked] = await db
			.insert(sumberDana)
			.values({
				kodeDana: 'DAU-LOCKED-DEL',
				namaDana: 'Dana Alokasi Terkunci Delete',
				level: 1,
				setInput: 1,
				setKabKota: 1,
				setProv: 0,
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedSumberDanaId = locked.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdDeleteId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdDeleteId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id on delete', async () => {
		const fakeId = '00000000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/sumber-dana/${fakeId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should successfully delete sumber dana', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted sumber dana', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${sdDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/perencanaan/sumber-dana/${testLockedSumberDanaId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});
