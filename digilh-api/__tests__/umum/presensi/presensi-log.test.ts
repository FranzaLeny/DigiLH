import { beforeAll, describe, expect, it, mock } from 'bun:test';

let mockSignatureResult = true;
mock.module('@core/lib/cripto', () => ({ verifyPayloadSignature: () => mockSignatureResult }));

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { apikey, user } from '@modules/sistem/auth/auth.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { presensiPegawai, presensiPengaturan } from '@modules/umum/presensi/presensi.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import {
	getAuthAdminHeader,
	getAuthUserHeaderByUsername,
	getSignedUserRole
} from '../../helpers/auth-helper';

let authAdmin: Record<string, string>;
let authUser: Record<string, string>;
let testSkpdId = '';
let testPengaturanActiveId = '';
let testPengaturanInactiveId = '';
let testPegawaiId = '';

beforeAll(async () => {
	authAdmin = await getAuthAdminHeader();

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found');

	const uniq = crypto.randomUUID().split('-')[0];
	// Create test SKPD
	const [newSkpd] = await db
		.insert(skpd)
		.values({
			kode: `SKPD-TEST-LOG-${uniq}`,
			nama: 'SKPD Test Presensi Log',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testSkpdId = newSkpd.id;

	// Create Inactive Pengaturan (for fallback test)
	const [inactivePengaturan] = await db
		.insert(presensiPengaturan)
		.values({
			skpdId: testSkpdId,
			latitude: '-6.20',
			longitude: '106.81',
			radius: 100,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			status: STATUS.INACTIVE,
			tanggalMulai: '2025-01-01',
			tanggalBerakhir: '2025-12-31', // Already expired
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testPengaturanInactiveId = inactivePengaturan.id;

	// Create Active Pengaturan (current)
	const [activePengaturan] = await db
		.insert(presensiPengaturan)
		.values({
			skpdId: testSkpdId,
			latitude: '-6.20',
			longitude: '106.81',
			radius: 100,
			jamMasuk: '08:00:00',
			jamPulang: '16:00:00',
			jamIstirahatMulai: '12:00:00',
			jamIstirahatSelesai: '13:00:00',
			status: STATUS.ACTIVE,
			tanggalMulai: '2026-01-01', // Valid for year 2026+
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testPengaturanActiveId = activePengaturan.id;

	// Seed Pegawai for the user
	const [newPegawai] = await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: newSkpd.nama,
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Test Log',
			namaTanpaGelar: 'Pegawai Test Log',
			jenisPegawai: 'PNS',
			nip: '444444444',
			status: STATUS.ACTIVE,
			isAsn: 1,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testPegawaiId = newPegawai.id;

	// Snapshot to Active Pengaturan
	await db
		.insert(presensiPegawai)
		.values({
			pengaturanId: testPengaturanActiveId,
			pegawaiId: testPegawaiId,
			nomorUrut: 1,
			jenisPegawai: 'PNS',
			jenisKelamin: 'L',
			nama: 'Pegawai Test Log',
			nip: '444444444'
		});

	// User auth
	const signedUser = await getSignedUserRole({
		username: 'user_presensi_log',
		password: 'password123',
		email: 'user_presensi_log@example.com',
		name: 'User Presensi Log',
		role: 'user'
	});
	authUser = signedUser.header;

	// Link pegawaiId to user
	await db.update(user).set({ username: newPegawai.nip }).where(eq(user.id, signedUser.user.id));

	// Seed API Key for logs
	await db
		.insert(apikey)
		.values({
			id: '01931320-94e8-71e8-a1e4-399583a65499',
			referenceId: signedUser.user.id,
			key: 'test_api_key',
			createdAt: new Date(),
			updatedAt: new Date(),
			metadata: '{}'
		});
});

describe('POST /umum/presensi/log', () => {
	it('should submit log with valid Pengaturan', async () => {
		const payload = {
			logs: [
				{
					id: '01931320-94e8-71e8-a1e4-399583a65491',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-01',
					tipe: 'masuk',
					waktu: '2026-05-01T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				},
				{
					id: '01931320-94e8-71e8-a1e4-399583a65502',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-04-30', // Before pengaturan starts
					tipe: 'masuk',
					waktu: '2026-04-30T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				},
				{
					id: '01931320-94e8-71e8-a1e4-399583a65503',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-05',
					tipe: 'masuk',
					waktu: '2026-05-05T07:15:00Z',
					latitude: '-6.100000', // Out of radius
					longitude: '106.900000',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'test-signature',
			apiKeyId: '01931320-94e8-71e8-a1e4-399583a65499'
		};

		const res = await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.synced.length).toBe(3);
		expect(json.unSyncedIds.length).toBe(0);
	});

	it('should return unSyncedIds if pegawai is cuti/sakit on that date', async () => {
		// 1. Create absen using admin auth
		await app.request('/umum/presensi/absen', {
			method: 'POST',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ pegawaiId: testPegawaiId, tanggal: ['2026-05-10'], tipe: 'cuti' })
		});

		// 2. Submit log on '2026-05-10'
		const payload = {
			logs: [
				{
					id: '01931320-94e8-71e8-a1e4-399583a65494',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-10',
					tipe: 'masuk',
					waktu: '2026-05-10T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'test-signature',
			apiKeyId: '01931320-94e8-71e8-a1e4-399583a65499'
		};

		const res = await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.synced.length).toBe(0);
		expect(json.unSyncedIds).toContain('01931320-94e8-71e8-a1e4-399583a65494');
	});

	it('should submit log with inactive Pengaturan and resolve to active automatically', async () => {
		const logId = '01931320-94e8-71e8-a1e4-399583a65492';
		const payload = {
			logs: [
				{
					id: logId,
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanInactiveId, // Old ID sent by mobile
					tanggal: '2026-05-02', // Date in 2026 (when active Pengaturan is running)
					tipe: 'masuk',
					waktu: '2026-05-02T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'test-signature',
			apiKeyId: '01931320-94e8-71e8-a1e4-399583a65499'
		};

		const res = await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);

		// Verify that the log was resolved and saved using the Active ID
		const listRes = await app.request(
			`/umum/presensi/log?skpdId=${testSkpdId}&pegawaiId=${testPegawaiId}&tanggal=2026-05-02`,
			{ method: 'GET', headers: authAdmin }
		);
		const listJson: any = await listRes.json();
		const resolvedLog = listJson.items.find((l: any) => l.id === logId);
		expect(resolvedLog).toBeDefined();
		expect(resolvedLog.pengaturanId).toBe(testPengaturanActiveId); // Must be active ID
	});

	it('should calculate Haversine distance correctly (isLuarRadius)', async () => {
		const payload = {
			logs: [
				{
					id: '01931320-94e8-71e8-a1e4-399583a65493',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-03',
					tipe: 'masuk',
					waktu: '2026-05-03T07:15:00Z',
					// Far away coordinates (Jakarta vs maybe Bandung)
					latitude: '-6.914744',
					longitude: '107.609810',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'test-signature',
			apiKeyId: '01931320-94e8-71e8-a1e4-399583a65499'
		};

		await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});

		// Verify isLuarRadius is true
		const listRes = await app.request(
			`/umum/presensi/log?skpdId=${testSkpdId}&pegawaiId=${testPegawaiId}&tanggal=2026-05-03`,
			{ method: 'GET', headers: authAdmin }
		);
		const listJson: any = await listRes.json();
		const farLog = listJson.items.find((l: any) => l.id === payload.logs[0].id);

		expect(farLog).toBeDefined();
		expect(farLog.isLuarRadius).toBe(1);
	});
});

describe('PATCH /umum/presensi/log/:id/verifikasi', () => {
	it('should verify (approve) log as admin', async () => {
		// First submit a log
		const logId = '01931320-94e8-71e8-a1e4-399583a65494';
		const payload = {
			logs: [
				{
					id: logId,
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-04',
					tipe: 'masuk',
					waktu: '2026-05-04T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'test-signature',
			apiKeyId: '01931320-94e8-71e8-a1e4-399583a65499'
		};

		await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});

		// Admin verifies it
		const verifyPayload = {
			status: 2 // 2 = Approved
		};

		const res = await app.request(`/umum/presensi/log/${logId}/verifikasi`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify(verifyPayload)
		});

		expect(res.status).toBe(200);

		// Verify status
		const listRes = await app.request(
			`/umum/presensi/log?skpdId=${testSkpdId}&pegawaiId=${testPegawaiId}&tanggal=2026-05-04`,
			{ method: 'GET', headers: authAdmin }
		);
		const listJson: any = await listRes.json();
		const log = listJson.items.find((l: any) => l.id === logId);
		expect(log.status).toBe(2); // 2 = Approved
	});

	it('should return 404 when log id is not found for verification', async () => {
		const nonExistentId = '01930000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/presensi/log/${nonExistentId}/verifikasi`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: 2 })
		});
		expect(res.status).toBe(404);
		const json: any = await res.json();
		expect(json.errorCode).toBe('NOT_FOUND');
	});
});

describe('POST /umum/presensi/log', () => {
	it('should return 422 for INVALID_SIGNATURE', async () => {
		mockSignatureResult = false; // Force signature failure
		const payload = {
			logs: [
				{
					id: '01931320-94e8-71e8-a1e4-399583a65494',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-10',
					tipe: 'masuk',
					waktu: '2026-05-10T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'invalid',
			apiKeyId: '01931320-94e8-71e8-a1e4-399583a65499'
		};
		const res = await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});
		expect(res.status).toBe(422);
		const json: any = await res.json();
		expect(json.errorCode).toBe('INVALID_SIGNATURE');

		mockSignatureResult = true; // Restore
	});

	it('should return 422 for API_KEY_NOT_FOUND', async () => {
		const payload = {
			logs: [
				{
					id: '01931320-94e8-71e8-a1e4-399583a65494',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-10',
					tipe: 'masuk',
					waktu: '2026-05-10T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'valid',
			apiKeyId: crypto.randomUUID() // Not in DB
		};
		const res = await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});
		expect(res.status).toBe(422);
		const json: any = await res.json();
		expect(json.errorCode).toBe('API_KEY_NOT_FOUND');
	});
});

describe('GET /umum/presensi/log', () => {
	it('should list logs with date range filter', async () => {
		const res = await app.request(
			`/umum/presensi/log?tanggalMulai=2026-05-01&tanggalSelesai=2026-05-31`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(Object.keys(json).sort()).toEqual(['items', 'meta']);
	});

	it('should list logs with only tanggalMulai filter', async () => {
		const res = await app.request(
			`/umum/presensi/log?tanggalMulai=2026-05-01&tanggalSelesai=2026-05-01`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(200);
	});

	it('should filter logs with status=0 (STATUS.DRAFT)', async () => {
		const res = await app.request(
			`/umum/presensi/log?tanggalMulai=2026-05-01&tanggalSelesai=2026-05-31&status=0`,
			{ method: 'GET', headers: authAdmin }
		);
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items.every((item: any) => item.status === 0)).toBe(true);
	});
});

describe('DELETE /umum/presensi/log/:id/verifikasi', () => {
	it('should revoke log verification', async () => {
		const logId = '01931320-94e8-71e8-a1e4-399583a65494';
		const res = await app.request(`/umum/presensi/log/${logId}/verifikasi`, {
			method: 'DELETE',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
	});

	it('should return 404 when log id is not found for revoking verification', async () => {
		const nonExistentId = '01930000-0000-7000-8000-000000000000';
		const res = await app.request(`/umum/presensi/log/${nonExistentId}/verifikasi`, {
			method: 'DELETE',
			headers: authAdmin
		});
		expect(res.status).toBe(404);
		const json: any = await res.json();
		expect(json.errorCode).toBe('NOT_FOUND');
	});
});

describe('DELETE /umum/presensi/log/:id', () => {
	it('should fail to remove approved log', async () => {
		// Verify it again first
		await app.request(`/umum/presensi/log/01931320-94e8-71e8-a1e4-399583a65494/verifikasi`, {
			method: 'PATCH',
			headers: { ...authAdmin, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: 11 })
		});

		const res = await app.request(`/umum/presensi/log/01931320-94e8-71e8-a1e4-399583a65494`, {
			method: 'DELETE',
			headers: authAdmin
		});
		expect(res.status).toBe(422);
		const json: any = await res.json();
		expect(json.errorCode).toBe('DATA_LOCKED');
	});
});

describe('GET /umum/presensi/log/:id', () => {
	it('should get detail log by id', async () => {
		const res = await app.request(`/umum/presensi/log/01931320-94e8-71e8-a1e4-399583a65494`, {
			method: 'GET',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
	});
});

describe('POST /umum/presensi/log', () => {
	it('should return empty sync when logs is empty', async () => {
		const payload = {
			logs: [],
			signature: 'test-signature',
			apiKeyId: '01931320-94e8-71e8-a1e4-399583a65499'
		};
		const res = await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.synced.length).toBe(0);
	});

	it('should ignore log if pegawaiId mismatches current user', async () => {
		const logId = '01931320-94e8-71e8-a1e4-399583a65499';
		const payload = {
			logs: [
				{
					id: logId,
					pegawaiId: '01931320-94e8-71e8-a1e4-399583a65499', // mismatch
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-05',
					tipe: 'masuk',
					waktu: '2026-05-05T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'test-signature',
			apiKeyId: '01931320-94e8-71e8-a1e4-399583a65499'
		};

		const res = await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...authUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.synced.length).toBe(0); // Should be ignored
	});

	it('should return empty sync if user has no nip linked to pegawai', async () => {
		// Create a user with a valid API key, but no pegawai link
		const noPegawaiUser = await getAuthUserHeaderByUsername({
			username: 'nopegawaiuser99',
			password: 'password123',
			email: 'no_pegawai99@example.com',
			name: 'No Pegawai User',
			role: 'user'
		});

		const userRecord = await db.query.user.findFirst({
			where: eq(user.email, 'no_pegawai99@example.com')
		});

		// Create API key for this user
		const apiKeyId = '01931320-94e8-71e8-a1e4-399583a65500';
		await db
			.insert(apikey)
			.values({
				id: apiKeyId,
				referenceId: userRecord!.id,
				key: 'test_api_key_2',
				createdAt: new Date(),
				updatedAt: new Date(),
				metadata: '{}'
			});

		const payload = {
			logs: [
				{
					id: '01931320-94e8-71e8-a1e4-399583a65500',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-01',
					tipe: 'masuk',
					waktu: '2026-05-01T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				},
				{
					id: '01931320-94e8-71e8-a1e4-399583a65501',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-02',
					tipe: 'pulang',
					waktu: '2026-05-02T17:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				},
				{
					id: '01931320-94e8-71e8-a1e4-399583a65502',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-04-30', // Before pengaturan starts
					tipe: 'masuk',
					waktu: '2026-04-30T07:15:00Z',
					latitude: '-6.200000',
					longitude: '106.810000',
					deviceId: 'DEVICE-123'
				},
				{
					id: '01931320-94e8-71e8-a1e4-399583a65503',
					pegawaiId: testPegawaiId,
					pengaturanId: testPengaturanActiveId,
					tanggal: '2026-05-03',
					tipe: 'masuk',
					waktu: '2026-05-03T07:15:00Z',
					latitude: '-6.100000', // Out of radius
					longitude: '106.900000',
					deviceId: 'DEVICE-123'
				}
			],
			signature: 'test-signature',
			apiKeyId: apiKeyId
		};

		const res = await app.request('/umum/presensi/log', {
			method: 'POST',
			headers: { ...noPegawaiUser, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.synced.length).toBe(0);
	});
});

describe('DELETE /umum/presensi/log/:id (Success)', () => {
	it('should succeed to remove pending log', async () => {
		const res = await app.request(`/umum/presensi/log/01931320-94e8-71e8-a1e4-399583a65503`, {
			method: 'DELETE',
			headers: authAdmin
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.deleted).toBe(true);
	});
});
