import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rkaJadwal, rkaSkpd, rkaSkpdKepala, skpd, tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_RKA_SKPD } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const DAERAH_ID = '00000000-0000-7000-8000-000000000001';
const SKPD_ID = '01900000-0000-7000-8000-000000000c01';
const TAHAP_ID = '01900000-0000-7000-8000-000000000c02';
const JADWAL_ID = '01900000-0000-7000-8000-000000000c03';
const RKA_SKPD_ID = '01900000-0000-7000-8000-000000000c11';
const KEPALA_ID = '01900000-0000-7000-8000-000000000c21';

const validSkpdPayload = {
	id: RKA_SKPD_ID,
	tahun: TAHUN_SYNC_RKA_SKPD,
	daerahId: DAERAH_ID,
	skpdId: SKPD_ID,
	unitId: SKPD_ID,
	batasanPagu: 100000000,
	jadwalId: JADWAL_ID
};

const validKepalaPayload = {
	id: KEPALA_ID,
	rkaSkpdId: RKA_SKPD_ID,
	skpdId: SKPD_ID,
	jabatanKepalaSkpd: 'Kepala Dinas',
	namaKepalaSkpd: 'Budi Santoso',
	nipKepalaSkpd: '197501012000011001'
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_rkaskpd_forbidden',
		password: 'password123',
		email: 'user_sync_rkaskpd_forbidden@example.com',
		name: 'Forbidden User Sync RKA SKPD',
		role: 'user'
	});
	forbiddenHeader = userHeader;

	// Seed prerequisite skpd
	await db
		.insert(skpd)
		.values({
			id: SKPD_ID,
			kode: '1.02.0.00.0.00.01.0000',
			nama: 'Dinas Kesehatan Test Sync',
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();

	// Seed prerequisite tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap RKA SKPD Sync',
			status: STATUS.ACTIVE,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();

	// Seed prerequisite jadwal
	await db
		.insert(rkaJadwal)
		.values({
			id: JADWAL_ID,
			tahun: TAHUN_SYNC_RKA_SKPD,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal RKA SKPD Sync',
			tahapId: TAHAP_ID,
			waktuMulai: new Date('2031-01-01'),
			waktuSelesai: new Date('2031-12-31'),
			status: STATUS.DRAFT,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/perencanaan/rka/skpd', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/skpd', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validSkpdPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/skpd', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validSkpdPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync rka skpd data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validSkpdPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(RKA_SKPD_ID);

		const saved = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, RKA_SKPD_ID) });
		expect(saved).toBeDefined();
		expect(saved?.batasanPagu).toBe(100000000);
	});

	it('should successfully update existing rka skpd on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validSkpdPayload, batasanPagu: 150000000 }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, RKA_SKPD_ID) });
		expect(updated?.batasanPagu).toBe(150000000);
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/skpd/kepala', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/skpd/kepala', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validKepalaPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/skpd/kepala', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validKepalaPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/skpd/kepala', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync rka skpd kepala data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/skpd/kepala', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validKepalaPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(KEPALA_ID);

		const saved = await db.query.rkaSkpdKepala.findFirst({ where: eq(rkaSkpdKepala.id, KEPALA_ID) });
		expect(saved).toBeDefined();
		expect(saved?.namaKepalaSkpd).toBe('Budi Santoso');
	});

	it('should successfully update existing rka skpd kepala on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/skpd/kepala', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validKepalaPayload, namaKepalaSkpd: 'Budi Santoso M.Si' }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaSkpdKepala.findFirst({
			where: eq(rkaSkpdKepala.id, KEPALA_ID)
		});
		expect(updated?.namaKepalaSkpd).toBe('Budi Santoso M.Si');
	});
});
