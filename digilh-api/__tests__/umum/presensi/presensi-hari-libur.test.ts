import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { presensiHariLibur } from '@modules/umum/presensi/presensi.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authAdmin: Record<string, string>;
let authUser: Record<string, string>;
let testHariLiburId = '';
const testTanggal = '2026-06-01';

beforeAll(async () => {
	authAdmin = await getAuthAdminHeader();
	authUser = await getAuthUserHeaderByUsername({
		username: 'testuser_hari_libur',
		password: 'password123',
		email: 'testuser_hari_libur@example.com',
		name: 'Test User Hari Libur',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');

	// Clean up if it exists
	await db.delete(presensiHariLibur).where(eq(presensiHariLibur.tanggal, testTanggal));
	await db.delete(presensiHariLibur).where(eq(presensiHariLibur.tanggal, '2026-06-02'));
	await db.delete(presensiHariLibur).where(eq(presensiHariLibur.tanggal, '2026-06-03'));
});

describe('POST /umum/presensi/hari-libur', () => {
	it('should return 401 if not authorized', async () => {
		const res = await app.request('/umum/presensi/hari-libur', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				nama: 'Hari Lahir Pancasila',
				tanggal: [testTanggal],
				tipe: 'libur_nasional'
			})
		});
		expect(res.status).toBe(401);
	});

	it('should create new hari libur successfully', async () => {
		const res = await app.request('/umum/presensi/hari-libur', {
			method: 'POST',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				nama: 'Hari Lahir Pancasila',
				tanggal: [testTanggal],
				tipe: 'libur_nasional',
				keterangan: 'Libur Nasional'
			})
		});
		expect(res.status).toBe(201);
		const json: any = await res.json();
		expect(json.id).toBeDefined();
		expect(json.nama).toBe('Hari Lahir Pancasila');
		expect(Array.isArray(json.tanggal)).toBeTrue();
		testHariLiburId = json.id;
	});

	it('should throw validation error on duplicate tanggal if database handles it (or we test unique constraint)', async () => {
		const res = await app.request('/umum/presensi/hari-libur', {
			method: 'POST',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				nama: 'Hari Lahir Pancasila Duplicate',
				tanggal: [testTanggal],
				tipe: 'libur_nasional'
			})
		});
		expect(res.status).toBe(409);
		const json: any = await res.json();
		expect(json.errorCode).toBe('DATA_ALREADY_EXISTS');
	});
});

describe('GET /umum/presensi/hari-libur', () => {
	it('should return paginated list of hari libur', async () => {
		const res = await app.request('/umum/presensi/hari-libur?limit=10&page=1', {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items).toBeDefined();
		expect(Array.isArray(json.items)).toBeTrue();
		expect(json.meta).toBeDefined();
		expect(json.meta.total).toBeGreaterThanOrEqual(1);
	});

	it('should filter list by tanggalMulai and tanggalSelesai', async () => {
		const res = await app.request(
			`/umum/presensi/hari-libur?tanggalMulai=${testTanggal}&tanggalSelesai=${testTanggal}`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items).toBeDefined();
		expect(json.items.length).toBeGreaterThanOrEqual(1);
		expect(json.items[0].tanggal).toBe(testTanggal);
	});

	it('should filter list by tahun and return all items in that year', async () => {
		const res = await app.request(`/umum/presensi/hari-libur?tahun=2026`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items).toBeDefined();
		expect(Array.isArray(json.items)).toBeTrue();
		expect(json.items.length).toBeGreaterThanOrEqual(1);
		expect(json.items.some((item: any) => item.tanggal === testTanggal)).toBeTrue();
		expect(json.meta.limit).toBe(json.items.length);
		expect(json.meta.totalPages).toBe(1);
	});
});

describe('GET /umum/presensi/hari-libur/:id', () => {
	it('should return hari libur detail', async () => {
		const res = await app.request(`/umum/presensi/hari-libur/${testHariLiburId}`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.id).toBe(testHariLiburId);
		expect(json.nama).toBe('Hari Lahir Pancasila');
		expect(Array.isArray(json.tanggal)).toBeTrue();
	});

	it('should return 404 for invalid id', async () => {
		const fakeId = '019f28b6-eace-7c3a-9ae6-f82452a7a000'; // valid uuidv7 format
		const res = await app.request(`/umum/presensi/hari-libur/${fakeId}`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/presensi/hari-libur/:id', () => {
	it('should update hari libur detail', async () => {
		const res = await app.request(`/umum/presensi/hari-libur/${testHariLiburId}`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Pancasila Day' })
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.id).toBe(testHariLiburId);
		expect(json.nama).toBe('Pancasila Day');
		expect(Array.isArray(json.tanggal)).toBeTrue();
	});

	it('should update hari libur tanggal array (adding and removing dates)', async () => {
		const res = await app.request(`/umum/presensi/hari-libur/${testHariLiburId}`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ tanggal: ['2026-06-02', '2026-06-03'] })
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.tanggal).toContain('2026-06-02');
		expect(json.tanggal).toContain('2026-06-03');
		expect(json.tanggal).not.toContain(testTanggal);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '019f28b6-eace-7c3a-9ae6-f82452a7a000'; // valid uuidv7 format
		const res = await app.request(`/umum/presensi/hari-libur/${fakeId}`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Fake Day' })
		});
		expect(res.status).toBe(404);
	});
});

describe('DELETE /umum/presensi/hari-libur/:id', () => {
	it('should return 403 for non-admin user', async () => {
		const res = await app.request(`/umum/presensi/hari-libur/${testHariLiburId}`, {
			method: 'DELETE',
			headers: authUser
		});
		// Assuming role mapping doesn't allow 'user' to delete presensi hari libur
		expect(res.status).toBe(403);
		const json: any = await res.json();
		expect(json.errorCode).toBe('FORBIDDEN');
	});

	it('should delete hari libur detail successfully', async () => {
		const res = await app.request(`/umum/presensi/hari-libur/${testHariLiburId}`, {
			method: 'DELETE',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.deleted).toBe(true);

		// Verify deletion
		const getRes = await app.request(`/umum/presensi/hari-libur/${testHariLiburId}`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(getRes.status).toBe(404);
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '019f28b6-eace-7c3a-9ae6-f82452a7a000'; // valid uuidv7 format
		const res = await app.request(`/umum/presensi/hari-libur/${fakeId}`, {
			method: 'DELETE',
			headers: authAdmin
		});
		expect(res.status).toBe(404);
	});
});
