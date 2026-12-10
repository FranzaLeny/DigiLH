import { beforeAll, describe, expect, it } from 'bun:test';

import { and, eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { dpaRegister, rkaJadwal, tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_DPA_REGISTER } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;

const DAERAH_ID = '00000000-0000-7000-8000-000000000001';
const SKPD_ID = '01900000-0000-7000-8000-000000001401';
const TAHAP_ID = '01900000-0000-7000-8000-000000001402';
const JADWAL_ID = '01900000-0000-7000-8000-000000001403';

const validPayload = {
	sipdJadwalId: 101,
	sipdDaerahId: 1,
	sipdSkpdId: 1001,
	jadwalId: JADWAL_ID,
	skpdId: SKPD_ID,
	daerahId: DAERAH_ID,
	nomorDpa: 'DPA/A.1/1.02.01/001/2031'
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();

	// Seed tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap DPA Register Sync',
			status: STATUS.ACTIVE,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();

	// Seed jadwal
	await db
		.insert(rkaJadwal)
		.values({
			id: JADWAL_ID,
			tahun: TAHUN_SYNC_DPA_REGISTER,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal DPA Register Sync',
			tahapId: TAHAP_ID,
			waktuMulai: new Date('2031-01-01'),
			waktuSelesai: new Date('2031-12-31'),
			status: STATUS.DRAFT,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/keuangan/dpa-register', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/keuangan/dpa-register', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/keuangan/dpa-register', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync dpa register data', async () => {
		const res = await app.request('/sipd-sync/keuangan/dpa-register', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();

		const saved = await db.query.dpaRegister.findFirst({
			where: and(eq(dpaRegister.skpdId, SKPD_ID), eq(dpaRegister.jadwalId, JADWAL_ID))
		});
		expect(saved).toBeDefined();
		expect(saved?.nomorDpa).toBe('DPA/A.1/1.02.01/001/2031');
	});

	it('should successfully update existing dpa register on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/keuangan/dpa-register', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, nomorDpa: 'DPA/A.1/1.02.01/001/2031-REV' }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.dpaRegister.findFirst({
			where: and(eq(dpaRegister.skpdId, SKPD_ID), eq(dpaRegister.jadwalId, JADWAL_ID))
		});
		expect(updated?.nomorDpa).toBe('DPA/A.1/1.02.01/001/2031-REV');
	});
});
