import { beforeAll, describe, expect, it } from 'bun:test';

import { and, eq } from 'drizzle-orm';

import { db } from '@core/lib/db';
import { spj } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_SPJ } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;

const SKPD_ID = '01900000-0000-7000-8000-000000001701';

const validPayload = {
	skpdId: SKPD_ID,
	tahun: TAHUN_SYNC_SPJ,
	uraian: 'Belanja Alat Tulis Kantor SPJ Test Sync',
	kode: '5.1.02.01.01.0024',
	kodeUrut: '1.05.02.2.01.0001.5.1.02.01.01.0024',
	kodeSubSkpd: '1.05.0.00.0.00.01.0000',
	kodeSubGiat: '1.05.02.2.01.0001',
	pagu: 12000000,
	anggaran: [
		1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000,
		1000000
	],
	sisa: [
		1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000, 1000000,
		1000000
	],
	realisasi: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	lsGaji: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	lsLain: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	upGuTu: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	realisasiTotal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	lsGajiTotal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	lsLainTotal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	upGuTuTotal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
});

describe('PATCH /sipd-sync/keuangan/spj', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/keuangan/spj', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/keuangan/spj', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync spj data', async () => {
		const res = await app.request('/sipd-sync/keuangan/spj', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result.length).toBe(1);
		expect(result[0].id).toBeDefined();

		const saved = await db.query.spj.findFirst({
			where: and(
				eq(spj.tahun, TAHUN_SYNC_SPJ),
				eq(spj.skpdId, SKPD_ID),
				eq(spj.kodeUrut, '1.05.02.2.01.0001.5.1.02.01.01.0024')
			)
		});
		expect(saved).toBeDefined();
		expect(saved?.uraian).toBe('Belanja Alat Tulis Kantor SPJ Test Sync');
		expect(saved?.pagu).toBe(12000000);
	});

	it('should successfully update existing spj data on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/keuangan/spj', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{ ...validPayload, pagu: 15000000, uraian: 'Belanja Alat Tulis Kantor SPJ Test Sync Updated' }
			])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.spj.findFirst({
			where: and(
				eq(spj.tahun, TAHUN_SYNC_SPJ),
				eq(spj.skpdId, SKPD_ID),
				eq(spj.kodeUrut, '1.05.02.2.01.0001.5.1.02.01.01.0024')
			)
		});
		expect(updated?.pagu).toBe(15000000);
		expect(updated?.uraian).toBe('Belanja Alat Tulis Kantor SPJ Test Sync Updated');
	});
});
