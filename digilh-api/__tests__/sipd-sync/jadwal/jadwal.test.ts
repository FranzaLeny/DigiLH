import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rkaJadwal, tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../helpers/auth-helper';
import { TAHUN_SYNC_JADWAL } from '../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const TAHAP_ID = '01900000-0000-7000-8000-000000000200';
const JADWAL_ID_1 = '01900000-0000-7000-8000-000000000201';
const JADWAL_ID_2 = '01900000-0000-7000-8000-000000000202';

const validPayload1 = {
	id: JADWAL_ID_1,
	tahun: TAHUN_SYNC_JADWAL,
	isPerubahan: 0,
	geserKhusus: 0,
	namaSubTahap: 'Penyusunan RKA Test',
	namaTahap: 'Tahap Test Sync',
	tahapId: TAHAP_ID,
	waktuMulai: '2031-01-01T00:00:00.000Z',
	waktuSelesai: '2031-12-31T23:59:59.000Z',
	sipdId: 101,
	status: STATUS.ACTIVE
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_jadwal_forbidden',
		password: 'password123',
		email: 'user_sync_jadwal_forbidden@example.com',
		name: 'Forbidden User Sync Jadwal',
		role: 'user'
	});
	forbiddenHeader = userHeader;

	// Seed prerequisite tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap Test Sync',
			status: STATUS.ACTIVE,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/jadwal', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/jadwal', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload1])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/jadwal', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validPayload1])
		});
		expect(res.status).toBe(403);
	});

	// it('should return empty array', async () => {
	// 	const res = await findManyRkaPendapatanForLaporan({});
	// 	expect(res).toBeArray();
	// 	expect(res).toHaveLength(0);
	// });
	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/jadwal', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should return 400 when sending invalid year (< 2020 or > 2035)', async () => {
		const res = await app.request('/sipd-sync/jadwal', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload1, tahun: 2019 }])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync jadwal without penatausahaan (isPeta = false)', async () => {
		const res = await app.request('/sipd-sync/jadwal', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload1])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(JADWAL_ID_1);

		// Verify database
		const saved = await db.query.rkaJadwal.findFirst({ where: eq(rkaJadwal.id, JADWAL_ID_1) });
		expect(saved).toBeDefined();
		expect(saved?.namaSubTahap).toBe('Penyusunan RKA Test');
		expect(saved?.sipdId).toBe(101);
		expect(saved?.isSipd).toBe(1);
	});

	it('should successfully sync jadwal with penatausahaan (isPeta = true)', async () => {
		const res = await app.request('/sipd-sync/jadwal', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{
					id: JADWAL_ID_2,
					tahun: TAHUN_SYNC_JADWAL,
					isPerubahan: 0,
					geserKhusus: 0,
					namaSubTahap: 'Penatausahaan Test',
					namaTahap: 'Tahap Test Sync',
					tahapId: TAHAP_ID,
					waktuMulai: '2031-01-01T00:00:00.000Z',
					waktuSelesai: '2031-12-31T23:59:59.000Z',
					sipdId: 102,
					status: STATUS.DRAFT,
					sipdJadwalPenatausahaanId: 999,
					sipdJadwalPenatausahaan: 'Jadwal Peta SIPD'
				}
			])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(JADWAL_ID_2);

		const saved = await db.query.rkaJadwal.findFirst({ where: eq(rkaJadwal.id, JADWAL_ID_2) });
		expect(saved?.sipdJadwalPenatausahaanId).toBe(999);
	});

	it('should successfully update existing jadwal on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/jadwal', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload1, sipdId: 199, status: STATUS.ACTIVE }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaJadwal.findFirst({ where: eq(rkaJadwal.id, JADWAL_ID_1) });
		expect(updated?.sipdId).toBe(199);
	});

	it('should correctly handle mixed batch with both penatausahaan and non-penatausahaan items', async () => {
		const newWaktuMulai = '2031-06-01T00:00:00.000Z';
		const resMixed = await app.request('/sipd-sync/jadwal', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{ ...validPayload1, waktuMulai: newWaktuMulai, status: STATUS.FINALIZED },
				{
					id: JADWAL_ID_2,
					tahun: TAHUN_SYNC_JADWAL,
					isPerubahan: 0,
					geserKhusus: 0,
					namaSubTahap: 'Penatausahaan Test',
					namaTahap: 'Tahap Test Sync',
					tahapId: TAHAP_ID,
					waktuMulai: '2031-01-01T00:00:00.000Z',
					waktuSelesai: '2031-12-31T23:59:59.000Z',
					sipdId: 102,
					status: STATUS.DRAFT,
					sipdJadwalPenatausahaanId: 1000,
					sipdJadwalPenatausahaan: 'Jadwal Peta Mixed'
				}
			])
		});
		expect(resMixed.status).toBe(200);

		const saved = await db.query.rkaJadwal.findFirst({ where: eq(rkaJadwal.id, JADWAL_ID_2) });
		expect(saved?.sipdJadwalPenatausahaanId).toBe(1000);
	});
});
