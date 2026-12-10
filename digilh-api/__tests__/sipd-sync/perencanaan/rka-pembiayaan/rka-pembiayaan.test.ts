import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun, rkaJadwal, rkaPembiayaan, rkaSkpd, skpd, tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_PEMBIAYAAN } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const DAERAH_ID = '00000000-0000-7000-8000-000000000001';
const SKPD_ID = '01900000-0000-7000-8000-000000001201';
const TAHAP_ID = '01900000-0000-7000-8000-000000001202';
const JADWAL_ID = '01900000-0000-7000-8000-000000001203';
const RKA_SKPD_ID = '01900000-0000-7000-8000-000000001204';
const AKUN_ID = '01900000-0000-7000-8000-000000001205';
const PEMBIAYAAN_ID = '01900000-0000-7000-8000-000000001211';

const validPayload = {
	id: PEMBIAYAAN_ID,
	tahun: TAHUN_SYNC_PEMBIAYAAN,
	daerahId: DAERAH_ID,
	akunId: AKUN_ID,
	uraian: 'Sisa Lebih Perhitungan Anggaran Tahun Sebelumnya Test',
	satuan: 'Rupiah',
	volume: 1,
	nilai: 100000000,
	total: 100000000,
	unitId: SKPD_ID,
	skpdId: SKPD_ID,
	rkaSkpdId: RKA_SKPD_ID,
	jadwalId: JADWAL_ID,
	sipdId: 0,
	sipdDaerahId: 0,
	sipdUnitId: 0,
	sipdSkpdId: 0,
	sipdJadwalId: 0,
	sipdAkunId: 0
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_pembiayaan_forbidden',
		password: 'password123',
		email: 'user_sync_pembiayaan_forbidden@example.com',
		name: 'Forbidden User Sync Pembiayaan',
		role: 'user'
	});
	forbiddenHeader = userHeader;

	// Seed skpd
	await db
		.insert(skpd)
		.values({
			id: SKPD_ID,
			kode: '1.03.0.00.0.00.01.0000',
			nama: 'Badan Pengelola Keuangan Test',
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();

	// Seed tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap Pembiayaan Sync',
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
			tahun: TAHUN_SYNC_PEMBIAYAAN,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Pembiayaan Sync',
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
			tahun: TAHUN_SYNC_PEMBIAYAAN,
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
			kodeAkun: '6.1.01.01.01.0001',
			namaAkun: 'SiLPA Test',
			level: 6,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/perencanaan/rka/pembiayaan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/pembiayaan', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/pembiayaan', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/pembiayaan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync pembiayaan data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/pembiayaan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(PEMBIAYAAN_ID);

		const saved = await db.query.rkaPembiayaan.findFirst({
			where: eq(rkaPembiayaan.id, PEMBIAYAAN_ID)
		});
		expect(saved).toBeDefined();
		expect(saved?.uraian).toBe('Sisa Lebih Perhitungan Anggaran Tahun Sebelumnya Test');
		expect(saved?.total).toBe(100000000);
	});

	it('should successfully update existing pembiayaan on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/pembiayaan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, total: 120000000 }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaPembiayaan.findFirst({
			where: eq(rkaPembiayaan.id, PEMBIAYAAN_ID)
		});
		expect(updated?.total).toBe(120000000);
	});
});
