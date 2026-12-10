import { beforeAll, describe, expect, it } from 'bun:test';

import { and, eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rakSkpd, rkaJadwal, tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_RAK_SKPD } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;

const DAERAH_ID = '00000000-0000-7000-8000-000000000001';
const SKPD_ID = '01900000-0000-7000-8000-000000001501';
const TAHAP_ID = '01900000-0000-7000-8000-000000001502';
const JADWAL_ID = '01900000-0000-7000-8000-000000001503';

const validPayload = {
	daerahId: DAERAH_ID,
	skpdId: SKPD_ID,
	jadwalId: JADWAL_ID,
	kodeSkpd: '1.05.0.00.0.00.01.0000',
	namaSkpd: 'Dinas Lingkungan Hidup Test Sync',
	nilai: 500000000,
	nilaiRak: 500000000,
	status: 1,
	tahun: TAHUN_SYNC_RAK_SKPD
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();

	// Seed tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap RAK SKPD Sync',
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
			tahun: TAHUN_SYNC_RAK_SKPD,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal RAK SKPD Sync',
			tahapId: TAHAP_ID,
			waktuMulai: new Date('2031-01-01'),
			waktuSelesai: new Date('2031-12-31'),
			status: STATUS.DRAFT,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/keuangan/rak-skpd', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/keuangan/rak-skpd', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/keuangan/rak-skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync rak skpd data', async () => {
		const res = await app.request('/sipd-sync/keuangan/rak-skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();

		const saved = await db.query.rakSkpd.findFirst({
			where: and(eq(rakSkpd.skpdId, SKPD_ID), eq(rakSkpd.jadwalId, JADWAL_ID))
		});
		expect(saved).toBeDefined();
		expect(saved?.namaSkpd).toBe('Dinas Lingkungan Hidup Test Sync');
		expect(saved?.nilai).toBe(500000000);
	});

	it('should successfully update existing rak skpd on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/keuangan/rak-skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, nilai: 600000000 }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rakSkpd.findFirst({
			where: and(eq(rakSkpd.skpdId, SKPD_ID), eq(rakSkpd.jadwalId, JADWAL_ID))
		});
		expect(updated?.nilai).toBe(600000000);
	});
});
