import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import {
	rkaJadwal,
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatLabel,
	rkaSubGiatLokasi,
	rkaSubGiatOutput,
	rkaSubGiatTag,
	tahapan
} from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_RKA_SUB_GIAT } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const DAERAH_ID = '00000000-0000-7000-8000-000000000001';
const TAHAP_ID = '01900000-0000-7000-8000-000000000e01';
const JADWAL_ID = '01900000-0000-7000-8000-000000000e02';
const RKA_SUB_GIAT_ID = '01900000-0000-7000-8000-000000000e11';
const DANA_ID = '01900000-0000-7000-8000-000000000e21';
const LABEL_ID = '01900000-0000-7000-8000-000000000e31';
const LOKASI_ID = '01900000-0000-7000-8000-000000000e41';
const OUTPUT_ID = '01900000-0000-7000-8000-000000000e51';
const TAG_ID = '01900000-0000-7000-8000-000000000e61';

const FAKE_UUID = '01900000-0000-7000-8000-000000000eff';

const validSubGiatPayload = {
	id: RKA_SUB_GIAT_ID,
	kodeSubGiat: '1.02.01.2.01.0001',
	namaSubGiat: 'Pengelolaan Kebersihan Lingkungan Test',
	waktuAwal: 1,
	waktuAkhir: 12,
	pagu: 50000000,
	daerahId: DAERAH_ID,
	bidurId: FAKE_UUID,
	skpdId: FAKE_UUID,
	subSkpdId: FAKE_UUID,
	programId: FAKE_UUID,
	giatId: FAKE_UUID,
	subGiatId: FAKE_UUID,
	rkaGiatId: FAKE_UUID,
	rkaSkpdId: FAKE_UUID,
	jadwalId: JADWAL_ID,
	kodeUrusan: '1',
	namaUrusan: 'Urusan Lingkungan Test',
	kodeBidur: '1.02',
	namaBidur: 'Bidang Lingkungan Test',
	kodeSkpd: '1.02.0.00.0.00.01.0000',
	namaSkpd: 'Dinas Lingkungan Hidup Test',
	kodeProgram: '1.02.01',
	namaProgram: 'Program Lingkungan Test',
	kodeGiat: '1.02.01.2.01',
	namaGiat: 'Kegiatan Pengelolaan Test',
	kodeSbl: '1.02.01.2.01.0001.5.2'
};

const validDanaPayload = {
	id: DANA_ID,
	nama: 'Dana Alokasi Umum Test',
	kode: 'DAU',
	pagu: 50000000,
	rkaSubGiatId: RKA_SUB_GIAT_ID,
	sumberDanaId: FAKE_UUID,
	sipdId: 0,
	sipdSumberDanaId: 0
};

const validLabelPayload = {
	id: LABEL_ID,
	rkaSubGiatId: RKA_SUB_GIAT_ID,
	namaLabelPusat: 'Prioritas Nasional Test'
};

const validLokasiPayload = {
	id: LOKASI_ID,
	rkaSubGiatId: RKA_SUB_GIAT_ID,
	namaKabKota: 'Kota Kupang'
};

const validOutputPayload = {
	id: OUTPUT_ID,
	rkaSubGiatId: RKA_SUB_GIAT_ID,
	tolakUkur: 'Tersedianya Sarana Kebersihan',
	target: '10',
	satuan: 'Unit'
};

const validTagPayload = { id: TAG_ID, rkaSubGiatId: RKA_SUB_GIAT_ID, tag: 'Kebersihan' };

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_rkasubgiat_forbidden',
		password: 'password123',
		email: 'user_sync_rkasubgiat_forbidden@example.com',
		name: 'Forbidden User Sync RKA Sub Giat',
		role: 'user'
	});
	forbiddenHeader = userHeader;

	// Seed prerequisite tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap RKA Sub Kegiatan Sync',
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
			tahun: TAHUN_SYNC_RKA_SUB_GIAT,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal RKA Sub Kegiatan Sync',
			tahapId: TAHAP_ID,
			waktuMulai: new Date('2031-01-01'),
			waktuSelesai: new Date('2031-12-31'),
			status: STATUS.DRAFT,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/perencanaan/rka/sub-kegiatan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validSubGiatPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validSubGiatPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync rka sub kegiatan data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validSubGiatPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(RKA_SUB_GIAT_ID);

		const saved = await db.query.rkaSubGiat.findFirst({ where: eq(rkaSubGiat.id, RKA_SUB_GIAT_ID) });
		expect(saved).toBeDefined();
		expect(saved?.namaSubGiat).toBe('Pengelolaan Kebersihan Lingkungan Test');
	});

	it('should successfully update existing rka sub kegiatan on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{ ...validSubGiatPayload, namaSubGiat: 'Pengelolaan Kebersihan Lingkungan Test Updated' }
			])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaSubGiat.findFirst({
			where: eq(rkaSubGiat.id, RKA_SUB_GIAT_ID)
		});
		expect(updated?.namaSubGiat).toBe('Pengelolaan Kebersihan Lingkungan Test Updated');
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/dana', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/dana', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validDanaPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should successfully sync dana data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/dana', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validDanaPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(DANA_ID);

		const saved = await db.query.rkaSubGiatDana.findFirst({ where: eq(rkaSubGiatDana.id, DANA_ID) });
		expect(saved).toBeDefined();
		expect(saved?.nama).toBe('Dana Alokasi Umum Test');
	});

	it('should update dana on conflict idempotently', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/dana', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validDanaPayload, pagu: 75000000 }])
		});
		expect(resUpdate.status).toBe(200);
		const updated = await db.query.rkaSubGiatDana.findFirst({
			where: eq(rkaSubGiatDana.id, DANA_ID)
		});
		expect(updated?.pagu).toBe(75000000);
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/label', () => {
	it('should successfully sync label data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/label', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validLabelPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(LABEL_ID);

		const saved = await db.query.rkaSubGiatLabel.findFirst({
			where: eq(rkaSubGiatLabel.id, LABEL_ID)
		});
		expect(saved?.namaLabelPusat).toBe('Prioritas Nasional Test');
	});

	it('should update label on conflict idempotently', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/label', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validLabelPayload, namaLabelPusat: 'Prioritas Nasional Updated' }])
		});
		expect(resUpdate.status).toBe(200);
		const updated = await db.query.rkaSubGiatLabel.findFirst({
			where: eq(rkaSubGiatLabel.id, LABEL_ID)
		});
		expect(updated?.namaLabelPusat).toBe('Prioritas Nasional Updated');
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/lokasi', () => {
	it('should successfully sync lokasi data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/lokasi', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validLokasiPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(LOKASI_ID);

		const saved = await db.query.rkaSubGiatLokasi.findFirst({
			where: eq(rkaSubGiatLokasi.id, LOKASI_ID)
		});
		expect(saved?.namaKabKota).toBe('Kota Kupang');
	});

	it('should update lokasi on conflict idempotently', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/lokasi', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validLokasiPayload, namaKabKota: 'Kabupaten Kupang' }])
		});
		expect(resUpdate.status).toBe(200);
		const updated = await db.query.rkaSubGiatLokasi.findFirst({
			where: eq(rkaSubGiatLokasi.id, LOKASI_ID)
		});
		expect(updated?.namaKabKota).toBe('Kabupaten Kupang');
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/output', () => {
	it('should successfully sync output data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/output', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validOutputPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(OUTPUT_ID);

		const saved = await db.query.rkaSubGiatOutput.findFirst({
			where: eq(rkaSubGiatOutput.id, OUTPUT_ID)
		});
		expect(saved?.tolakUkur).toBe('Tersedianya Sarana Kebersihan');
	});

	it('should update output on conflict idempotently', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/output', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validOutputPayload, target: '15' }])
		});
		expect(resUpdate.status).toBe(200);
		const updated = await db.query.rkaSubGiatOutput.findFirst({
			where: eq(rkaSubGiatOutput.id, OUTPUT_ID)
		});
		expect(updated?.target).toBe('15');
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/tag', () => {
	it('should successfully sync tag data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/tag', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validTagPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(TAG_ID);

		const saved = await db.query.rkaSubGiatTag.findFirst({ where: eq(rkaSubGiatTag.id, TAG_ID) });
		expect(saved?.tag).toBe('Kebersihan');
	});

	it('should update tag on conflict idempotently', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/tag', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validTagPayload, tag: 'Sanitasi' }])
		});
		expect(resUpdate.status).toBe(200);
		const updated = await db.query.rkaSubGiatTag.findFirst({ where: eq(rkaSubGiatTag.id, TAG_ID) });
		expect(updated?.tag).toBe('Sanitasi');
	});
});
