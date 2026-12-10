import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import {
	mapStandarHargaAkun,
	standarHarga
} from '@modules/perencanaan/standar-harga/standar-harga.schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../helpers/auth-helper';
import { TAHUN_STANDAR_HARGA } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_STANDAR_HARGA;
let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let adminUserId = '';
let testAkunId1 = '';
let testAkunId2 = '';

const seedSH = async (
	kodeKelStandarHarga: string,
	kodeStandarHarga: string,
	namaStandarHarga: string
) => {
	const [row] = await db
		.insert(standarHarga)
		.values({
			harga: 150000,
			kelompok: 1,
			kodeKelStandarHarga,
			kodeStandarHarga,
			namaKelStandarHarga: 'Belanja ATK',
			namaStandarHarga,
			nilaiTkdn: 80,
			satuan: 'Rim',
			tahun: TAHUN,
			tipeStandarHarga: 'SSH',
			isPdn: 1,
			isSipd: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	await db.insert(mapStandarHargaAkun).values({ standarHargaId: row.id, akunId: testAkunId1 });

	return row.id;
};

beforeAll(async () => {
	const { header: authAdminHeader, user: signedInAdmin } = await getSignedAdminUser();
	const { header } = await getSignedUserRole({
		username: 'testuser_forbidden_sharga',
		password: 'password123',
		email: 'testuser_forbidden_sharga@example.com',
		name: 'Test User Forbidden Standar Harga',
		role: 'user'
	});
	authHeader = authAdminHeader;
	adminUserId = signedInAdmin.id;
	userHeader = header;

	// Seed 2 akun untuk relasi standar harga (digunakan di lebih dari 1 describe)
	const [seededAkun1] = await db
		.insert(akun)
		.values({
			kodeAkun: '5.1.02.01.0001',
			namaAkun: 'Akun Uji Coba Standar Harga 1',
			level: 5,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testAkunId1 = seededAkun1.id;

	const [seededAkun2] = await db
		.insert(akun)
		.values({
			kodeAkun: '5.1.02.01.0002',
			namaAkun: 'Akun Uji Coba Standar Harga 2',
			level: 5,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testAkunId2 = seededAkun2.id;
});

describe('POST /perencanaan/standar-harga', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/perencanaan/standar-harga', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				harga: 150000,
				kelompok: 1,
				kodeKelStandarHarga: 'SSH-01',
				kodeStandarHarga: 'SSH-01-010',
				namaKelStandarHarga: 'Belanja ATK',
				namaStandarHarga: 'Kertas A4 70gsm',
				nilaiTkdn: 80,
				satuan: 'Rim',
				tahun: TAHUN,
				tipeStandarHarga: 'SSH',
				isPdn: 1,
				isSipd: 0,
				akunId: [testAkunId1]
			})
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/perencanaan/standar-harga', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({
				harga: 150000,
				kelompok: 1,
				kodeKelStandarHarga: 'SSH-01',
				kodeStandarHarga: 'SSH-01-010',
				namaKelStandarHarga: 'Belanja ATK',
				namaStandarHarga: 'Kertas A4 70gsm',
				nilaiTkdn: 80,
				satuan: 'Rim',
				tahun: TAHUN,
				tipeStandarHarga: 'SSH',
				isPdn: 1,
				isSipd: 0,
				akunId: [testAkunId1]
			})
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a new standar harga with akun mapping', async () => {
		const payload = {
			harga: 150000,
			kelompok: 1,
			kodeKelStandarHarga: 'SSH-01',
			kodeStandarHarga: 'SSH-01-011',
			namaKelStandarHarga: 'Belanja ATK',
			namaStandarHarga: 'Kertas A4 70gsm POST',
			nilaiTkdn: 80,
			satuan: 'Rim',
			tahun: TAHUN,
			tipeStandarHarga: 'SSH',
			isPdn: 1,
			isSipd: 0,
			akunId: [testAkunId1]
		};

		const res = await app.request('/perencanaan/standar-harga', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;

		expect(data).toHaveProperty('id');
		expect(data.namaStandarHarga).toBe(payload.namaStandarHarga);
		expect(data.akun).toBeArray();
		expect(data.akun.length).toBe(1);
		expect(data.akun[0].id).toBe(testAkunId1);
	});

	it('should successfully create without akunId', async () => {
		const payload = {
			harga: 200000,
			kelompok: 1,
			kodeKelStandarHarga: 'SSH-01',
			kodeStandarHarga: 'SSH-01-012',
			namaKelStandarHarga: 'Belanja ATK',
			namaStandarHarga: 'Kertas F4 80gsm POST',
			nilaiTkdn: 90,
			satuan: 'Rim',
			tahun: TAHUN,
			tipeStandarHarga: 'SSH',
			isPdn: 1,
			isSipd: 0
		};

		const res = await app.request('/perencanaan/standar-harga', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.namaStandarHarga).toBe(payload.namaStandarHarga);
		expect(data.akun.length).toBe(0);

		// Clean up created record immediately
		await app.request(`/perencanaan/standar-harga/${data.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
	});
});

describe('GET /perencanaan/standar-harga', () => {
	beforeAll(async () => {
		await seedSH('SSH-01', 'SSH-01-100', 'Kertas A4 Get List Test');
	});

	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/standar-harga', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list standar harga', async () => {
		const res = await app.request('/perencanaan/standar-harga', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/standar-harga', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with search parameter', async () => {
		const res = await app.request(
			`/perencanaan/standar-harga?search=Kertas A4 Get List Test&tahun=${TAHUN}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with search parameter matching spek', async () => {
		const resCreate = await app.request('/perencanaan/standar-harga', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				harga: 15000,
				kelompok: 1,
				kodeKelStandarHarga: 'SSH-SPEK',
				kodeStandarHarga: 'SSH-SPEK-001',
				namaKelStandarHarga: 'Kelompok Spek',
				namaStandarHarga: 'Item Pencarian Spek',
				nilaiTkdn: 100,
				satuan: 'Unit',
				tahun: TAHUN,
				tipeStandarHarga: 'SSH',
				isPdn: 1,
				isSipd: 0,
				akunId: [testAkunId1],
				spek: 'SpekUnikCari123'
			})
		});
		expect(resCreate.status).toBe(201);
		const created = (await resCreate.json()) as any;

		const resSearch = await app.request(
			`/perencanaan/standar-harga?search=SpekUnikCari123&tahun=${TAHUN}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resSearch.status).toBe(200);
		const dataSearch = (await resSearch.json()) as any;
		expect(dataSearch.items.some((item: { id: string }) => item.id === created.id)).toBe(true);

		await app.request(`/perencanaan/standar-harga/${created.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/perencanaan/standar-harga?sort=-namaStandarHarga', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with tahun filter', async () => {
		const res = await app.request(`/perencanaan/standar-harga?tahun=${TAHUN}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with kelompok filter', async () => {
		const res = await app.request('/perencanaan/standar-harga?kelompok=1', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with tipeStandarHarga filter', async () => {
		const res = await app.request('/perencanaan/standar-harga?tipeStandarHarga=SSH', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with akunId filter', async () => {
		const res = await app.request(`/perencanaan/standar-harga?akunId=${testAkunId1}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
	});

	it('should list with kodeKelStandarHarga and kodeStandarHarga filters', async () => {
		const res = await app.request(
			'/perencanaan/standar-harga?kodeStandarHarga=SSH-01-100&kodeKelStandarHarga=SSH-01',
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
	});
});

describe('GET /perencanaan/standar-harga/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/perencanaan/standar-harga/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count standar harga', async () => {
		const res = await app.request('/perencanaan/standar-harga/count', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/perencanaan/standar-harga/count', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});

	it('should count with akunId filter', async () => {
		const res = await app.request(`/perencanaan/standar-harga/count?akunId=${testAkunId1}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should count with kodeKelStandarHarga and kodeStandarHarga filters', async () => {
		const res = await app.request(
			'/perencanaan/standar-harga/count?kodeStandarHarga=SSH-01-100&kodeKelStandarHarga=SSH-01',
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
	});
});

describe('GET /perencanaan/standar-harga/:id', () => {
	let shGetId = '';

	beforeAll(async () => {
		shGetId = await seedSH('SSH-01', 'SSH-01-001', 'Kertas A4 Get Test');
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shGetId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shGetId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return standar harga detail with relations', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shGetId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(shGetId);
		expect(data).toHaveProperty('createdBy');
		expect(data.createdBy).toHaveProperty('name');
		expect(data.createdBy).toHaveProperty('username');
		expect(data).toHaveProperty('akun');
		expect(data.akun).toBeArray();
		expect(data.akun.length).toBe(1);
		expect(data.akun[0].id).toBe(testAkunId1);
		expect(data.akun[0]).toHaveProperty('namaAkun');
		expect(data.akun[0].namaAkun).toBe('Akun Uji Coba Standar Harga 1');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '00000000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/standar-harga/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/standar-harga/:id', () => {
	let shPatchId = '';
	let testLockedStandarHargaId = '';
	let testUnlockStandarHargaId = '';

	beforeAll(async () => {
		shPatchId = await seedSH('SSH-01', 'SSH-01-002', 'Kertas A4 Patch Test');

		const [locked] = await db
			.insert(standarHarga)
			.values({
				harga: 350000,
				kelompok: 1,
				kodeKelStandarHarga: 'SSH-02',
				kodeStandarHarga: 'SSH-02-999',
				namaKelStandarHarga: 'Belanja Jasa',
				namaStandarHarga: 'Jasa Konsultasi Terkunci',
				nilaiTkdn: 0,
				satuan: 'Orang/Hari',
				tahun: TAHUN,
				tipeStandarHarga: 'SBU',
				isPdn: 1,
				isSipd: 0,
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedStandarHargaId = locked.id;

		const [unlockable] = await db
			.insert(standarHarga)
			.values({
				harga: 400000,
				kelompok: 1,
				kodeKelStandarHarga: 'SSH-02',
				kodeStandarHarga: 'SSH-02-998',
				namaKelStandarHarga: 'Belanja Jasa',
				namaStandarHarga: 'Jasa Konsultasi Bisa Unlock',
				nilaiTkdn: 0,
				satuan: 'Orang/Hari',
				tahun: TAHUN,
				tipeStandarHarga: 'SBU',
				isPdn: 1,
				isSipd: 0,
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testUnlockStandarHargaId = unlockable.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shPatchId}`, {
			method: 'PATCH',
			body: JSON.stringify({ namaStandarHarga: 'Kertas A4 80gsm' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shPatchId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ namaStandarHarga: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/perencanaan/standar-harga/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaStandarHarga: 'Kertas A4 80gsm' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update standar harga name', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaStandarHarga: 'Kertas A4 80gsm' })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.namaStandarHarga).toBe('Kertas A4 80gsm');
	});

	it('should successfully update akunId mapping', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ akunId: [testAkunId2] })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.akun.length).toBe(1);
		expect(data.akun[0].id).toBe(testAkunId2);
		expect(data.akun[0].namaAkun).toBe('Akun Uji Coba Standar Harga 2');
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shPatchId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, namaStandarHarga: 'Kertas A4 80gsm' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on locked record', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${testLockedStandarHargaId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaStandarHarga: 'Updated Nama' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat diubah lagi');
	});

	it('should succeed updating status field on locked record (Unlock/Demote)', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${testUnlockStandarHargaId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /perencanaan/standar-harga/:id', () => {
	let shDeleteId = '';
	let testLockedStandarHargaId = '';

	beforeAll(async () => {
		shDeleteId = await seedSH('SSH-01', 'SSH-01-003', 'Kertas A4 Delete Test');

		const [locked] = await db
			.insert(standarHarga)
			.values({
				harga: 350000,
				kelompok: 1,
				kodeKelStandarHarga: 'SSH-02',
				kodeStandarHarga: 'SSH-02-997',
				namaKelStandarHarga: 'Belanja Jasa',
				namaStandarHarga: 'Jasa Konsultasi Terkunci Delete',
				nilaiTkdn: 0,
				satuan: 'Orang/Hari',
				tahun: TAHUN,
				tipeStandarHarga: 'SBU',
				isPdn: 1,
				isSipd: 0,
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		testLockedStandarHargaId = locked.id;
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shDeleteId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shDeleteId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id on delete', async () => {
		const fakeId = '00000000-0000-0000-0000-000000000000';
		const res = await app.request(`/perencanaan/standar-harga/${fakeId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should successfully delete standar harga', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted standar harga', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${shDeleteId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting locked record', async () => {
		const res = await app.request(`/perencanaan/standar-harga/${testLockedStandarHargaId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
		expect(data.message).toBe('Data dengan status Aktif tidak dapat dihapus lagi');
	});
});
