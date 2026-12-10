import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import {
	akun,
	rkaJadwal,
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatRinci,
	rkaSubGiatRinciKel,
	rkaSubGiatRinciKet,
	standarHarga,
	tahapan
} from '@/modules/schema';
import app from '@/routes';

import { getSignedAdminUser, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_RKA_RINCI } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const DAERAH_ID = '00000000-0000-7000-8000-000000000001';
const RINCI_ID = '01900000-0000-7000-8000-000000001101';
const TAHAP_ID = '01900000-0000-7000-8000-000000001102';
const JADWAL_ID = '01900000-0000-7000-8000-000000001103';
const AKUN_ID = '01900000-0000-7000-8000-000000001104';
const RKA_SUB_GIAT_ID = '01900000-0000-7000-8000-000000001105';
const KELOMPOK_ID = '01900000-0000-7000-8000-000000001106';
const KETERANGAN_ID = '01900000-0000-7000-8000-000000001107';
const DANA_ID = '01900000-0000-7000-8000-000000001108';
const STANDAR_HARGA_ID = '01900000-0000-7000-8000-000000001109';
const FAKE_UUID = '01900000-0000-7000-8000-0000000011ff';

const validPayload = {
	id: RINCI_ID,
	jenisBl: 'BTL-GAJI',
	kodeAkun: '5.1.01.01.01.0001',
	hargaSatuan: 5000000,
	totalHarga: 60000000,
	akunId: AKUN_ID,
	rkaSubGiatId: RKA_SUB_GIAT_ID,
	kelompokId: KELOMPOK_ID,
	keteranganId: KETERANGAN_ID,
	rkaSubGiatDanaId: DANA_ID,
	standarHargaId: STANDAR_HARGA_ID,
	sipdId: 0
};

beforeAll(async () => {
	const { header, user: adminUser } = await getSignedAdminUser();
	adminHeader = header;
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_rinci_forbidden',
		password: 'password123',
		email: 'user_sync_rinci_forbidden@example.com',
		name: 'Forbidden User Sync Rinci',
		role: 'user'
	});
	forbiddenHeader = userHeader;

	await db
		.insert(tahapan)
		.values({
			id: TAHAP_ID,
			namaTahap: 'Tahap Sync Rinci Test',
			status: 1,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.onConflictDoNothing();

	await db
		.insert(rkaJadwal)
		.values({
			id: JADWAL_ID,
			tahun: TAHUN_SYNC_RKA_RINCI,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Jadwal Sync Rinci Test',
			tahapId: TAHAP_ID,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.onConflictDoNothing();

	await db
		.insert(akun)
		.values({
			id: AKUN_ID,
			kodeAkun: '5.1.01.01.01.0001',
			namaAkun: 'Belanja Gaji Pokok Sync Test',
			level: 6,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.onConflictDoNothing();

	await db
		.insert(rkaSubGiat)
		.values({
			id: RKA_SUB_GIAT_ID,
			rkaSubGiatAktifId: RKA_SUB_GIAT_ID,
			kodeSubGiat: '1.02.01.2.01.0001',
			namaSubGiat: 'Sub Kegiatan Sync Rinci Test',
			waktuAwal: 1,
			waktuAkhir: 12,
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
			namaUrusan: 'Urusan Sync Rinci Test',
			kodeBidur: '1.02',
			namaBidur: 'Bidang Sync Rinci Test',
			kodeSkpd: '1.02.0.00.0.00.01.0000',
			namaSkpd: 'SKPD Sync Rinci Test',
			kodeProgram: '1.02.01',
			namaProgram: 'Program Sync Rinci Test',
			kodeGiat: '1.02.01.2.01',
			namaGiat: 'Kegiatan Sync Rinci Test',
			kodeSbl: '1.02.01.2.01.0001.5.2',
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.onConflictDoNothing();

	await db
		.insert(rkaSubGiatRinciKel)
		.values({
			id: KELOMPOK_ID,
			nama: 'Kelompok Sync Rinci Test',
			rkaSubGiatAktifId: RKA_SUB_GIAT_ID,
			isPaket: 0,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.onConflictDoNothing();

	await db
		.insert(rkaSubGiatRinciKet)
		.values({
			id: KETERANGAN_ID,
			nama: 'Keterangan Sync Rinci Test',
			rkaSubGiatAktifId: RKA_SUB_GIAT_ID,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.onConflictDoNothing();

	await db
		.insert(rkaSubGiatDana)
		.values({
			id: DANA_ID,
			nama: 'Dana Sync Rinci Test',
			kode: 'DAU',
			pagu: 60000000,
			rkaSubGiatId: RKA_SUB_GIAT_ID,
			sumberDanaId: FAKE_UUID,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.onConflictDoNothing();

	await db
		.insert(standarHarga)
		.values({
			id: STANDAR_HARGA_ID,
			harga: 5000000,
			kelompok: 1,
			kodeKelStandarHarga: '1.1.01',
			kodeStandarHarga: '1.1.01.001',
			namaKelStandarHarga: 'Kelompok Standar Harga Test',
			namaStandarHarga: 'Standar Harga Test Sync Rinci',
			satuan: 'Bulan',
			tahun: TAHUN_SYNC_RKA_RINCI,
			tipeStandarHarga: 'SSH',
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/rinci', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync rinci data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(RINCI_ID);

		const saved = await db.query.rkaSubGiatRinci.findFirst({
			where: eq(rkaSubGiatRinci.id, RINCI_ID)
		});
		expect(saved).toBeDefined();
		expect(saved?.totalHarga).toBe(60000000);
	});

	it('should successfully update existing rinci on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, totalHarga: 72000000 }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaSubGiatRinci.findFirst({
			where: eq(rkaSubGiatRinci.id, RINCI_ID)
		});
		expect(updated?.totalHarga).toBe(72000000);
	});

	it('should fallback nullable FKs to null when parent IDs do not exist', async () => {
		const rinciMissingFkId = Bun.randomUUIDv7();
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{
					...validPayload,
					id: rinciMissingFkId,
					akunId: Bun.randomUUIDv7(),
					kelompokId: Bun.randomUUIDv7(),
					keteranganId: Bun.randomUUIDv7(),
					rkaSubGiatDanaId: Bun.randomUUIDv7(),
					standarHargaId: Bun.randomUUIDv7()
				}
			])
		});
		expect(res.status).toBe(200);

		const saved = await db.query.rkaSubGiatRinci.findFirst({
			where: eq(rkaSubGiatRinci.id, rinciMissingFkId)
		});
		expect(saved).toBeDefined();
		expect(saved?.akunId).toBeNull();
		expect(saved?.kelompokId).toBeNull();
		expect(saved?.keteranganId).toBeNull();
		expect(saved?.rkaSubGiatDanaId).toBeNull();
		expect(saved?.standarHargaId).toBeNull();
	});

	it('should handle null or omitted nullable FKs without query errors', async () => {
		const rinciNullFkId = Bun.randomUUIDv7();
		const {
			akunId: _akunId,
			kelompokId: _kelompokId,
			keteranganId: _keteranganId,
			...payloadWithoutFks
		} = validPayload;

		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{ ...payloadWithoutFks, id: rinciNullFkId, rkaSubGiatDanaId: null, standarHargaId: null }
			])
		});
		expect(res.status).toBe(200);

		const saved = await db.query.rkaSubGiatRinci.findFirst({
			where: eq(rkaSubGiatRinci.id, rinciNullFkId)
		});
		expect(saved).toBeDefined();
		expect(saved?.akunId).toBeNull();
		expect(saved?.kelompokId).toBeNull();
		expect(saved?.keteranganId).toBeNull();
		expect(saved?.rkaSubGiatDanaId).toBeNull();
		expect(saved?.standarHargaId).toBeNull();
	});

	it('should return 422 when rkaSubGiatId does not exist', async () => {
		const missingRkaSubGiatId = Bun.randomUUIDv7();
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{ ...validPayload, id: Bun.randomUUIDv7(), rkaSubGiatId: missingRkaSubGiatId }
			])
		});
		expect(res.status).toBe(422);
		const body = (await res.json()) as { errorCode: string; message: string };
		expect(body.errorCode).toBe('RKA_SUB_GIAT_NOT_FOUND');
	});
});
