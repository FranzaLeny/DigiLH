import { beforeAll, describe, expect, it } from 'bun:test';

import { and, eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rak, rkaJadwal, tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_RAK } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;

const DAERAH_ID = '00000000-0000-7000-8000-000000000001';
const TAHAP_ID = '01900000-0000-7000-8000-000000001602';
const JADWAL_ID = '01900000-0000-7000-8000-000000001603';
const SKPD_ID = '01900000-0000-7000-8000-000000001604';
const SUB_SKPD_ID = '01900000-0000-7000-8000-000000001605';
const SUB_GIAT_ID = '01900000-0000-7000-8000-000000001606';
const RKA_SUB_GIAT_ID = '01900000-0000-7000-8000-000000001607';
const RKA_SUB_GIAT_AKTIF_ID = '01900000-0000-7000-8000-000000001608';
const AKUN_ID = '01900000-0000-7000-8000-000000001609';

const validPayload = {
	tahun: TAHUN_SYNC_RAK,
	daerahId: DAERAH_ID,
	sipdId: 101,
	sipdAkunId: 201,
	kodeAkun: '5.1.02.01.01.0024',
	kodeUrusan: '1',
	kodeBidangUrusan: '1.05',
	kodeGiat: '1.05.02',
	kodeProgram: '1.05.01',
	kodeSkpd: '1.05.0.00.0.00.01.0000',
	kodeSubGiat: '1.05.02.2.01.0001',
	kodeSubSkpd: '1.05.0.00.0.00.01.0000',
	namaAkun: 'Belanja Alat Tulis Kantor Sync',
	namaUrusan: 'URUSAN PEMERINTAHAN WAJIB',
	namaBidangUrusan: 'URUSAN PEMERINTAHAN BIDANG LINGKUNGAN HIDUP',
	namaGiat: 'PROGRAM PENYELENGGARAAN LINGKUNGAN HIDUP',
	namaProgram: 'PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH',
	namaSkpd: 'Dinas Lingkungan Hidup Test Sync',
	namaSubGiat: 'Penyusunan Rencana Anggaran Test Sync',
	namaSubSkpd: 'Dinas Lingkungan Hidup Test Sync',
	nilai: 25000000,
	nilaiRak: 25000000,
	rak: [
		2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2000000, 2500000,
		2500000
	],
	skpdId: SKPD_ID,
	subSkpdId: SUB_SKPD_ID,
	subGiatId: SUB_GIAT_ID,
	rkaSubGiatId: RKA_SUB_GIAT_ID,
	rkaSubGiatAktifId: RKA_SUB_GIAT_AKTIF_ID,
	jadwalId: JADWAL_ID,
	akunId: AKUN_ID
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();

	// Seed tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap RAK Sync',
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
			tahun: TAHUN_SYNC_RAK,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal RAK Sync',
			tahapId: TAHAP_ID,
			waktuMulai: new Date('2031-01-01'),
			waktuSelesai: new Date('2031-12-31'),
			status: STATUS.DRAFT,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/keuangan/rak', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/keuangan/rak', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/keuangan/rak', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync rak data', async () => {
		const res = await app.request('/sipd-sync/keuangan/rak', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeDefined();
		expect(result.id).toBeDefined();

		const saved = await db.query.rak.findFirst({
			where: and(
				eq(rak.jadwalId, JADWAL_ID),
				eq(rak.rkaSubGiatId, RKA_SUB_GIAT_ID),
				eq(rak.kodeAkun, '5.1.02.01.01.0024')
			)
		});
		expect(saved).toBeDefined();
		expect(saved?.namaAkun).toBe('Belanja Alat Tulis Kantor Sync');
		expect(saved?.nilai).toBe(25000000);
	});

	it('should successfully update existing rak data on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/keuangan/rak', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, nilai: 30000000, nilaiRak: 30000000 }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rak.findFirst({
			where: and(
				eq(rak.jadwalId, JADWAL_ID),
				eq(rak.rkaSubGiatId, RKA_SUB_GIAT_ID),
				eq(rak.kodeAkun, '5.1.02.01.01.0024')
			)
		});
		expect(updated?.nilai).toBe(30000000);
	});
});
