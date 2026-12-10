import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import {
	rkaGiat,
	rkaGiatCapaian,
	rkaGiatHasil,
	rkaGiatOutput,
	rkaJadwal,
	tahapan
} from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_RKA_KEGIATAN } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const TAHAP_ID = '01900000-0000-7000-8000-000000000d01';
const JADWAL_ID = '01900000-0000-7000-8000-000000000d02';
const GIAT_ID = '01900000-0000-7000-8000-000000000d11';
const RKA_GIAT_ID = '01900000-0000-7000-8000-000000000d12';
const CAPAIAN_ID = '01900000-0000-7000-8000-000000000d21';
const HASIL_ID = '01900000-0000-7000-8000-000000000d31';
const OUTPUT_ID = '01900000-0000-7000-8000-000000000d41';

const validGiatPayload = {
	id: RKA_GIAT_ID,
	giatId: GIAT_ID,
	sasaran: 'Meningkatnya Kualitas Lingkungan Hidup Test',
	jadwalId: JADWAL_ID,
	sipdId: 0,
	sipdBlId: 4,
	kodeBl: '1234.4321'
};

const validCapaianPayload = {
	id: CAPAIAN_ID,
	rkaGiatId: RKA_GIAT_ID,
	tolakUkur: 'Indeks Kualitas Lingkungan Hidup',
	target: '80',
	satuan: 'Poin'
};

const validHasilPayload = {
	id: HASIL_ID,
	rkaGiatId: RKA_GIAT_ID,
	tolakUkur: 'Persentase Pengurangan Sampah',
	target: 30,
	satuan: 'Persen'
};

const validOutputPayload = {
	id: OUTPUT_ID,
	rkaGiatId: RKA_GIAT_ID,
	tolakUkur: 'Jumlah Laporan Pengawasan',
	target: '12',
	satuan: 'Dokumen'
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_rkagiat_forbidden',
		password: 'password123',
		email: 'user_sync_rkagiat_forbidden@example.com',
		name: 'Forbidden User Sync RKA Giat',
		role: 'user'
	});
	forbiddenHeader = userHeader;

	// Seed prerequisite tahapan
	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap RKA Kegiatan Sync',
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
			tahun: TAHUN_SYNC_RKA_KEGIATAN,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal RKA Kegiatan Sync',
			tahapId: TAHAP_ID,
			waktuMulai: new Date('2031-01-01'),
			waktuSelesai: new Date('2031-12-31'),
			status: STATUS.DRAFT,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/perencanaan/rka/kegiatan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validGiatPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validGiatPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync rka kegiatan data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validGiatPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(RKA_GIAT_ID);

		const saved = await db.query.rkaGiat.findFirst({ where: eq(rkaGiat.id, RKA_GIAT_ID) });
		expect(saved).toBeDefined();
		expect(saved?.sasaran).toBe('Meningkatnya Kualitas Lingkungan Hidup Test');
	});

	it('should successfully update existing rka kegiatan on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/kegiatan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{ ...validGiatPayload, sasaran: 'Meningkatnya Kualitas Lingkungan Hidup Test Updated' }
			])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaGiat.findFirst({ where: eq(rkaGiat.id, RKA_GIAT_ID) });
		expect(updated?.sasaran).toBe('Meningkatnya Kualitas Lingkungan Hidup Test Updated');
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/kegiatan/capaian', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan/capaian', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validCapaianPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan/capaian', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validCapaianPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should successfully sync capaian data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan/capaian', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validCapaianPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(CAPAIAN_ID);

		const saved = await db.query.rkaGiatCapaian.findFirst({
			where: eq(rkaGiatCapaian.id, CAPAIAN_ID)
		});
		expect(saved).toBeDefined();
		expect(saved?.tolakUkur).toBe('Indeks Kualitas Lingkungan Hidup');
	});

	it('should update capaian on conflict idempotently', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/kegiatan/capaian', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validCapaianPayload, target: '85' }])
		});
		expect(resUpdate.status).toBe(200);
		const updated = await db.query.rkaGiatCapaian.findFirst({
			where: eq(rkaGiatCapaian.id, CAPAIAN_ID)
		});
		expect(updated?.target).toBe('85');
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/kegiatan/hasil', () => {
	it('should successfully sync hasil data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan/hasil', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validHasilPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(HASIL_ID);

		const saved = await db.query.rkaGiatHasil.findFirst({ where: eq(rkaGiatHasil.id, HASIL_ID) });
		expect(saved).toBeDefined();
		expect(saved?.tolakUkur).toBe('Persentase Pengurangan Sampah');
	});

	it('should update hasil on conflict idempotently', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/kegiatan/hasil', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validHasilPayload, target: 35 }])
		});
		expect(resUpdate.status).toBe(200);
		const updated = await db.query.rkaGiatHasil.findFirst({ where: eq(rkaGiatHasil.id, HASIL_ID) });
		expect(updated?.target).toBe(35);
	});

	it('should accept decimal number/string for target and reject empty or non-numeric strings', async () => {
		const resDecimalNum = await app.request('/sipd-sync/perencanaan/rka/kegiatan/hasil', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validHasilPayload, target: 35.75 }])
		});
		expect(resDecimalNum.status).toBe(200);
		const savedNum = await db.query.rkaGiatHasil.findFirst({ where: eq(rkaGiatHasil.id, HASIL_ID) });
		expect(savedNum?.target).toBe(35.75);

		const resDecimalStr = await app.request('/sipd-sync/perencanaan/rka/kegiatan/hasil', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validHasilPayload, target: '12.5' }])
		});
		expect(resDecimalStr.status).toBe(200);
		const savedStr = await db.query.rkaGiatHasil.findFirst({ where: eq(rkaGiatHasil.id, HASIL_ID) });
		expect(savedStr?.target).toBe(12.5);

		const resEmptyStr = await app.request('/sipd-sync/perencanaan/rka/kegiatan/hasil', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validHasilPayload, target: '' }])
		});
		expect(resEmptyStr.status).toBe(400);

		const resInvalidStr = await app.request('/sipd-sync/perencanaan/rka/kegiatan/hasil', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validHasilPayload, target: 'abc' }])
		});
		expect(resInvalidStr.status).toBe(400);
	});
});

describe('PATCH /sipd-sync/perencanaan/rka/kegiatan/output', () => {
	it('should successfully sync output data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/kegiatan/output', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validOutputPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(OUTPUT_ID);

		const saved = await db.query.rkaGiatOutput.findFirst({ where: eq(rkaGiatOutput.id, OUTPUT_ID) });
		expect(saved).toBeDefined();
		expect(saved?.tolakUkur).toBe('Jumlah Laporan Pengawasan');
	});

	it('should update output on conflict idempotently', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/kegiatan/output', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validOutputPayload, target: '24' }])
		});
		expect(resUpdate.status).toBe(200);
		const updated = await db.query.rkaGiatOutput.findFirst({
			where: eq(rkaGiatOutput.id, OUTPUT_ID)
		});
		expect(updated?.target).toBe('24');
	});
});
