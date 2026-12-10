import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { tapd, tapdAnggota } from '@modules/perencanaan/tapd/tapd.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';
import { TAHUN_TAPD } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_TAPD;
// const TAHUN_DRAFT_JADWAL = TAHUN - 1;
const TAHUN_ACTIVE_JADWAL = TAHUN - 2;
const TAHUN_ACTIVE_RKA_SKPD = TAHUN - 3;

let adminHeader: Record<string, string>;
let adminUserId = '';
let testTahapanId = '';
let activeJadwalId = '';
let activeJadwalId2 = '';
let skpdId = '';
let skpdId2 = '';
let activeRkaSkpdId = '';
let activeRkaSkpdId2 = '';
let activeRkaSkpdId3 = '';

let tapdGetId = '';
let tapdPatchSuccessId = '';
let tapdPatchLockedId = '';
let tapdDeleteId = '';
let tapdDeleteLockedId = '';
let tapdAssignId = '';

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	adminUserId = adminUser.id;

	// Seed tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Tahap TAPD Test',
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
			kode: '2.02.02.TEST',
			nama: 'SKPD Test TAPD',
			isSkpd: 1,
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	skpdId = skpdRow.id;

	// Seed SKPD 2
	const [skpdRow2] = await db
		.insert(skpd)
		.values({
			kode: '2.02.02.TEST2',
			nama: 'SKPD Test TAPD 2',
			isSkpd: 1,
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	skpdId2 = skpdRow2.id;

	// Seed Jadwals (Draft, Active)

	const [activeJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN_ACTIVE_JADWAL,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Active TAPD',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	activeJadwalId = activeJadwal.id;

	const [activeRkaSkpd] = await db
		.insert(rkaSkpd)
		.values({
			tahun: TAHUN_ACTIVE_RKA_SKPD,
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

	const [activeRkaSkpd2] = await db
		.insert(rkaSkpd)
		.values({
			tahun: TAHUN_ACTIVE_RKA_SKPD,
			daerahId: activeJadwal.id,
			skpdId: skpdId2,
			unitId: skpdId2,
			batasanPagu: 300000000,
			jadwalId: activeJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	activeRkaSkpdId2 = activeRkaSkpd2.id;

	const [activeJadwal2] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN_ACTIVE_JADWAL - 1,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Active TAPD 2',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	activeJadwalId2 = activeJadwal2.id;

	const [activeRkaSkpd3] = await db
		.insert(rkaSkpd)
		.values({
			tahun: TAHUN_ACTIVE_RKA_SKPD - 1,
			daerahId: activeJadwal2.id,
			skpdId: skpdId,
			unitId: skpdId,
			batasanPagu: 400000000,
			jadwalId: activeJadwalId2,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	activeRkaSkpdId3 = activeRkaSkpd3.id;

	// Helper function to seed a TAPD team
	const seedTapd = async (nama: string, status: number) => {
		const [row] = await db
			.insert(tapd)
			.values({
				nama,
				tahun: TAHUN,
				status,
				isDefault: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		await db.insert(tapdAnggota).values([
			{ tapdId: row.id, nip: '197805122003011002', nama: 'Jane Doe, S.E.', jabatan: 'Ketua TAPD' },
			{ tapdId: row.id, nip: '198502202010012005', nama: 'John Smith, M.Si.', jabatan: 'Anggota TAPD' }
		]);
		return row.id;
	};

	tapdGetId = await seedTapd('Tim Anggaran TAPD Test Murni', STATUS.DRAFT);
	tapdPatchSuccessId = await seedTapd('Tim Anggaran TAPD Test Patch Success', STATUS.DRAFT);
	tapdPatchLockedId = await seedTapd('Tim Anggaran TAPD Test Patch Locked', 1);
	tapdDeleteId = await seedTapd('Tim Anggaran TAPD Test Delete Success', STATUS.DRAFT);
	tapdDeleteLockedId = await seedTapd('Tim Anggaran TAPD Test Delete Locked', 1);
	tapdAssignId = await seedTapd('Tim Anggaran TAPD Test Assign', STATUS.DRAFT);
});

describe('Authentication', () => {
	it('should return 401 on GET /perencanaan/tapd without token', async () => {
		const res = await app.request('/perencanaan/tapd', { method: 'GET' });
		expect(res.status).toBe(401);
	});
});

describe('POST /perencanaan/tapd', () => {
	it('should successfully create a TAPD team with members', async () => {
		const res = await app.request('/perencanaan/tapd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				nama: 'Tim Anggaran TAPD Test Baru Created',
				tahun: TAHUN,
				anggota: [
					{ nip: '197805122003011002', nama: 'Jane Doe, S.E.', jabatan: 'Ketua TAPD' },
					{ nip: '198502202010012005', nama: 'John Smith, M.Si.', jabatan: 'Anggota TAPD' }
				]
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.nama).toBe('Tim Anggaran TAPD Test Baru Created');
		expect(data.anggota.length).toBe(2);
	});
});

describe('GET /perencanaan/tapd', () => {
	it('should list TAPD teams', async () => {
		const res = await app.request('/perencanaan/tapd?limit=10&page=1', {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list TAPD teams filtered by search query', async () => {
		const res = await app.request('/perencanaan/tapd?search=Murni', {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.items[0].nama).toContain('Murni');
	});

	it('should list TAPD teams filtered by tahun', async () => {
		const res = await app.request(`/perencanaan/tapd?tahun=${TAHUN}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.items[0].tahun).toBe(TAHUN);
	});
});

describe('GET /perencanaan/tapd/anggota', () => {
	it('should list TAPD members with pagination', async () => {
		const res = await app.request('/perencanaan/tapd/anggota?limit=5&page=1', {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data).toHaveProperty('meta');
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should filter TAPD members by tapdId', async () => {
		const res = await app.request(`/perencanaan/tapd/anggota?tapdId=${tapdGetId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBe(2);
		expect(data.items.every((item: any) => item.tapdId === tapdGetId)).toBe(true);
	});

	it('should search TAPD members by name or NIP', async () => {
		const res = await app.request(`/perencanaan/tapd/anggota?search=Jane`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.items[0].nama).toContain('Jane');
	});
});

describe('GET /perencanaan/tapd/:id', () => {
	it('should retrieve detail of the created TAPD team', async () => {
		const res = await app.request(`/perencanaan/tapd/${tapdGetId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(tapdGetId);
		expect(data.anggota.length).toBe(2);
	});
});

describe('PATCH /perencanaan/tapd/:id', () => {
	it('should successfully update name and replace members list', async () => {
		const res = await app.request(`/perencanaan/tapd/${tapdPatchSuccessId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({
				nama: 'Tim Anggaran TAPD Test Terupdate',
				anggota: [{ nip: '199009092015031001', nama: 'Alice W., S.Kom.', jabatan: 'Sekretaris TAPD' }]
			})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.nama).toBe('Tim Anggaran TAPD Test Terupdate');
		expect(data.anggota.length).toBe(1);
		expect(data.anggota[0].nama).toBe('Alice W., S.Kom.');

		// Verify old members are deleted via API
		const checkRes = await app.request(`/perencanaan/tapd/${tapdPatchSuccessId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(checkRes.status).toBe(200);
		const checkData = (await checkRes.json()) as any;
		expect(checkData.anggota.length).toBe(1);
	});

	it('should fail to update when TAPD status is not DRAFT', async () => {
		const res = await app.request(`/perencanaan/tapd/${tapdPatchLockedId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Attempt to modify locked' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('TAPD_LOCKED');
	});

	it('should successfully update status only (isStatusUpdate)', async () => {
		const res = await app.request(`/perencanaan/tapd/${tapdPatchLockedId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.ACTIVE);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/perencanaan/tapd/${tapdPatchSuccessId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE, nama: 'Tim Anggaran Baru' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});
});

describe('DELETE /perencanaan/tapd/:id', () => {
	it('should successfully delete a draft TAPD team', async () => {
		const res = await app.request(`/perencanaan/tapd/${tapdDeleteId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const deletedResult = (await res.json()) as any;
		expect(deletedResult.deleted).toBe(true);

		// Verify it is gone via API
		const foundRes = await app.request(`/perencanaan/tapd/${tapdDeleteId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(foundRes.status).toBe(404);
	});

	it('should fail to delete when TAPD status is not DRAFT', async () => {
		const res = await app.request(`/perencanaan/tapd/${tapdDeleteLockedId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('TAPD_LOCKED');
	});
});

describe('POST /perencanaan/tapd/assign-rka-skpd', () => {
	it('should successfully assign TAPD when all parameters are sent as strings', async () => {
		// Reset assignment
		await db.update(rkaSkpd).set({ tapdId: null });

		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ tapdId: tapdAssignId, jadwalIds: activeJadwalId, skpdIds: skpdId })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.success).toBe(true);

		// Verify update in DB
		const row = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId) });
		expect(row?.tapdId).toBe(tapdAssignId);
	});

	it('should fail validation when jadwalIds is sent as an array of length 1', async () => {
		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ tapdId: tapdAssignId, jadwalIds: [activeJadwalId], skpdIds: skpdId })
		});
		expect(res.status).toBe(400);
	});

	it('should successfully assign TAPD when all parameters are sent as arrays of length 2', async () => {
		// Reset assignment
		await db.update(rkaSkpd).set({ tapdId: null });

		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tapdId: tapdAssignId,
				// jadwalIds: [activeJadwalId, activeJadwalId2],
				// skpdIds: [skpdId, skpdId2],
				rkaSkpdIds: [activeRkaSkpdId, activeRkaSkpdId2]
			})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.success).toBe(true);

		// Verify update in DB for Row 1 and Row 2, but Row 3 should not be updated
		const row1 = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId) });
		const row2 = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId2) });
		const row3 = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId3) });
		expect(row1?.tapdId).toBe(tapdAssignId);
		expect(row2?.tapdId).toBe(tapdAssignId);
		expect(row3?.tapdId).toBeNull();
	});

	it('should successfully assign TAPD when rkaSkpdIds is sent as a string', async () => {
		// Reset assignment
		await db.update(rkaSkpd).set({ tapdId: null });

		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ tapdId: tapdAssignId, rkaSkpdIds: activeRkaSkpdId })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.success).toBe(true);

		// Verify update in DB
		const row = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId) });
		expect(row?.tapdId).toBe(tapdAssignId);
	});

	it('should fail validation when rkaSkpdIds is sent as an array of length 1', async () => {
		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ tapdId: tapdAssignId, rkaSkpdIds: [activeRkaSkpdId] })
		});
		expect(res.status).toBe(400);
	});

	it('should successfully assign TAPD when skpdIds is sent as an array of length 2', async () => {
		// Reset assignment
		await db.update(rkaSkpd).set({ tapdId: null });

		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tapdId: tapdAssignId,
				jadwalIds: activeJadwalId,
				skpdIds: [skpdId, skpdId2]
			})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.success).toBe(true);

		// Verify update in DB
		const row1 = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId) });
		const row2 = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId2) });
		expect(row1?.tapdId).toBe(tapdAssignId);
		expect(row2?.tapdId).toBe(tapdAssignId);
	});

	it('should successfully assign TAPD when jadwalIds has multiple elements', async () => {
		// Reset assignment
		await db.update(rkaSkpd).set({ tapdId: null });

		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tapdId: tapdAssignId,
				jadwalIds: [activeJadwalId, activeJadwalId2],
				skpdIds: skpdId
			})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.success).toBe(true);

		// Verify update in DB for both RKA SKPDs under different jadwalIds
		const row1 = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId) });
		const row3 = await db.query.rkaSkpd.findFirst({ where: eq(rkaSkpd.id, activeRkaSkpdId3) });
		expect(row1?.tapdId).toBe(tapdAssignId);
		expect(row3?.tapdId).toBe(tapdAssignId);
	});

	it('should fail validation when jadwalIds is an array but skpdIds is not a string', async () => {
		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tapdId: tapdAssignId,
				jadwalIds: [activeJadwalId, activeJadwalId2],
				skpdIds: [skpdId, skpdId2]
			})
		});
		expect(res.status).toBe(400);
	});

	it('should fail validation when jadwalIds is provided but skpdIds is missing', async () => {
		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ tapdId: tapdAssignId, jadwalIds: activeJadwalId })
		});
		expect(res.status).toBe(400);
	});

	it('should fail validation when rkaSkpdIds is provided alongside jadwalIds or skpdIds', async () => {
		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				tapdId: tapdAssignId,
				rkaSkpdIds: activeRkaSkpdId,
				jadwalIds: activeJadwalId
			})
		});
		expect(res.status).toBe(400);
	});

	it('should fail validation when none of jadwalIds, skpdIds, and rkaSkpdIds are provided', async () => {
		const res = await app.request('/perencanaan/tapd/assign-rka-skpd', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ tapdId: tapdAssignId })
		});
		expect(res.status).toBe(400);
	});
});
