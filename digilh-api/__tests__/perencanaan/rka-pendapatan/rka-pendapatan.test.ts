import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaPendapatan } from '@modules/perencanaan/rka-pendapatan/rka-pendapatan.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';
import { TAHUN_RKA_PENDAPATAN } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_RKA_PENDAPATAN; //for unik data
let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;
let adminUserId = '';
let testTahapanId = '';
let draftJadwalId = '';
let activeJadwalId = '';
let skpdId = '';
let draftRkaSkpdId = '';
let activeRkaSkpdId = '';
let testAkunId = '';

let pendapatanPatchId = '';
let pendapatanDeleteId = '';
let draftPendapatanId = '';
let expiredJadwalId = '';
let expiredRkaSkpdId = '';
let expiredPendapatanId = '';

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	forbiddenHeader = await getAuthUserHeaderByUsername({
		username: 'user_pendapatan_test',
		password: 'password123',
		email: 'user_pendapatan_test@example.com',
		name: 'Forbidden User Pendapatan',
		role: 'admin_pengaduan'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	adminUserId = adminUser.id;

	// Seed tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Tahap Pendapatan Test',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testTahapanId = tahap.id;

	// Seed SKPD
	const [skpdRow] = await db
		.insert(skpd)
		.values({
			kode: '4.04.04.TEST',
			nama: 'SKPD Test Pendapatan',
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
			namaSubTahap: 'Jadwal Draft Pendapatan',
			tahapId: testTahapanId,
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
			namaSubTahap: 'Jadwal Active Pendapatan',
			tahapId: testTahapanId,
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
			kodeAkun: '4.1.01.01.0001.TEST',
			namaAkun: 'Pajak Hotel Test',
			level: 5,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testAkunId = akunRow.id;

	// Helper to seed pendapatan
	const seedPendapatan = async (uraian: string, jid: string, rskpdId: string) => {
		const [row] = await db
			.insert(rkaPendapatan)
			.values({
				tahun: TAHUN,
				daerahId: jid,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: rskpdId,
				akunId: testAkunId,
				uraian,
				volume: 1,
				satuan: 'Tahun',
				koefisien: '1 Tahun',
				nilai: 50000000,
				total: 50000000,
				jadwalId: jid,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		return row.id;
	};

	pendapatanPatchId = await seedPendapatan(
		'Target Pendapatan Pajak Hotel Melati Test PATCH',
		activeJadwalId,
		activeRkaSkpdId
	);
	pendapatanDeleteId = await seedPendapatan(
		'Target Pendapatan Pajak Hotel Melati Test DELETE',
		activeJadwalId,
		activeRkaSkpdId
	);
	draftPendapatanId = await seedPendapatan('Draft Pendapatan Test', draftJadwalId, draftRkaSkpdId);

	const [expiredJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN + 1,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Expired Pendapatan',
			tahapId: testTahapanId,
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

	expiredPendapatanId = await seedPendapatan(
		'Expired Pendapatan Test',
		expiredJadwalId,
		expiredRkaSkpdId
	);
});

describe('Authentication & Permissions', () => {
	it('should return 401 on GET /perencanaan/rka/pendapatan without token', async () => {
		const res = await app.request('/perencanaan/rka/pendapatan', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 on GET /perencanaan/rka/pendapatan with insufficient permission', async () => {
		const res = await app.request(
			`/perencanaan/rka/pendapatan?skpdId=${skpdId}&jadwalId=${draftJadwalId}`,
			{ method: 'GET', headers: forbiddenHeader }
		);
		expect(res.status).toBe(403);
	});
});

describe('POST /perencanaan/rka/pendapatan', () => {
	it('should successfully create a new RKA Pendapatan entry and calculate koefisien and total', async () => {
		const res = await app.request('/perencanaan/rka/pendapatan', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tahun: TAHUN,
				daerahId: activeJadwalId,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: activeRkaSkpdId,
				akunId: testAkunId,
				uraian: 'Target Pendapatan Pajak Hotel Melati Test POST',
				volume: 1,
				satuan: 'Tahun',
				nilai: 50000000,
				jadwalId: activeJadwalId
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.koefisien).toBe('1 Tahun');
		expect(data.total).toBe(50000000);
	});

	it('should successfully create a new RKA Pendapatan with data murni', async () => {
		const res = await app.request('/perencanaan/rka/pendapatan', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tahun: TAHUN,
				daerahId: activeJadwalId,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: activeRkaSkpdId,
				akunId: testAkunId,
				uraian: 'Target Pendapatan Pajak Hotel Melati Murni',
				volume: 1,
				satuan: 'Tahun',
				nilai: 50000000,
				volumeMurni: 2,
				satuanMurni: 'Bulan',
				nilaiMurni: 40000000,
				jadwalId: activeJadwalId
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.koefisien).toBe('1 Tahun');
		expect(data.total).toBe(50000000);
		expect(data.koefisienMurni).toBe('2 Bulan');
		expect(data.totalMurni).toBe(80000000);
	});

	it('should reject creation if volume is negative', async () => {
		const res = await app.request('/perencanaan/rka/pendapatan', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tahun: TAHUN,
				daerahId: activeJadwalId,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: activeRkaSkpdId,
				akunId: testAkunId,
				uraian: 'Target Pendapatan Pajak Hotel Melati Test',
				volume: -1,
				satuan: 'Tahun',
				nilai: 50000000,
				jadwalId: activeJadwalId
			})
		});
		expect(res.status).toBe(400);
	});

	it('should reject creation on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request('/perencanaan/rka/pendapatan', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tahun: TAHUN,
				daerahId: draftJadwalId,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: draftRkaSkpdId,
				akunId: testAkunId,
				uraian: 'Target Pendapatan Draft Test',
				volume: 2,
				satuan: 'Tahun',
				nilai: 10000000,
				jadwalId: draftJadwalId
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject creation on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request('/perencanaan/rka/pendapatan', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tahun: TAHUN + 1,
				daerahId: expiredJadwalId,
				unitId: skpdId,
				skpdId: skpdId,
				rkaSkpdId: expiredRkaSkpdId,
				akunId: testAkunId,
				uraian: 'Target Pendapatan Expired Test',
				volume: 2,
				satuan: 'Tahun',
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

describe('GET /perencanaan/rka/pendapatan', () => {
	it('should list RKA Pendapatan entries', async () => {
		const res = await app.request(
			`/perencanaan/rka/pendapatan?skpdId=${skpdId}&jadwalId=${activeJadwalId}`,
			{ method: 'GET', headers: adminHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list RKA Pendapatan entries filtered by unitId', async () => {
		const res = await app.request(
			`/perencanaan/rka/pendapatan?skpdId=${skpdId}&jadwalId=${activeJadwalId}&unitId=${skpdId}`,
			{ method: 'GET', headers: adminHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBeGreaterThan(0);
	});
});

describe('GET /perencanaan/rka/pendapatan/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${pendapatanPatchId}`, {
			method: 'GET'
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${pendapatanPatchId}`, {
			method: 'GET',
			headers: forbiddenHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return RKA Pendapatan detail', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${pendapatanPatchId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(pendapatanPatchId);
		expect(data.uraian).toBe('Target Pendapatan Pajak Hotel Melati Test PATCH');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/perencanaan/rka/pendapatan/${fakeId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/rka/pendapatan/:id', () => {
	it('should successfully update volume and nilai and recalculate koefisien and total', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${pendapatanPatchId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ volume: 12, nilai: 10000000, satuan: 'Bulan' })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.koefisien).toBe('12 Bulan');
		expect(data.total).toBe(120000000);
	});

	it('should successfully update volumeMurni and nilaiMurni and recalculate koefisienMurni and totalMurni', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${pendapatanPatchId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({
				volume: 12,
				nilai: 10000000,
				satuan: 'Bulan',
				volumeMurni: 6,
				nilaiMurni: 5000000,
				satuanMurni: 'Kali'
			})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.koefisien).toBe('12 Bulan');
		expect(data.total).toBe(120000000);
		expect(data.koefisienMurni).toBe('6 Kali');
		expect(data.totalMurni).toBe(30000000);
	});

	it('should reject update if volume is not filled', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${pendapatanPatchId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ nilai: 10000000, satuan: 'Bulan' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.fieldErrors.volume).toBeDefined();
	});

	it('should reject updates on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${draftPendapatanId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ volume: 2, nilai: 1000000, satuan: 'Tahun' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject updates on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${expiredPendapatanId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ volume: 2, nilai: 1000000, satuan: 'Tahun' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		);
	});
});

describe('DELETE /perencanaan/rka/pendapatan/:id', () => {
	it('should reject deletes on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${draftPendapatanId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject deletes on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${expiredPendapatanId}`, {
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

	it('should successfully delete RKA Pendapatan entry on active schedule', async () => {
		const res = await app.request(`/perencanaan/rka/pendapatan/${pendapatanDeleteId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});
});
