import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaPembiayaan } from '@modules/perencanaan/rka-pembiayaan/rka-pembiayaan.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../helpers/auth-helper';
import { TAHUN_RKA_PEMBIAYAAN } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_RKA_PEMBIAYAAN;
let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;
let adminUserId = '';
let skpdId = '';
let draftJadwalId = '';
let activeJadwalId = '';
let draftRkaSkpdId = '';
let activeRkaSkpdId = '';
let expiredJadwalId = '';
let expiredRkaSkpdId = '';
let expiredPembiayaanId = '';
let testAkunId = '';

const seedPembiayaan = async (uraian: string, jid: string, rskpdId: string) => {
	const [row] = await db
		.insert(rkaPembiayaan)
		.values({
			tahun: TAHUN,
			daerahId: jid,
			akunId: testAkunId,
			unitId: skpdId,
			skpdId: skpdId,
			rkaSkpdId: rskpdId,
			uraian,
			volume: 1,
			satuan: 'Kegiatan',
			koefisien: '1 Kegiatan',
			nilai: 25000000,
			total: 25000000,
			jadwalId: jid,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	return row.id;
};

beforeAll(async () => {
	const { header, user } = await getSignedAdminUser();
	const { header: forbidHeader } = await getSignedUserRole({
		username: 'user_pembiayaan_test',
		password: 'password123',
		email: 'user_pembiayaan_test@example.com',
		name: 'Forbidden User Pembiayaan',
		role: 'admin_pengaduan'
	});
	adminHeader = header;
	forbiddenHeader = forbidHeader;
	adminUserId = user.id;

	// Seed tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Tahap Pembiayaan Test',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	// Seed SKPD
	const [skpdRow] = await db
		.insert(skpd)
		.values({
			kode: '3.03.03.TEST',
			nama: 'SKPD Test Pembiayaan',
			isSkpd: 1,
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	skpdId = skpdRow.id;

	// Seed Jadwals (Draft, Active)
	const [draftJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Draft Pembiayaan',
			tahapId: tahap.id,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.DRAFT,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	draftJadwalId = draftJadwal.id;

	const [activeJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Active Pembiayaan',
			tahapId: tahap.id,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	activeJadwalId = activeJadwal.id;

	// Seed RkaSkpds
	const [draftRkaSkpd] = await db
		.insert(rkaSkpd)
		.values({
			tahun: TAHUN,
			daerahId: draftJadwal.id,
			skpdId: skpdId,
			unitId: skpdId,
			batasanPagu: 100000000,
			jadwalId: draftJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	draftRkaSkpdId = draftRkaSkpd.id;

	const [activeRkaSkpd] = await db
		.insert(rkaSkpd)
		.values({
			tahun: TAHUN,
			daerahId: activeJadwal.id,
			skpdId: skpdId,
			unitId: skpdId,
			batasanPagu: 200000000,
			jadwalId: activeJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	activeRkaSkpdId = activeRkaSkpd.id;

	// Seed Akun
	const [akunRow] = await db
		.insert(akun)
		.values({
			kodeAkun: '6.1.01.01.0001.TEST',
			namaAkun: 'Pencairan Dana Cadangan Test',
			level: 5,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testAkunId = akunRow.id;

	const [expiredJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN + 1,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Expired Pembiayaan',
			tahapId: tahap.id,
			waktuMulai: new Date(Date.now() - 7200000),
			waktuSelesai: new Date(Date.now() - 3600000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	expiredJadwalId = expiredJadwal.id;

	const [expiredRkaSkpd] = await db
		.insert(rkaSkpd)
		.values({
			tahun: TAHUN + 1,
			daerahId: expiredJadwal.id,
			skpdId: skpdId,
			unitId: skpdId,
			batasanPagu: 200000000,
			jadwalId: expiredJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	expiredRkaSkpdId = expiredRkaSkpd.id;

	expiredPembiayaanId = await seedPembiayaan(
		'Expired Pembiayaan Test',
		expiredJadwalId,
		expiredRkaSkpdId
	);
});

describe('GET /perencanaan/rka/pembiayaan', () => {
	it('should return 401 on GET without token', async () => {
		const res = await app.request('/perencanaan/rka/pembiayaan', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 with insufficient permission', async () => {
		const res = await app.request(`/perencanaan/rka/pembiayaan?jadwalId=${draftJadwalId}`, {
			method: 'GET',
			headers: forbiddenHeader
		});
		expect(res.status).toBe(403);
	});

	it('should list RKA Pembiayaan entries', async () => {
		// Seed satu record untuk dipastikan ada di list
		const pembiayaanListId = await seedPembiayaan(
			'Pencairan Dana Cadangan List Test',
			activeJadwalId,
			activeRkaSkpdId
		);

		const res = await app.request(`/perencanaan/rka/pembiayaan?jadwalId=${activeJadwalId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		const found = data.items.find(
			(item: any) => item.id === pembiayaanListId && item.rkaSkpdId === activeRkaSkpdId
		);
		expect(found).toBeTruthy();
	});
});

describe('POST /perencanaan/rka/pembiayaan', () => {
	it('should successfully create a new RKA Pembiayaan and calculate koefisien and total', async () => {
		const res = await app.request('/perencanaan/rka/pembiayaan', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tahun: TAHUN,
				daerahId: activeJadwalId,
				akunId: testAkunId,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: activeRkaSkpdId,
				uraian: 'Pencairan Dana Cadangan untuk Pilkada Test POST',
				volume: 1,
				satuan: 'Kegiatan',
				nilai: 25000000,
				jadwalId: activeJadwalId
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.koefisien).toBe('1 Kegiatan');
		expect(data.total).toBe(25000000);
	});

	it('should reject creation on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request('/perencanaan/rka/pembiayaan', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tahun: TAHUN,
				daerahId: draftJadwalId,
				akunId: testAkunId,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: draftRkaSkpdId,
				uraian: 'Pencairan Dana Cadangan Draft Test',
				volume: 2,
				satuan: 'Kegiatan',
				nilai: 10000000,
				jadwalId: draftJadwalId
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject creation on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request('/perencanaan/rka/pembiayaan', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tahun: TAHUN + 1,
				daerahId: expiredJadwalId,
				akunId: testAkunId,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: expiredRkaSkpdId,
				uraian: 'Pencairan Dana Cadangan Expired Test',
				volume: 2,
				satuan: 'Kegiatan',
				nilai: 10000000,
				jadwalId: expiredJadwalId
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		);
	});
});

describe('GET /perencanaan/rka/pembiayaan/:id', () => {
	let pembiayaanGetId = '';

	beforeAll(async () => {
		pembiayaanGetId = await seedPembiayaan(
			'Pencairan Dana Cadangan untuk Pilkada Test',
			activeJadwalId,
			activeRkaSkpdId
		);
	});

	it('should retrieve detail of a valid RKA Pembiayaan', async () => {
		const res = await app.request(`/perencanaan/rka/pembiayaan/${pembiayaanGetId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(pembiayaanGetId);
		expect(data.uraian).toBe('Pencairan Dana Cadangan untuk Pilkada Test');
	});

	it('should return 404 for a non-existent RKA Pembiayaan id', async () => {
		const randomId = '018c0f5f-9e7b-7b00-8000-000000000000';
		const res = await app.request(`/perencanaan/rka/pembiayaan/${randomId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/rka/pembiayaan/:id', () => {
	let pembiayaanPatchId = '';
	let draftPembiayaanId = '';

	beforeAll(async () => {
		pembiayaanPatchId = await seedPembiayaan(
			'Pencairan Dana Cadangan untuk Pilkada Test PATCH',
			activeJadwalId,
			activeRkaSkpdId
		);
		draftPembiayaanId = await seedPembiayaan('Draft Pembiayaan Test', draftJadwalId, draftRkaSkpdId);
	});

	it('should successfully update volume and nilai and recalculate koefisien and total', async () => {
		const res = await app.request(`/perencanaan/rka/pembiayaan/${pembiayaanPatchId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ volume: 3, nilai: 15000000, satuan: 'Kegiatan' })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.koefisien).toBe('3 Kegiatan');
		expect(data.total).toBe(45000000);
	});

	it('should reject updates on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/pembiayaan/${draftPembiayaanId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ volume: 2, nilai: 1000000, satuan: 'Kegiatan' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject updates on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request(`/perencanaan/rka/pembiayaan/${expiredPembiayaanId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ volume: 2, nilai: 1000000, satuan: 'Kegiatan' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		);
	});
});

describe('DELETE /perencanaan/rka/pembiayaan/:id', () => {
	let pembiayaanDeleteId = '';
	let draftPembiayaanId = '';

	beforeAll(async () => {
		pembiayaanDeleteId = await seedPembiayaan(
			'Pencairan Dana Cadangan untuk Pilkada Test DELETE',
			activeJadwalId,
			activeRkaSkpdId
		);
		draftPembiayaanId = await seedPembiayaan(
			'Draft Pembiayaan Delete Test',
			draftJadwalId,
			draftRkaSkpdId
		);
	});

	it('should reject deletes on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/pembiayaan/${draftPembiayaanId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject deletes on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request(`/perencanaan/rka/pembiayaan/${expiredPembiayaanId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat dihapus karena jadwal anggaran sudah melewati batas waktu.'
		);
	});

	it('should successfully delete RKA Pembiayaan entry on active schedule', async () => {
		const res = await app.request(`/perencanaan/rka/pembiayaan/${pembiayaanDeleteId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});
});
