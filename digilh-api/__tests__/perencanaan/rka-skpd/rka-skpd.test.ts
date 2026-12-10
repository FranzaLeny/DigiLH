import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSkpd, rkaSkpdKepala } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../helpers/auth-helper';
import { TAHUN_RKA_SKPD } from '../../helpers/tahun';

// Globals
const TAHUN = TAHUN_RKA_SKPD; //for unik data
let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;
let adminUserId = '';
let testTahapanId = '';
let skpdId = '';
let skpdIdNoKepala = '';
let draftJadwalId = '';
let activeJadwalId = '';
let lockedJadwalId = '';
let draftRkaSkpdId = '';
let activeRkaSkpdId = '';
let activeRkaSkpdIdNoKepala = '';
let lockedRkaSkpdId = '';
let expiredJadwalId = '';
let expiredRkaSkpdId = '';
let expiredKepalaSkpdId = '';
let draftKepalaSkpdId = '';
let activeKepalaSkpdId = '';
let lockedKepalaSkpdId = '';

beforeAll(async () => {
	const { header, user } = await getSignedAdminUser();
	const { header: forbidHeader } = await getSignedUserRole({
		username: 'user_skpd_test',
		password: 'password123',
		email: 'user_skpd_test@example.com',
		name: 'Forbidden User SKPD',
		role: 'admin_pengaduan'
	});
	adminHeader = header;
	forbiddenHeader = forbidHeader;
	adminUserId = user.id;

	// Seed Tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Tahap SKPD Test',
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
			kode: '1.01.01.TEST',
			nama: 'SKPD Test RKA SKPD',
			isSkpd: 1,
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	skpdId = skpdRow.id;

	// Seed SKPD No Kepala
	const [skpdNoKepalaRow] = await db
		.insert(skpd)
		.values({
			kode: '1.01.01.NO_KEPALA',
			nama: 'SKPD Test No Kepala',
			isSkpd: 1,
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	skpdIdNoKepala = skpdNoKepalaRow.id;

	// Seed Jadwals (Draft, Active, Locked)
	const [draftJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Draft RKA SKPD',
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
			namaSubTahap: 'Jadwal Active RKA SKPD',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	activeJadwalId = activeJadwal.id;

	const [lockedJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Locked RKA SKPD',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.LOCKED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	lockedJadwalId = lockedJadwal.id;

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

	const [draftKepala] = await db
		.insert(rkaSkpdKepala)
		.values({
			rkaSkpdId: draftRkaSkpdId,
			skpdId: skpdId,
			jabatanKepalaSkpd: 'Kepala Dinas',
			namaKepalaSkpd: 'Nama Kepala',
			nipKepalaSkpd: '197001011990011001',
			pangkatKepalaSkpd: 'Pembina Utama'
		})
		.returning();
	draftKepalaSkpdId = draftKepala.id;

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

	const [activeKepala] = await db
		.insert(rkaSkpdKepala)
		.values({
			rkaSkpdId: activeRkaSkpdId,
			skpdId: skpdId,
			jabatanKepalaSkpd: 'Kepala Dinas',
			namaKepalaSkpd: 'Nama Kepala',
			nipKepalaSkpd: '197001011990011001',
			pangkatKepalaSkpd: 'Pembina Utama'
		})
		.returning();
	activeKepalaSkpdId = activeKepala.id;

	const [activeRkaSkpdNoKepala] = await db
		.insert(rkaSkpd)
		.values({
			tahun: TAHUN,
			daerahId: activeJadwal.id,
			skpdId: skpdIdNoKepala,
			unitId: skpdIdNoKepala,
			batasanPagu: 150000000,
			jadwalId: activeJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	activeRkaSkpdIdNoKepala = activeRkaSkpdNoKepala.id;

	const [lockedRkaSkpd] = await db
		.insert(rkaSkpd)
		.values({
			tahun: TAHUN,
			daerahId: lockedJadwal.id,
			skpdId: skpdId,
			unitId: skpdId,
			batasanPagu: 300000000,
			jadwalId: lockedJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	lockedRkaSkpdId = lockedRkaSkpd.id;

	const [lockedKepala] = await db
		.insert(rkaSkpdKepala)
		.values({
			rkaSkpdId: lockedRkaSkpdId,
			skpdId: skpdId,
			jabatanKepalaSkpd: 'Kepala Dinas',
			namaKepalaSkpd: 'Nama Kepala',
			nipKepalaSkpd: '197001011990011001',
			pangkatKepalaSkpd: 'Pembina Utama'
		})
		.returning();
	lockedKepalaSkpdId = lockedKepala.id;

	const [expiredJadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN + 1,
			isPerubahan: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Expired RKA SKPD',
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

	const [expiredKepala] = await db
		.insert(rkaSkpdKepala)
		.values({
			rkaSkpdId: expiredRkaSkpdId,
			skpdId: skpdId,
			jabatanKepalaSkpd: 'Kepala Dinas Expired',
			namaKepalaSkpd: 'Nama Kepala Expired',
			nipKepalaSkpd: '197001011990011003',
			pangkatKepalaSkpd: 'Pembina Utama'
		})
		.returning();
	expiredKepalaSkpdId = expiredKepala.id;
});

describe('GET /perencanaan/rka/skpd', () => {
	it('should return 401 on GET without token', async () => {
		const res = await app.request('/perencanaan/rka/skpd', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 with insufficient permission', async () => {
		const res = await app.request(`/perencanaan/rka/skpd?jadwalId=${draftJadwalId}`, {
			method: 'GET',
			headers: forbiddenHeader
		});
		expect(res.status).toBe(403);
	});

	it('should list paginated SKPD RKA', async () => {
		const res = await app.request(`/perencanaan/rka/skpd?jadwalId=${draftJadwalId}&limit=10&page=1`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.meta.total).toBeGreaterThan(0);
	});

	it('should list SKPD RKA filtered by search query', async () => {
		const res = await app.request(
			`/perencanaan/rka/skpd?jadwalId=${draftJadwalId}&search=SKPD Test`,
			{ method: 'GET', headers: adminHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.items[0].namaSkpd).toContain('SKPD Test');
	});

	it('should return 200 when both jadwalId and tahun are missing', async () => {
		const res = await app.request('/perencanaan/rka/skpd', { method: 'GET', headers: adminHeader });
		expect(res.status).toBe(200);
	});

	it('should list SKPD RKA filtered by active jadwal on specific tahun', async () => {
		const res = await app.request(`/perencanaan/rka/skpd?tahun=${TAHUN}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBeGreaterThan(0);
		// Check that the returned item belongs to activeRkaSkpdId (which corresponds to activeJadwalId)
		const containsActive = data.items.some((item: any) => item.id === activeRkaSkpdId);
		expect(containsActive).toBe(true);
	});
});

describe('GET /perencanaan/rka/skpd/:id', () => {
	it('should retrieve detail of a valid SKPD RKA', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${draftRkaSkpdId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(draftRkaSkpdId);
		expect(data.batasanPagu).toBe(100000000);
	});

	it('should return 404 for a non-existent SKPD RKA id', async () => {
		const randomId = '018c0f5f-9e7b-7b00-8000-000000000000';
		const res = await app.request(`/perencanaan/rka/skpd/${randomId}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /perencanaan/rka/skpd/:id', () => {
	it('should successfully update batasanPagu on an ACTIVE schedule', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ batasanPagu: 150000000 })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.batasanPagu).toBe(150000000);
	});

	it('should reject invalid batasanPagu string with 400', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ batasanPagu: 'not-a-number' })
		});
		expect(res.status).toBe(400);
	});

	it('should reject updates on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${draftRkaSkpdId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ batasanPagu: 250000000 })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject updates on LOCKED schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${lockedRkaSkpdId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ batasanPagu: 350000000 })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject updates on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${expiredRkaSkpdId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ batasanPagu: 350000000 })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		);
	});
});

describe('POST /perencanaan/rka/skpd/:id/kepala', () => {
	it('should successfully create kepala SKPD on an ACTIVE schedule', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdIdNoKepala}/kepala`, {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				skpdId: skpdIdNoKepala,
				jabatanKepalaSkpd: 'Kepala Bidang',
				namaKepalaSkpd: 'Kepala Baru',
				nipKepalaSkpd: '198001012010011002',
				pangkatKepalaSkpd: 'Penata'
			})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.rkaSkpdId).toBe(activeRkaSkpdIdNoKepala);
		expect(data.skpdId).toBe(skpdIdNoKepala);
		expect(data.jabatanKepalaSkpd).toBe('Kepala Bidang');
		expect(data.namaKepalaSkpd).toBe('Kepala Baru');
		expect(data.nipKepalaSkpd).toBe('198001012010011002');
		expect(data.pangkatKepalaSkpd).toBe('Penata');
	});

	it('should reject too long fields with 400', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdIdNoKepala}/kepala`, {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				skpdId: skpdIdNoKepala,
				jabatanKepalaSkpd: 'Kepala Dinas Baru',
				namaKepalaSkpd: 'a'.repeat(128),
				nipKepalaSkpd: '199001012015011001',
				pangkatKepalaSkpd: 'Pembina Tingkat I'
			})
		});
		expect(res.status).toBe(400);
	});

	it('should reject save on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${draftRkaSkpdId}/kepala`, {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				skpdId: skpdIdNoKepala,
				jabatanKepalaSkpd: 'Kepala Dinas Baru',
				namaKepalaSkpd: 'Kepala SKPD Baru',
				nipKepalaSkpd: '199001012015011001',
				pangkatKepalaSkpd: 'Pembina Tingkat I'
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject save on LOCKED schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${lockedRkaSkpdId}/kepala`, {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				skpdId: skpdIdNoKepala,
				jabatanKepalaSkpd: 'Kepala Dinas Baru',
				namaKepalaSkpd: 'Kepala SKPD Baru',
				nipKepalaSkpd: '199001012015011001',
				pangkatKepalaSkpd: 'Pembina Tingkat I'
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject save on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${expiredRkaSkpdId}/kepala`, {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				skpdId: skpdIdNoKepala,
				jabatanKepalaSkpd: 'Kepala Dinas Expired',
				namaKepalaSkpd: 'Kepala SKPD Expired',
				nipKepalaSkpd: '199001012015011002',
				pangkatKepalaSkpd: 'Pembina Tingkat I'
			})
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		);
	});

	it('should return 401 on POST without token', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdIdNoKepala}/kepala`, {
			method: 'POST',
			body: JSON.stringify({
				skpdId: skpdIdNoKepala,
				jabatanKepalaSkpd: 'Kepala Dinas Baru',
				namaKepalaSkpd: 'Kepala SKPD Baru',
				nipKepalaSkpd: '199001012015011001',
				pangkatKepalaSkpd: 'Pembina Tingkat I'
			})
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 with insufficient permission', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdIdNoKepala}/kepala`, {
			method: 'POST',
			headers: forbiddenHeader,
			body: JSON.stringify({
				skpdId: skpdIdNoKepala,
				jabatanKepalaSkpd: 'Kepala Dinas Baru',
				namaKepalaSkpd: 'Kepala SKPD Baru',
				nipKepalaSkpd: '199001012015011001',
				pangkatKepalaSkpd: 'Pembina Tingkat I'
			})
		});
		expect(res.status).toBe(403);
	});
});

describe('PATCH /perencanaan/rka/skpd/:id/kepala', () => {
	it('should successfully update kepala SKPD on an ACTIVE schedule', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeKepalaSkpdId}/kepala`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({
				jabatanKepalaSkpd: 'Kepala Dinas Baru',
				namaKepalaSkpd: 'Kepala Baru',
				nipKepalaSkpd: '198001012010011002',
				pangkatKepalaSkpd: 'Penata'
			})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(activeKepalaSkpdId);
		expect(data.jabatanKepalaSkpd).toBe('Kepala Dinas Baru');
		expect(data.namaKepalaSkpd).toBe('Kepala Baru');
		expect(data.nipKepalaSkpd).toBe('198001012010011002');
		expect(data.pangkatKepalaSkpd).toBe('Penata');
	});

	it('should reject modification of unallowed fields with 400', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeKepalaSkpdId}/kepala`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({
				rkaSkpdId: activeRkaSkpdIdNoKepala,
				skpdId: skpdIdNoKepala,
				jabatanKepalaSkpd: 'Kepala Dinas Baru'
			})
		});
		expect(res.status).toBe(400);
	});

	it('should reject modify on DRAFT schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${draftKepalaSkpdId}/kepala`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ jabatanKepalaSkpd: 'Kepala Dinas Baru' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject modify on LOCKED schedules with JADWAL_LOCKED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${lockedKepalaSkpdId}/kepala`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ jabatanKepalaSkpd: 'Kepala Dinas Baru' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should reject modify on EXPIRED schedules with JADWAL_EXPIRED error', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${expiredKepalaSkpdId}/kepala`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ jabatanKepalaSkpd: 'Kepala Dinas Baru' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
		expect(data.message).toBe(
			'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		);
	});

	it('should return 404 for non-existent ID', async () => {
		const randomId = '018c0f5f-9e7b-7b00-8000-000000000000';
		const res = await app.request(`/perencanaan/rka/skpd/${randomId}/kepala`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ jabatanKepalaSkpd: 'Kepala Dinas Baru' })
		});
		expect(res.status).toBe(404);
	});

	it('should return 401 on PATCH without token', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeKepalaSkpdId}/kepala`, {
			method: 'PATCH',
			body: JSON.stringify({ jabatanKepalaSkpd: 'Kepala Dinas Baru' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 with insufficient permission', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeKepalaSkpdId}/kepala`, {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify({ jabatanKepalaSkpd: 'Kepala Dinas Baru' })
		});
		expect(res.status).toBe(403);
	});
});

describe('GET /perencanaan/rka/skpd/:id/kepala', () => {
	it('should return list of kepala SKPD for the RKA SKPD', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdId}/kepala`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data)).toBe(true);
		expect(data.length).toBeGreaterThan(0);
	});

	it('should return a single kepala SKPD object if skpdId is specified', async () => {
		const res = await app.request(
			`/perencanaan/rka/skpd/${activeRkaSkpdId}/kepala?skpdId=${skpdId}`,
			{ method: 'GET', headers: adminHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id', activeKepalaSkpdId);
		expect(data.rkaSkpdId).toBe(activeRkaSkpdId);
		expect(data.skpdId).toBe(skpdId);
	});

	it('should return null if subSkpdId is specified and no match', async () => {
		const res = await app.request(
			`/perencanaan/rka/skpd/${activeRkaSkpdId}/kepala?subSkpdId=018c0f5f-9e7b-7b00-8000-000000000000`,
			{ method: 'GET', headers: adminHeader }
		);
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data).toBeNull();
	});

	it('should return 401 on GET without token', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdId}/kepala`, {
			method: 'GET'
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 with insufficient permission', async () => {
		const res = await app.request(`/perencanaan/rka/skpd/${activeRkaSkpdId}/kepala`, {
			method: 'GET',
			headers: forbiddenHeader
		});
		expect(res.status).toBe(403);
	});
});
