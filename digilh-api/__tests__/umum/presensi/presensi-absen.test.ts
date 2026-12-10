import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { presensiAbsen } from '@modules/umum/presensi/presensi.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authAdmin: Record<string, string>;
let authUser: Record<string, string>;
let authPegawai: Record<string, string>;
let testAbsenId = '';
let testSkpdId = '';
let testPegawaiId = '';
let testPegawaiNip = '';
const testTanggal = '2026-06-05';

beforeAll(async () => {
	authAdmin = await getAuthAdminHeader();
	authUser = await getAuthUserHeaderByUsername({
		username: 'testuser_absen',
		password: 'password123',
		email: 'testuser_absen@example.com',
		name: 'Test User Absen',
		role: 'pegawai'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	const adminUserId = adminUser.id;

	const uniq = crypto.randomUUID().split('-')[0];

	// Create test SKPD
	const [newSkpd] = await db
		.insert(skpd)
		.values({
			kode: `SKPD-TEST-KETIDAKHADIRAN-${uniq}`,
			nama: 'SKPD Test Absen',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSkpdId = newSkpd.id;

	// Create test Pegawai
	const [newPegawai] = await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: newSkpd.nama,
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Test Absen',
			namaTanpaGelar: 'Pegawai Test Absen',
			jenisPegawai: 'PPPK',
			nip: `absen_${uniq}`,
			status: STATUS.ACTIVE,
			isAsn: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testPegawaiId = newPegawai.id;
	testPegawaiNip = newPegawai.nip!;

	authPegawai = await getAuthUserHeaderByUsername({
		username: testPegawaiNip,
		password: 'password123',
		email: `pegawai_self_${uniq}@example.com`,
		name: 'Pegawai Self',
		role: 'pegawai'
	});

	// Clean up if it exists
	await db.delete(presensiAbsen).where(eq(presensiAbsen.pegawaiId, testPegawaiId));
});

describe('POST /umum/presensi/absen', () => {
	it('should return 401 if not authorized', async () => {
		const res = await app.request('/umum/presensi/absen', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ pegawaiId: testPegawaiId, tanggal: [testTanggal], tipe: 'cuti' })
		});
		expect(res.status).toBe(401);
	});

	it('should create new absen successfully', async () => {
		const res = await app.request('/umum/presensi/absen', {
			method: 'POST',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				pegawaiId: testPegawaiId,
				tanggal: [testTanggal],
				tipe: 'cuti',
				keterangan: 'Cuti Tahunan'
			})
		});
		expect(res.status).toBe(201);
		const json: any = await res.json();
		expect(json.id).toBeDefined();
		expect(json.tipe).toBe('cuti');
		expect(json.pegawaiId).toBe(testPegawaiId);
		expect(Array.isArray(json.tanggal)).toBeTrue();
		testAbsenId = json.id;
	});

	it('should throw validation error on duplicate tanggal for same pegawai', async () => {
		const res = await app.request('/umum/presensi/absen', {
			method: 'POST',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ pegawaiId: testPegawaiId, tanggal: [testTanggal], tipe: 'sakit' })
		});
		// Testing the db unique constraint or application level check
		expect(res.status).toBe(409);
		const json: any = await res.json();
		expect(json.errorCode).toBe('DATA_ALREADY_EXISTS');
	});
});

describe('GET /umum/presensi/absen', () => {
	it('should return paginated list of absen', async () => {
		const res = await app.request('/umum/presensi/absen?limit=10&page=1', {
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

	it('should filter list by tanggalMulai, tanggalSelesai and pegawaiId', async () => {
		const res = await app.request(
			`/umum/presensi/absen?pegawaiId=${testPegawaiId}&tanggalMulai=${testTanggal}&tanggalSelesai=${testTanggal}`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items).toBeDefined();
		expect(json.items.length).toBeGreaterThanOrEqual(1);
		expect(json.items[0].tanggal).toBe(testTanggal);
		expect(json.items[0].pegawaiId).toBe(testPegawaiId);
	});

	it('should filter list by single tanggal', async () => {
		const res = await app.request(
			`/umum/presensi/absen?pegawaiId=${testPegawaiId}&tanggal=${testTanggal}`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items).toBeDefined();
		expect(json.items.length).toBeGreaterThanOrEqual(1);
		expect(json.items[0].tanggal).toBe(testTanggal);
	});

	it('should filter list by skpdId and tipe, and use authUser to cover nip branch', async () => {
		const res = await app.request(`/umum/presensi/absen?skpdId=${testSkpdId}&tipe=sakit`, {
			method: 'GET',
			headers: authUser
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items).toBeDefined();
		expect(Array.isArray(json.items)).toBeTrue();
	});
});

describe('GET /umum/presensi/absen/:id', () => {
	it('should return absen detail', async () => {
		const res = await app.request(`/umum/presensi/absen/${testAbsenId}`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.id).toBe(testAbsenId);
		expect(json.tipe).toBe('cuti');
		expect(Array.isArray(json.tanggal)).toBeTrue();
	});

	it('should return 403 if non-admin tries to access other peoples data', async () => {
		const res = await app.request(`/umum/presensi/absen/${testAbsenId}`, {
			method: 'GET',
			headers: authUser
		});
		expect(res.status).toBe(403);
	});

	it('should return 200 if pegawai accesses their own data', async () => {
		const res = await app.request(`/umum/presensi/absen/${testAbsenId}`, {
			method: 'GET',
			headers: authPegawai
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.id).toBe(testAbsenId);
		expect(Array.isArray(json.tanggal)).toBeTrue();
	});

	it('should return 404 for invalid id', async () => {
		const fakeId = '019f28b6-eace-7c3a-9ae6-f82452a7a000'; // valid uuidv7 format
		const res = await app.request(`/umum/presensi/absen/${fakeId}`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /umum/presensi/absen/:id', () => {
	let patchAbsenId = '';
	const patchTanggal = '2026-06-06';

	beforeAll(async () => {
		// Create absen with PENDING status using authUser
		const res = await app.request('/umum/presensi/absen', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify({ pegawaiId: testPegawaiId, tanggal: [patchTanggal], tipe: 'cuti' })
		});
		const json: any = await res.json();
		patchAbsenId = json.id;
	});

	it('should return 400 if updating status and other fields together', async () => {
		const res = await app.request(`/umum/presensi/absen/${patchAbsenId}`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.APPROVED, tipe: 'sakit' })
		});
		expect(res.status).toBe(400);
		const json: any = await res.json();
		// Hono zValidator hook custom error format check

		expect(json.formErrors[0]).toContain('status');
	});

	it('should update absen field successfully', async () => {
		const res = await app.request(`/umum/presensi/absen/${patchAbsenId}`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ tipe: 'sakit' })
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.tipe).toBe('sakit');
	});

	it('should update absen tanggal array (adding and removing dates)', async () => {
		const res = await app.request(`/umum/presensi/absen/${patchAbsenId}`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ tanggal: ['2026-06-07', '2026-06-08'] })
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.tanggal).toContain('2026-06-07');
		expect(json.tanggal).toContain('2026-06-08');
		expect(json.tanggal).not.toContain(patchTanggal);
	});

	it('should update absen status successfully', async () => {
		const res = await app.request(`/umum/presensi/absen/${patchAbsenId}`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.APPROVED })
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.status).toBe(STATUS.APPROVED);
	});

	it('should return 422 if trying to update when status is already APPROVED', async () => {
		const res = await app.request(`/umum/presensi/absen/${patchAbsenId}`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ tipe: 'cuti' })
		});
		expect(res.status).toBe(422);
		const json: any = await res.json();
		expect(json.message).toContain('Data dengan status Disetujui tidak dapat diubah lagi');
	});
});

describe('DELETE /umum/presensi/absen/:id', () => {
	it('should return 403 for non-admin user', async () => {
		const res = await app.request(`/umum/presensi/absen/${testAbsenId}`, {
			method: 'DELETE',
			headers: authUser
		});
		expect(res.status).toBe(403);
	});

	it('should delete absen detail successfully', async () => {
		const res = await app.request(`/umum/presensi/absen/${testAbsenId}`, {
			method: 'DELETE',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.deleted).toBe(true);

		// Verify deletion
		const getRes = await app.request(`/umum/presensi/absen/${testAbsenId}`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(getRes.status).toBe(404);
	});

	it('should return 404 when deleting non-existent id', async () => {
		const fakeId = '019f28b6-eace-7c3a-9ae6-f82452a7a000'; // valid uuidv7 format
		const res = await app.request(`/umum/presensi/absen/${fakeId}`, {
			method: 'DELETE',
			headers: authAdmin
		});
		expect(res.status).toBe(404);
	});
});

describe('GET /umum/presensi/absen/pegawai', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/presensi/absen/pegawai', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully get list of absen for pegawai (unpaginated)', async () => {
		// First seed an absen
		await app.request('/umum/presensi/absen', {
			method: 'POST',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				pegawaiId: testPegawaiId,
				tanggal: ['2026-08-10', '2026-08-11'],
				tipe: 'cuti',
				keterangan: 'Libur Cuti'
			})
		});

		const res = await app.request('/umum/presensi/absen/pegawai?bulan=8&tahun=2026', {
			method: 'GET',
			headers: authPegawai
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items).toBeDefined();
		expect(json.items.length).toBeGreaterThan(0);
		expect(json.items[0].tipe).toBe('cuti');
	});

	it('should work with only tahun', async () => {
		const res = await app.request('/umum/presensi/absen/pegawai?tahun=2026', {
			method: 'GET',
			headers: authPegawai
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items.length).toBeGreaterThan(0);
	});

	it('should work with only bulan (defaulting to current year)', async () => {
		const res = await app.request('/umum/presensi/absen/pegawai?bulan=8', {
			method: 'GET',
			headers: authPegawai
		});
		expect(res.status).toBe(200);
	});
});
