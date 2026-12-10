import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun, rkaJadwal, rkaPendapatan, rkaSkpd, skpd, tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_PENDAPATAN } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const DAERAH_ID = '00000000-0000-7000-8000-000000000001';
const SKPD_ID = '01900000-0000-7000-8000-000000001301';
const TAHAP_ID = '01900000-0000-7000-8000-000000001302';
const JADWAL_ID = '01900000-0000-7000-8000-000000001303';
const RKA_SKPD_ID = '01900000-0000-7000-8000-000000001304';
const AKUN_ID = '01900000-0000-7000-8000-000000001305';
const PENDAPATAN_ID = '01900000-0000-7000-8000-000000001311';

const validPayload = {
	id: PENDAPATAN_ID,
	tahun: TAHUN_SYNC_PENDAPATAN,
	daerahId: DAERAH_ID,
	unitId: SKPD_ID,
	skpdId: SKPD_ID,
	rkaSkpdId: RKA_SKPD_ID,
	akunId: AKUN_ID,
	uraian: 'Pendapatan Retribusi Daerah Test',
	satuan: 'Rupiah',
	koefisien: '1 Tahun',
	volume: 1,
	nilai: 50000000,
	total: 50000000,
	jadwalId: JADWAL_ID,
	sipdId: 0
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_pendapatan_forbidden',
		password: 'password123',
		email: 'user_sync_pendapatan_forbidden@example.com',
		name: 'Forbidden User Sync Pendapatan',
		role: 'user'
	});
	forbiddenHeader = userHeader;

	// Seed skpd
	await db
		.insert(skpd)
		.values({
			id: SKPD_ID,
			kode: '1.04.0.00.0.00.01.0000',
			nama: 'Dinas Pendapatan Test',
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();

	// Seed tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap Pendapatan Sync',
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
			tahun: TAHUN_SYNC_PENDAPATAN,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Pendapatan Sync',
			tahapId: TAHAP_ID,
			waktuMulai: new Date('2031-01-01'),
			waktuSelesai: new Date('2031-12-31'),
			status: STATUS.DRAFT,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();

	// Seed rkaSkpd
	await db
		.insert(rkaSkpd)
		.values({
			id: RKA_SKPD_ID,
			tahun: TAHUN_SYNC_PENDAPATAN,
			daerahId: DAERAH_ID,
			skpdId: SKPD_ID,
			unitId: SKPD_ID,
			jadwalId: JADWAL_ID,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();

	// Seed akun
	await db
		.insert(akun)
		.values({
			id: AKUN_ID,
			kodeAkun: '4.1.02.01.01.0001',
			namaAkun: 'Retribusi Pelayanan Persampahan Test',
			level: 6,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/perencanaan/rka/pendapatan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/pendapatan', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/pendapatan', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/pendapatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync pendapatan data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/pendapatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(PENDAPATAN_ID);

		const saved = await db.query.rkaPendapatan.findFirst({
			where: eq(rkaPendapatan.id, PENDAPATAN_ID)
		});
		expect(saved).toBeDefined();
		expect(saved?.uraian).toBe('Pendapatan Retribusi Daerah Test');
		expect(saved?.total).toBe(50000000);
	});

	it('should successfully update existing pendapatan on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/pendapatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, total: 65000000 }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaPendapatan.findFirst({
			where: eq(rkaPendapatan.id, PENDAPATAN_ID)
		});
		expect(updated?.total).toBe(65000000);
	});

	it('should return 400 when sipdId is float or out of int32 range', async () => {
		const resFloat = await app.request('/sipd-sync/perencanaan/rka/pendapatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, sipdId: 12.5 }])
		});
		expect(resFloat.status).toBe(400);

		const resOverflow = await app.request('/sipd-sync/perencanaan/rka/pendapatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, sipdId: 2147483648 }])
		});
		expect(resOverflow.status).toBe(400);
	});
});
