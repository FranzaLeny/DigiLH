import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun, mapAkunTahun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaGiat } from '@modules/perencanaan/rka-kegiatan/rka-kegiatan.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import {
	rkaSubGiat,
	rkaSubGiatDana
} from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { rkaSubGiatRinci } from '@modules/perencanaan/rka-sub-kegiatan-rinci/rka-sub-kegiatan-rinci.schema';
import { rkaSubGiatRinciKel } from '@modules/perencanaan/rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.schema';
import { rkaSubGiatRinciKet } from '@modules/perencanaan/rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.schema';
import {
	mapStandarHargaAkun,
	standarHarga
} from '@modules/perencanaan/standar-harga/standar-harga.schema';
import { sumberDana } from '@modules/perencanaan/sumber-dana/sumber-dana.schema';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getSignedAdminUser } from '../../helpers/auth-helper';
import { TAHUN_RKA_SUB_GIAT_RINCI } from '../../helpers/tahun';

const TAHUN = TAHUN_RKA_SUB_GIAT_RINCI; // for unique value in db

const generateUUIDv7 = () => {
	const hex = (len: number) =>
		Array.from({ length: len }, () => Math.floor(Math.random() * 16).toString(16)).join('');
	return `019${hex(5)}-${hex(4)}-7${hex(3)}-8${hex(3)}-${hex(12)}`;
};

// Globals
let authHeader: Record<string, string>;
let adminUserId = '';
let testTahapanId = '';
let testJadwalId = '';
let testRkaGiatId = '';
let testRkaSubGiatId = '';
let testLockedRinciRkaSubGiatId = '';
let testLockedRkaSubGiatId = '';
let testLockedJadwalRkaSubGiatId = '';
let testExpiredRkaSubGiatId = '';
let testJadwalIdForLocked = '';
let testJadwalIdForExpired = '';

// Seeding locked/expired rincian item IDs
let testLockedRinciRinciId = '';
let testLockedBlRinciId = '';
let testLockedJadwalRinciId = '';
let testExpiredRinciId = '';

const testSubGiatId = generateUUIDv7();
const testLockedRinciSubGiatIdVal = generateUUIDv7();
const testLockedSubGiatIdVal = generateUUIDv7();
const testLockedJadwalSubGiatIdVal = generateUUIDv7();
const testExpiredSubGiatIdVal = generateUUIDv7();
const testDaerahId = generateUUIDv7();
const testBidurId = generateUUIDv7();
const testSkpdId = generateUUIDv7();
const testRkaSkpdId = generateUUIDv7();
const testSubSkpdId = generateUUIDv7();
const testProgramId = generateUUIDv7();
const testGiatId = generateUUIDv7();
const testAkunId = generateUUIDv7();
const testBarjasAkunId = generateUUIDv7();
const testBarjasUnmappedAkunId = generateUUIDv7();
const testStandarHargaId = generateUUIDv7();
const testSumberDanaId = generateUUIDv7();
let testRkaSubGiatDanaId = '';

// IDs for testing CRUD
let createdKetId = '';
let createdKatId = '';

const getSubGiatDbInsertData = (
	rkaGiatId: string,
	jadwalId: string,
	createdBy: string,
	subGiatIdVal: string,
	extra: Partial<typeof rkaSubGiat.$inferInsert> = {}
) => {
	const generatedId = extra.id || generateUUIDv7();
	return {
		id: generatedId,
		rkaSubGiatAktifId: extra.rkaSubGiatAktifId || generatedId,
		daerahId: testDaerahId,
		bidurId: testBidurId,
		skpdId: testSkpdId,
		rkaSkpdId: testRkaSkpdId,
		subSkpdId: testSubSkpdId,
		programId: testProgramId,
		giatId: testGiatId,
		subGiatId: subGiatIdVal,
		rkaGiatId,
		jadwalId,
		waktuAwal: 1,
		waktuAkhir: 1,
		kodeUrusan: 'X',
		namaUrusan: 'Urusan Test',
		kodeBidur: 'X',
		namaBidur: 'Bidang Urusan Test',
		kodeSkpd: 'X.XX',
		namaSkpd: 'SKPD Test',
		kodeProgram: 'X.XX.XX',
		namaProgram: 'Program Test',
		kodeGiat: 'X.XX.XX.X.XX',
		namaGiat: 'Kegiatan Test',
		kodeSubGiat: 'X.XX.XX.X.XX.XXXX',
		namaSubGiat: 'Sub Kegiatan Test',
		kodeSbl: 'X.XX.XX.X.XX.XXXX.X.X.X.X',
		pagu: 0,
		paguMurni: 0,
		paguIndikatif: 0,
		paguNDepan: 0,
		paguNLalu: 0,
		paguN2Depan: 0,
		paguN2Lalu: 0,
		rkpdMurni: 0,
		rkpdPak: 0,
		kuaMurni: 0,
		kuaPak: 0,
		createdBy,
		updatedBy: createdBy,
		...extra
	};
};

beforeAll(async () => {
	const { header, user: signedInAdmin } = await getSignedAdminUser();
	authHeader = header;
	adminUserId = signedInAdmin.id;

	// 1. Seed Tahapan
	const [tahap] = await db
		.insert(tahapan)
		.values({
			namaTahap: 'Tahap Rinci Test Tahapan',
			status: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testTahapanId = tahap.id;

	// 2. Seed Jadwal Active
	const [jadwal] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan Rka Rinci',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000), // Future date
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();

	testJadwalId = jadwal.id;

	// 3. Seed Jadwal Locked
	const [jadwalLocked] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan Rka Rinci (Locked)',
			tahapId: testTahapanId,
			waktuMulai: new Date(),
			waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000), // Future date
			status: STATUS.LOCKED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalIdForLocked = jadwalLocked.id;

	// 3.5. Seed Jadwal Expired
	const [jadwalExpired] = await db
		.insert(rkaJadwal)
		.values({
			tahun: TAHUN - 1,
			isPerubahan: 0,
			isSipd: 0,
			geserKhusus: 0,
			namaSubTahap: 'Penyusunan Rka Rinci (Expired)',
			tahapId: testTahapanId,
			waktuMulai: new Date(Date.now() - 48 * 60 * 60 * 1000),
			waktuSelesai: new Date(Date.now() - 24 * 60 * 60 * 1000), // Past date
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testJadwalIdForExpired = jadwalExpired.id;

	// 4. Seed Rka Giat
	const [giat] = await db
		.insert(rkaGiat)
		.values({
			sipdBlId: 301,
			giatId: generateUUIDv7(),
			kodeBl: '5.2.01.01',
			sasaran: 'Sasaran Rinci Test',
			jadwalId: testJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRkaGiatId = giat.id;

	// Seed SKPD
	await db
		.insert(skpd)
		.values({
			id: testSkpdId,
			kode: 'X.XX',
			nama: 'SKPD Test',
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.onConflictDoNothing();

	// Seed RKA SKPD
	await db
		.insert(rkaSkpd)
		.values({
			id: testRkaSkpdId,
			tahun: TAHUN,
			daerahId: testDaerahId,
			skpdId: testSkpdId,
			unitId: testSkpdId,
			batasanPagu: 10000000,
			paguMurni: 10000000,
			pagu: 10000000,
			jadwalId: testJadwalId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.onConflictDoNothing();

	// 5. Seed Rka Sub Giat (Active)
	const [subGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, testSubGiatId, {
				kodeSubGiat: '5.2.01.01.001.E',
				kodeSbl: '5.2.01.01.001.E',
				namaSubGiat: 'Sub Giat Rinci Active'
			})
		)
		.returning();
	testRkaSubGiatId = subGiat.id;

	// 6. Seed Rka Sub Giat (Locked by kunciBlRinci)
	const [lockedRinciSubGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, testLockedRinciSubGiatIdVal, {
				kodeSubGiat: '5.2.01.01.002.E.R',
				kodeSbl: '5.2.01.01.002.E.R',
				namaSubGiat: 'Sub Giat Rinci Locked Rinci',
				kunciBlRinci: 1
			})
		)
		.returning();

	testLockedRinciRkaSubGiatId = lockedRinciSubGiat.id;

	// 6.5. Seed Rka Sub Giat (Locked by kunciBl)
	const [lockedSubGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, testLockedSubGiatIdVal, {
				kodeSubGiat: '5.2.01.01.002.E',
				kodeSbl: '5.2.01.01.002.E',
				namaSubGiat: 'Sub Giat Rinci Locked',
				kunciBl: 1
			})
		)
		.returning();

	testLockedRkaSubGiatId = lockedSubGiat.id;

	// 7. Seed Rka Sub Giat (Locked by locked jadwal)
	const [lockedJadwalSubGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(
				testRkaGiatId,
				testJadwalIdForLocked,
				adminUserId,
				testLockedJadwalSubGiatIdVal,
				{
					kodeSubGiat: '5.2.01.01.003.E',
					kodeSbl: '5.2.01.01.003.E',
					namaSubGiat: 'Sub Giat Rinci Locked Jadwal',
					kunciBlRinci: 0
				}
			)
		)
		.returning();

	testLockedJadwalRkaSubGiatId = lockedJadwalSubGiat.id;

	// 8. Seed Rka Sub Giat (Expired)
	const [expiredSubGiat] = await db
		.insert(rkaSubGiat)
		.values(
			getSubGiatDbInsertData(
				testRkaGiatId,
				testJadwalIdForExpired,
				adminUserId,
				testExpiredSubGiatIdVal,
				{
					kodeSubGiat: '5.2.01.01.004.E',
					kodeSbl: '5.2.01.01.004.E',
					namaSubGiat: 'Sub Giat Rinci Expired',
					kunciBlRinci: 0
				}
			)
		)
		.returning();

	testExpiredRkaSubGiatId = expiredSubGiat.id;

	// Seed master Akun parent level 1..5 + leaf (BTL-GAJI & BARJAS-MODAL) + mapAkunTahun
	await db.insert(akun).values([
		{
			kodeAkun: '5',
			namaAkun: 'BELANJA DAERAH',
			level: 1,
			setInput: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			kodeAkun: '5.1',
			namaAkun: 'BELANJA OPERASI',
			level: 2,
			setInput: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			kodeAkun: '5.1.01',
			namaAkun: 'Belanja Pegawai',
			level: 3,
			setInput: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			kodeAkun: '5.1.01.01',
			namaAkun: 'Belanja Gaji dan Tunjangan ASN',
			level: 4,
			setInput: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			kodeAkun: '5.1.01.01.01',
			namaAkun: 'Belanja Gaji Pokok ASN',
			level: 5,
			setInput: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			kodeAkun: '5.1.02',
			namaAkun: 'Belanja Barang dan Jasa',
			level: 3,
			setInput: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			kodeAkun: '5.1.02.01',
			namaAkun: 'Belanja Barang',
			level: 4,
			setInput: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			kodeAkun: '5.1.02.01.01',
			namaAkun: 'Belanja Barang Pakai Habis',
			level: 5,
			setInput: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			id: testAkunId,
			kodeAkun: '5.1.01.01.01.0001',
			namaAkun: 'Belanja Gaji Pokok Test',
			level: 6,
			isGajiAsn: 1,
			setInput: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			id: testBarjasAkunId,
			kodeAkun: '5.1.02.01.01.0001',
			namaAkun: 'Belanja Alat Tulis Kantor Test',
			level: 6,
			isBarjas: 1,
			setInput: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		},
		{
			id: testBarjasUnmappedAkunId,
			kodeAkun: '5.1.02.01.01.0002',
			namaAkun: 'Belanja Barjas Unmapped Test',
			level: 6,
			isBarjas: 1,
			setInput: 1,
			createdBy: adminUserId,
			updatedBy: adminUserId
		}
	]);
	await db.insert(mapAkunTahun).values([
		{ tahun: TAHUN, akunId: testAkunId },
		{ tahun: TAHUN + 1, akunId: testAkunId },
		{ tahun: TAHUN, akunId: testBarjasAkunId },
		{ tahun: TAHUN, akunId: testBarjasUnmappedAkunId }
	]);

	// Seed master Standar Harga + mapStandarHargaAkun
	await db
		.insert(standarHarga)
		.values({
			id: testStandarHargaId,
			harga: 75000,
			kelompok: 1,
			kodeKelStandarHarga: '1.1.01',
			kodeStandarHarga: 'SH-TEST-001',
			namaKelStandarHarga: 'Alat Tulis Kantor',
			namaStandarHarga: 'Kertas A4 80gr',
			nilaiTkdn: 80,
			satuan: 'Rim',
			tahun: TAHUN,
			tipeStandarHarga: 'SSH',
			status: STATUS.ACTIVE,
			isPdn: 1,
			isSipd: 0,
			spek: 'Putih Polos 500 Lembar',
			createdBy: adminUserId,
			updatedBy: adminUserId
		});
	await db
		.insert(mapStandarHargaAkun)
		.values({ standarHargaId: testStandarHargaId, akunId: testBarjasAkunId });

	// Seed master Sumber Dana
	await db
		.insert(sumberDana)
		.values({
			id: testSumberDanaId,
			kodeDana: '5.1.1',
			namaDana: 'Test Sumber Dana',
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed RKA Sub Kegiatan Dana
	const [danaRow] = await db
		.insert(rkaSubGiatDana)
		.values({
			rkaSubGiatId: testRkaSubGiatId,
			sumberDanaId: testSumberDanaId,
			nama: 'Test Sumber Dana Sub Giat',
			kode: '5.1.1',
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRkaSubGiatDanaId = danaRow.id;

	// Seed Keterangan
	const [ket] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Rinci Seed',
			rkaSubGiatAktifId: subGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	createdKetId = ket.id;

	// Seed Kelompok
	const [kel] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Rinci Seed',
			isPaket: 0,
			rkaSubGiatAktifId: subGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	createdKatId = kel.id;

	// Helper to seed rincian item in DB
	const seedRincianItem = async (
		targetSubGiatId: string,
		targetKetId: string,
		targetKelId: string
	) => {
		const [danaRow] = await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: targetSubGiatId,
				sumberDanaId: testSumberDanaId,
				nama: 'Test Sumber Dana Sub Giat',
				kode: '5.1.1',
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const [row] = await db
			.insert(rkaSubGiatRinci)
			.values({
				rkaSubGiatId: targetSubGiatId,
				keteranganId: targetKetId,
				kelompokId: targetKelId,
				akunId: testAkunId,
				rkaSubGiatDanaId: danaRow.id,
				jenisBl: 'BARJAS-MODAL',
				kodeAkun: '5.1.02.01.01.0001',
				hargaSatuan: 50000,
				hargaSatuanMurni: 50000,
				setSisaKontrak: 0,
				sshLocked: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		return row.id;
	};

	// Seed rincian items under locked/expired sub giats
	const [ketLockedRinci] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Locked Rinci',
			rkaSubGiatAktifId: lockedRinciSubGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	const [kelLockedRinci] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Locked Rinci',
			isPaket: 0,
			rkaSubGiatAktifId: lockedRinciSubGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedRinciRinciId = await seedRincianItem(
		lockedRinciSubGiat.id,
		ketLockedRinci.id,
		kelLockedRinci.id
	);

	const [ketLockedBl] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Locked BL',
			rkaSubGiatAktifId: lockedSubGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	const [kelLockedBl] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Locked BL',
			isPaket: 0,
			rkaSubGiatAktifId: lockedSubGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedBlRinciId = await seedRincianItem(lockedSubGiat.id, ketLockedBl.id, kelLockedBl.id);

	const [ketExpired] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Expired',
			rkaSubGiatAktifId: expiredSubGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	const [kelExpired] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Expired',
			isPaket: 0,
			rkaSubGiatAktifId: expiredSubGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testExpiredRinciId = await seedRincianItem(expiredSubGiat.id, ketExpired.id, kelExpired.id);

	const [ketLockedJadwal] = await db
		.insert(rkaSubGiatRinciKet)
		.values({
			nama: 'Keterangan Locked Jadwal',
			rkaSubGiatAktifId: lockedJadwalSubGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	const [kelLockedJadwal] = await db
		.insert(rkaSubGiatRinciKel)
		.values({
			nama: 'Kelompok Locked Jadwal',
			isPaket: 0,
			rkaSubGiatAktifId: lockedJadwalSubGiat.rkaSubGiatAktifId,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testLockedJadwalRinciId = await seedRincianItem(
		lockedJadwalSubGiat.id,
		ketLockedJadwal.id,
		kelLockedJadwal.id
	);
});

describe('POST /perencanaan/rka/sub-kegiatan/rinci', () => {
	it('should return 422 when creating on locked jadwal', async () => {
		const payload = {
			rkaSubGiatId: testLockedJadwalRkaSubGiatId,
			keteranganId: generateUUIDv7(),
			kelompokId: generateUUIDv7(),
			akunId: testAkunId,
			rkaSubGiatDanaId: generateUUIDv7(),
			jenisBl: 'BTL-GAJI',
			vol1: 1,
			sat1: 'Unit',
			hargaSatuan: 50000
		};

		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		const data = (await res.json()) as any;
		expect(res.status).toBe(422);
		expect(data.errorCode).toBe('JADWAL_LOCKED');
	});

	it('should successfully create rincian item', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 2,
				sat1: 'Bulan',
				hargaSatuan: 50000
			})
		});
		const data = (await res.json()) as any;

		expect(res.status).toBe(201);
		expect(data).toHaveProperty('id');
		expect(data.jenisBl).toBe('BTL-GAJI');
		expect(data.kodeAkun).toBe('5.1.01.01.01.0001');
		expect(data.volume).toBe(2);
		expect(data.koefisien).toBe('2 Bulan');
		expect(data.totalHarga).toBe(100000);
	});

	it('should return 422 when creating on locked RINCIAN RKA Sub Giat', async () => {
		const payload = {
			rkaSubGiatId: testLockedRinciRkaSubGiatId,
			keteranganId: generateUUIDv7(),
			kelompokId: generateUUIDv7(),
			akunId: testAkunId,
			rkaSubGiatDanaId: generateUUIDv7(),
			jenisBl: 'BTL-GAJI',
			vol1: 1,
			sat1: 'Unit',
			hargaSatuan: 50000
		};

		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		const data = (await res.json()) as any;
		expect(res.status).toBe(422);
		expect(data.errorCode).toBe('RKA_SUB_KEGIATAN_RINCI_LOCKED');
	});

	it('should return 422 when creating on locked RKA Sub Giat', async () => {
		const payload = {
			rkaSubGiatId: testLockedRkaSubGiatId,
			keteranganId: generateUUIDv7(),
			kelompokId: generateUUIDv7(),
			akunId: testAkunId,
			rkaSubGiatDanaId: generateUUIDv7(),
			jenisBl: 'BTL-GAJI',
			vol1: 1,
			sat1: 'Unit',
			hargaSatuan: 50000
		};

		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		const data = (await res.json()) as any;
		expect(res.status).toBe(422);
		expect(data.errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');
	});

	it('should return 422 when creating on expired jadwal', async () => {
		const payload = {
			rkaSubGiatId: testExpiredRkaSubGiatId,
			keteranganId: generateUUIDv7(),
			kelompokId: generateUUIDv7(),
			akunId: testAkunId,
			rkaSubGiatDanaId: generateUUIDv7(),
			jenisBl: 'BTL-GAJI',
			vol1: 1,
			sat1: 'Unit',
			hargaSatuan: 50000
		};

		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		const data = (await res.json()) as any;
		expect(res.status).toBe(422);
		expect(data.errorCode).toBe('JADWAL_EXPIRED');
	});
});

describe('GET /perencanaan/rka/sub-kegiatan/rinci', () => {
	it('should verify testRkaSubGiatId exists in DB', async () => {
		const found = await db.query.rkaSubGiat.findFirst({ where: eq(rkaSubGiat.id, testRkaSubGiatId) });
		expect(found).toBeDefined();
		expect(found?.id).toBe(testRkaSubGiatId);
	});

	it('should return 404 when rkaSubGiatId does not exist', async () => {
		const res = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci?rkaSubGiatId=${generateUUIDv7()}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(404);
		expect(((await res.json()) as any).errorCode).toBe('DATA_NOT_FOUND');
	});

	it('should list 10-level hierarchical rows in Murni mode (isPerubahan = 0) and reject unknown query params', async () => {
		const tempSubGiatIdVal = generateUUIDv7();
		const {
			id: _,
			rkaSubGiatAktifId: __,
			createdBy: ___,
			updatedBy: ____,
			...payload
		} = getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, tempSubGiatIdVal, {
			kodeSubGiat: '5.2.01.01.994.E',
			kodeSbl: '5.2.01.01.994.E',
			namaSubGiat: 'Temp Sub Giat Item Tree'
		});
		const resSubGiat = await app.request('/perencanaan/rka/sub-kegiatan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		expect(resSubGiat.status).toBe(201);
		const tempSubGiat = (await resSubGiat.json()) as any;

		// Empty sub giat -> 200 { items: [], totalHarga: 0, totalHargaMurni: 0 }
		const resEmpty = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci?rkaSubGiatId=${tempSubGiat.id}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resEmpty.status).toBe(200);
		expect((await resEmpty.json()) as any).toEqual({ items: [], totalHarga: 0, totalHargaMurni: 0 });

		const resKetApple = await app.request('/perencanaan/rka/sub-kegiatan/keterangan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Apple Keterangan', rkaSubGiatId: tempSubGiat.id })
		});
		expect(resKetApple.status).toBe(201);
		const tempKetApple = (await resKetApple.json()) as any;

		const resKetBanana = await app.request('/perencanaan/rka/sub-kegiatan/keterangan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Banana Keterangan', rkaSubGiatId: tempSubGiat.id })
		});
		expect(resKetBanana.status).toBe(201);
		const tempKetBanana = (await resKetBanana.json()) as any;

		const resKel = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Kat Temp Rinci Search', isPaket: 1, rkaSubGiatId: tempSubGiat.id })
		});
		expect(resKel.status).toBe(201);
		const tempKel = (await resKel.json()) as any;

		const [tempDanaRow] = await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: tempSubGiat.id,
				sumberDanaId: testSumberDanaId,
				nama: 'Test Sumber Dana Sub Giat',
				kode: '5.1.1',
				sipdId: 1001,
				sipdSumberDanaId: 5001,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const resApple = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: tempSubGiat.id,
				keteranganId: tempKetApple.id,
				kelompokId: tempKel.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: tempDanaRow.id,
				jenisBl: 'BTL-GAJI',
				lokusAkunTeks: 'Lokus Test',
				vol1: 2,
				sat1: 'Unit',
				hargaSatuan: 10000
			})
		});
		expect(resApple.status).toBe(201);

		const resBanana = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: tempSubGiat.id,
				keteranganId: tempKetBanana.id,
				kelompokId: tempKel.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: tempDanaRow.id,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 20000
			})
		});
		expect(resBanana.status).toBe(201);

		const resTree = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci?rkaSubGiatId=${tempSubGiat.id}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resTree.status).toBe(200);
		const treeData = (await resTree.json()) as any;
		expect(treeData.totalHarga).toBe(40000);
		expect(treeData.totalHargaMurni).toBe(0);
		expect(treeData.items.map((r: any) => r.group)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 8, 9, 10]);

		const group7 = treeData.items.find((r: any) => r.group === 7);
		expect(group7.namaDana).toBe('Test Sumber Dana Sub Giat');
		expect(group7.isPaket).toBe(1);
		expect(group7.totalHarga).toBe(40000);

		const group9First = treeData.items.find((r: any) => r.group === 9);
		expect(group9First.satuan).toBe('Unit');
		expect(group9First.volume).toEqual([2]);
		expect(group9First.volumeMurni).toBe(0);
		expect(group9First.jenisBl).toBe('BTL-GAJI');
		expect(group9First.lokusAkunTeks).toBe('Lokus Test');
		expect(group9First.isSipdDanaMismatch).toBe(false);

		const group10 = treeData.items[treeData.items.length - 1];
		expect(group10.group).toBe(10);
		expect(group10.uraian).toBe('JUMLAH SUB KEGIATAN');
		expect(group10.totalHarga).toBe(40000);

		// Unknown query param like ?search= must be rejected with 400
		const resUnknownParam = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci?rkaSubGiatId=${tempSubGiat.id}&search=Apple`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resUnknownParam.status).toBe(400);
	});

	it('should build 10-level hierarchy in Perubahan mode (isPerubahan = 1), split kelompok by dana, and detect sipdDanaMismatch', async () => {
		const [perubahanJadwal] = await db
			.insert(rkaJadwal)
			.values({
				tahun: TAHUN + 2,
				isPerubahan: 1,
				isSipd: 0,
				geserKhusus: 0,
				namaSubTahap: 'Jadwal Perubahan Tree Test',
				tahapId: testTahapanId,
				waktuMulai: new Date(),
				waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [subGiatP] = await db
			.insert(rkaSubGiat)
			.values(
				getSubGiatDbInsertData(testRkaGiatId, perubahanJadwal.id, adminUserId, generateUUIDv7(), {
					kodeSubGiat: '5.2.01.01.993.PT',
					kodeSbl: '5.2.01.01.993.PT',
					namaSubGiat: 'Sub Giat Perubahan Tree'
				})
			)
			.returning();
		const [ketP] = await db
			.insert(rkaSubGiatRinciKet)
			.values({
				nama: 'Ket Perubahan Tree',
				rkaSubGiatAktifId: subGiatP.rkaSubGiatAktifId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [kelP] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kel Perubahan Tree',
				isPaket: 0,
				rkaSubGiatAktifId: subGiatP.rkaSubGiatAktifId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [dana1] = await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: subGiatP.id,
				sumberDanaId: testSumberDanaId,
				nama: 'Dana Satu',
				kode: '5.1.1',
				sipdId: 201,
				sipdSumberDanaId: 7001,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [dana2] = await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: subGiatP.id,
				sumberDanaId: testSumberDanaId,
				nama: 'Dana Dua',
				kode: '5.1.2',
				sipdId: 202,
				sipdSumberDanaId: 7002,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		await db.insert(rkaSubGiatRinci).values([
			// 1. Murni aktif (sipdDanaId cocok)
			{
				rkaSubGiatId: subGiatP.id,
				keteranganId: ketP.id,
				kelompokId: kelP.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: dana1.id,
				sipdDanaId: 7001,
				jenisBl: 'BTL-GAJI',
				kodeAkun: '5.1.01.01.01.0001',
				namaStandarHarga: 'A - Murni Aktif',
				spek: 'Spec 1',
				vol1: 2,
				sat1: 'Bulan',
				volume: 2,
				volumeMurni: 1,
				koefisien: '2 Bulan',
				koefisienMurni: '1 Bulan',
				hargaSatuan: 50000,
				hargaSatuanMurni: 50000,
				totalHarga: 100000,
				totalHargaMurni: 50000,
				setSisaKontrak: 0,
				sshLocked: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			},
			// 2. Murni dinolkan (vol1 = 0, totalHarga = 0, totalHargaMurni = 40000, sipdDanaId mismatch)
			{
				rkaSubGiatId: subGiatP.id,
				keteranganId: ketP.id,
				kelompokId: kelP.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: dana1.id,
				sipdDanaId: 999999,
				jenisBl: 'BTL-GAJI',
				kodeAkun: '5.1.01.01.01.0001',
				namaStandarHarga: 'B - Murni Dinolkan',
				spek: 'Spec 2',
				vol1: 0,
				sat1: 'Hari',
				volume: 0,
				volumeMurni: 2,
				koefisien: '0 Hari',
				koefisienMurni: '2 Hari x 1 Orang',
				hargaSatuan: 20000,
				hargaSatuanMurni: 20000,
				totalHarga: 0,
				totalHargaMurni: 40000,
				setSisaKontrak: 0,
				sshLocked: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			},
			// 3. Item baru di kelompok sama namun dana2 berbeda (lokal: sipdDanaId = null -> false mismatch)
			{
				rkaSubGiatId: subGiatP.id,
				keteranganId: ketP.id,
				kelompokId: kelP.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: dana2.id,
				sipdDanaId: null,
				jenisBl: 'BTL-GAJI',
				kodeAkun: '5.1.01.01.01.0001',
				namaStandarHarga: 'C - Item Baru Dana 2',
				spek: 'Spec 3',
				vol1: 1,
				sat1: 'Paket',
				volume: 1,
				volumeMurni: 0,
				koefisien: '1 Paket',
				koefisienMurni: null,
				hargaSatuan: 30000,
				hargaSatuanMurni: 0,
				totalHarga: 30000,
				totalHargaMurni: 0,
				setSisaKontrak: 0,
				sshLocked: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			},
			// 4. Item isDeleted = true (totalHarga = 0 && totalHargaMurni = 0)
			{
				rkaSubGiatId: subGiatP.id,
				keteranganId: ketP.id,
				kelompokId: kelP.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: dana2.id,
				sipdDanaId: null,
				jenisBl: 'BTL-GAJI',
				kodeAkun: '5.1.01.01.01.0001',
				namaStandarHarga: 'D - Item Deleted',
				spek: 'Spec 4',
				vol1: 0,
				sat1: 'Unit',
				volume: 0,
				volumeMurni: 0,
				koefisien: '0 Unit',
				koefisienMurni: null,
				hargaSatuan: 10000,
				hargaSatuanMurni: 0,
				totalHarga: 0,
				totalHargaMurni: 0,
				setSisaKontrak: 0,
				sshLocked: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			}
		]);

		const res = await app.request(`/perencanaan/rka/sub-kegiatan/rinci?rkaSubGiatId=${subGiatP.id}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.totalHarga).toBe(130000);
		expect(data.totalHargaMurni).toBe(90000);

		const group7Rows = data.items.filter((r: any) => r.group === 7);
		expect(group7Rows.length).toBe(2);
		expect(group7Rows.map((r: any) => r.namaDana).sort()).toEqual(['Dana Dua', 'Dana Satu']);

		const itemRows = data.items.filter((r: any) => r.group === 9);
		const murniAktif = itemRows.find((r: any) => r.uraian === 'A - Murni Aktif');
		const murniNol = itemRows.find((r: any) => r.uraian === 'B - Murni Dinolkan');
		const baruDana2 = itemRows.find((r: any) => r.uraian === 'C - Item Baru Dana 2');
		const deletedItem = itemRows.find((r: any) => r.uraian === 'D - Item Deleted');

		expect(murniAktif.isSipdDanaMismatch).toBe(false);
		expect(murniAktif.selisih).toBe(50000);
		expect(murniNol.isSipdDanaMismatch).toBe(true);
		expect(murniNol.selisih).toBe(-40000);
		expect(murniNol.satuanMurni).toBe('Hari x Orang');
		expect(baruDana2.isSipdDanaMismatch).toBe(false);
		expect(baruDana2.selisih).toBe(30000);
		expect(deletedItem.isDeleted).toBe(true);
	});
});

describe('GET /perencanaan/rka/sub-kegiatan/rinci/:id', () => {
	it('should return detail rincian with relations', async () => {
		const resCreated = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resCreated.status).toBe(201);
		const createdRinci = (await resCreated.json()) as any;

		const res = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${createdRinci.id}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(createdRinci.id);
		expect(data).toHaveProperty('keterangan');
		expect(data).toHaveProperty('kelompok');
		expect(data).toHaveProperty('rkaSubGiat');
		expect(data).toHaveProperty('akun');
		expect(data).toHaveProperty('rkaSubGiatDana');
	});
});

describe('PATCH /perencanaan/rka/sub-kegiatan/rinci/:id', () => {
	it('should successfully update rincian item', async () => {
		const resCreated = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				vol1: 1,
				sat1: 'Unit',
				jenisBl: 'BTL-GAJI',
				hargaSatuan: 50000
			})
		});
		expect(resCreated.status).toBe(201);
		const createdRinci = (await resCreated.json()) as any;

		const res = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${createdRinci.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ vol1: 2, sat1: 'Unit', hargaSatuan: 60000 })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.hargaSatuan).toBe(60000);
		expect(data.volume).toBe(2);
		expect(data.totalHarga).toBe(120000);
	});
});

describe('PATCH & DELETE /perencanaan/rka/sub-kegiatan/rinci/:id (Lock/Expired Enforcement)', () => {
	it('should fail updating and deleting rincian item on locked/expired schedules', async () => {
		// 1. Try updating locked rinci (should fail with RKA_SUB_KEGIATAN_RINCI_LOCKED)
		const resUpdateLockedRinci = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${testLockedRinciRinciId}`,
			{
				method: 'PATCH',
				headers: authHeader,
				body: JSON.stringify({ vol1: 2, sat1: 'Unit', hargaSatuan: 60000 })
			}
		);
		expect(resUpdateLockedRinci.status).toBe(422);
		expect(((await resUpdateLockedRinci.json()) as any).errorCode).toBe(
			'RKA_SUB_KEGIATAN_RINCI_LOCKED'
		);

		// 2. Try updating locked BL (should fail with RKA_SUB_KEGIATAN_LOCKED)
		const resUpdateLocked = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${testLockedBlRinciId}`,
			{
				method: 'PATCH',
				headers: authHeader,
				body: JSON.stringify({ vol1: 2, sat1: 'Unit', hargaSatuan: 60000 })
			}
		);
		expect(resUpdateLocked.status).toBe(422);
		expect(((await resUpdateLocked.json()) as any).errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');

		// 3. Try deleting locked BL (should fail with RKA_SUB_KEGIATAN_LOCKED)
		const resDeleteLocked = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${testLockedBlRinciId}`,
			{ method: 'DELETE', headers: authHeader }
		);
		expect(resDeleteLocked.status).toBe(422);
		expect(((await resDeleteLocked.json()) as any).errorCode).toBe('RKA_SUB_KEGIATAN_LOCKED');

		// 4. Try updating expired (should fail with JADWAL_EXPIRED)
		const resUpdateExpired = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${testExpiredRinciId}`,
			{
				method: 'PATCH',
				headers: authHeader,
				body: JSON.stringify({ vol1: 2, sat1: 'Unit', hargaSatuan: 60000 })
			}
		);
		expect(resUpdateExpired.status).toBe(422);
		expect(((await resUpdateExpired.json()) as any).errorCode).toBe('JADWAL_EXPIRED');

		// 5. Try deleting expired (should fail with JADWAL_EXPIRED)
		const resDeleteExpired = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${testExpiredRinciId}`,
			{ method: 'DELETE', headers: authHeader }
		);
		expect(resDeleteExpired.status).toBe(422);
		expect(((await resDeleteExpired.json()) as any).errorCode).toBe('JADWAL_EXPIRED');

		// 6. Try deleting locked rinci (should fail with RKA_SUB_KEGIATAN_RINCI_LOCKED)
		const resDeleteLockedRinci = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${testLockedRinciRinciId}`,
			{ method: 'DELETE', headers: authHeader }
		);
		expect(resDeleteLockedRinci.status).toBe(422);
		expect(((await resDeleteLockedRinci.json()) as any).errorCode).toBe(
			'RKA_SUB_KEGIATAN_RINCI_LOCKED'
		);

		// 7. Try updating locked jadwal (should fail with JADWAL_LOCKED)
		const resUpdateLockedJadwal = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${testLockedJadwalRinciId}`,
			{
				method: 'PATCH',
				headers: authHeader,
				body: JSON.stringify({ vol1: 2, sat1: 'Unit', hargaSatuan: 60000 })
			}
		);
		expect(resUpdateLockedJadwal.status).toBe(422);
		expect(((await resUpdateLockedJadwal.json()) as any).errorCode).toBe('JADWAL_LOCKED');

		// 8. Try deleting locked jadwal (should fail with JADWAL_LOCKED)
		const resDeleteLockedJadwal = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${testLockedJadwalRinciId}`,
			{ method: 'DELETE', headers: authHeader }
		);
		expect(resDeleteLockedJadwal.status).toBe(422);
		expect(((await resDeleteLockedJadwal.json()) as any).errorCode).toBe('JADWAL_LOCKED');
	});
});

describe('DELETE /perencanaan/rka/sub-kegiatan/rinci/:id', () => {
	it('should successfully delete all created records', async () => {
		const resKet = await app.request('/perencanaan/rka/sub-kegiatan/keterangan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ nama: 'Keterangan Delete Test', rkaSubGiatId: testRkaSubGiatId })
		});
		const tempKet = (await resKet.json()) as any;

		const resKel = await app.request('/perencanaan/rka/sub-kegiatan/kelompok', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				nama: 'Kategori Delete Test',
				isPaket: 1,
				rkaSubGiatId: testRkaSubGiatId
			})
		});
		const tempKel = (await resKel.json()) as any;

		// Delete Rinci Item
		const resCreated = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: tempKet.id,
				kelompokId: tempKel.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				vol1: 1,
				sat1: 'Unit',
				jenisBl: 'BTL-GAJI',
				hargaSatuan: 50000
			})
		});
		expect(resCreated.status).toBe(201);
		const createdRinci = (await resCreated.json()) as any;
		const resRinci = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${createdRinci.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resRinci.status).toBe(200);
	});
});

describe('Rincian Business Rules (Standar Harga, Manual, Koefisien, Perubahan Murni)', () => {
	it('should require standarHargaId for BARJAS-MODAL', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testBarjasAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BARJAS-MODAL',
				vol1: 2,
				sat1: 'Rim',
				hargaSatuan: 1000
			})
		});
		expect(res.status).toBe(422);
		expect(((await res.json()) as any).errorCode).toBe('STANDAR_HARGA_REQUIRED');
	});

	it('should reject BARJAS-MODAL when standarHarga is not mapped to akunId', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testBarjasUnmappedAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BARJAS-MODAL',
				standarHargaId: testStandarHargaId,
				vol1: 2,
				sat1: 'Rim',
				hargaSatuan: 1000
			})
		});
		expect(res.status).toBe(422);
		expect(((await res.json()) as any).errorCode).toBe('STANDAR_HARGA_AKUN_MISMATCH');
	});

	it('should overwrite hargaSatuan from Standar Harga and compute PPN for BARJAS-MODAL', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testBarjasAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BARJAS-MODAL',
				standarHargaId: testStandarHargaId,
				vol1: 2,
				sat1: 'Orang',
				vol2: 3,
				sat2: 'Hari',
				pajak: 11,
				hargaSatuan: 1 // Client tampering should be overwritten with 75000
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data.hargaSatuan).toBe(75000);
		expect(data.kodeStandarHarga).toBe('SH-TEST-001');
		expect(data.namaStandarHarga).toBe('Kertas A4 80gr');
		expect(data.volume).toBe(6);
		expect(data.koefisien).toBe('2 Orang x 3 Hari');
		// 6 * 75000 = 450000; + 11% = 499500
		expect(data.totalHarga).toBe(499500);
	});

	it('should force pajak=0 and clear standarHargaId on manual BTL-GAJI', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				standarHargaId: testStandarHargaId,
				vol1: 1,
				sat1: 'Tahun',
				pajak: 11,
				hargaSatuan: 100000
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data.standarHargaId).toBeNull();
		expect(data.pajak).toBe(0);
		expect(data.totalHarga).toBe(100000);
	});

	it('should reject mismatched vol2/sat2 pairs with 400', async () => {
		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Tahun',
				vol2: 2,
				hargaSatuan: 50000
			})
		});
		expect(res.status).toBe(400);
	});

	it('should reject operations on non-active (DRAFT) jadwal with JADWAL_NOT_ACTIVE', async () => {
		const [draftJadwal] = await db
			.insert(rkaJadwal)
			.values({
				tahun: TAHUN,
				isPerubahan: 0,
				isSipd: 0,
				geserKhusus: 0,
				namaSubTahap: 'Jadwal Draft Rinci Test',
				tahapId: testTahapanId,
				waktuMulai: new Date(),
				waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [draftSubGiat] = await db
			.insert(rkaSubGiat)
			.values(
				getSubGiatDbInsertData(testRkaGiatId, draftJadwal.id, adminUserId, generateUUIDv7(), {
					kodeSubGiat: '5.2.01.01.999.D',
					kodeSbl: '5.2.01.01.999.D',
					namaSubGiat: 'Sub Giat Draft Jadwal'
				})
			)
			.returning();

		const res = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: draftSubGiat.id,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(res.status).toBe(422);
		expect(((await res.json()) as any).errorCode).toBe('JADWAL_NOT_ACTIVE');
	});

	it('should enforce perubahan rules for murni vs new items', async () => {
		const [perubahanJadwal] = await db
			.insert(rkaJadwal)
			.values({
				tahun: TAHUN + 1,
				isPerubahan: 1,
				isSipd: 0,
				geserKhusus: 0,
				namaSubTahap: 'Jadwal Perubahan Rinci Test',
				tahapId: testTahapanId,
				waktuMulai: new Date(),
				waktuSelesai: new Date(Date.now() + 24 * 60 * 60 * 1000),
				status: STATUS.ACTIVE,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [perubahanSubGiat] = await db
			.insert(rkaSubGiat)
			.values(
				getSubGiatDbInsertData(testRkaGiatId, perubahanJadwal.id, adminUserId, generateUUIDv7(), {
					kodeSubGiat: '5.2.01.01.998.P',
					kodeSbl: '5.2.01.01.998.P',
					namaSubGiat: 'Sub Giat Perubahan'
				})
			)
			.returning();
		const [ketP] = await db
			.insert(rkaSubGiatRinciKet)
			.values({
				nama: 'Ket Perubahan',
				rkaSubGiatAktifId: perubahanSubGiat.rkaSubGiatAktifId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [kelP] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kel Perubahan',
				isPaket: 0,
				rkaSubGiatAktifId: perubahanSubGiat.rkaSubGiatAktifId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [danaP] = await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: perubahanSubGiat.id,
				sumberDanaId: testSumberDanaId,
				nama: 'Dana Perubahan',
				kode: '5.1.1',
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [murniRinci] = await db
			.insert(rkaSubGiatRinci)
			.values({
				rkaSubGiatId: perubahanSubGiat.id,
				keteranganId: ketP.id,
				kelompokId: kelP.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: danaP.id,
				jenisBl: 'BTL-GAJI',
				kodeAkun: '5.1.01.01.01.0001',
				vol1: 2,
				sat1: 'Bulan',
				volume: 2,
				volumeMurni: 2,
				koefisien: '2 Bulan',
				koefisienMurni: '2 Bulan',
				hargaSatuan: 50000,
				hargaSatuanMurni: 50000,
				totalHarga: 100000,
				totalHargaMurni: 100000,
				setSisaKontrak: 0,
				sshLocked: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		// 1. Delete murni item -> blocked
		const resDelMurni = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${murniRinci.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resDelMurni.status).toBe(422);
		expect(((await resDelMurni.json()) as any).errorCode).toBe('RINCIAN_MURNI_CANNOT_BE_DELETED');

		// 2. Patch immutable field on murni item -> blocked
		const resPatchImmutable = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${murniRinci.id}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ jenisBl: 'BARJAS-MODAL' }) }
		);
		expect(resPatchImmutable.status).toBe(422);
		expect(((await resPatchImmutable.json()) as any).errorCode).toBe('RINCIAN_MURNI_IMMUTABLE_FIELD');

		// 3. Patch vol1: 0 on murni item -> allowed
		const resZeroVol = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${murniRinci.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ vol1: 0 })
		});
		expect(resZeroVol.status).toBe(200);
		const zeroData = (await resZeroVol.json()) as any;
		expect(zeroData.volume).toBe(0);
		expect(zeroData.totalHarga).toBe(0);

		// 4. Newly created item on perubahan jadwal -> can be deleted
		const resNew = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: perubahanSubGiat.id,
				keteranganId: ketP.id,
				kelompokId: kelP.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: danaP.id,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 25000
			})
		});
		expect(resNew.status).toBe(201);
		const newItem = (await resNew.json()) as any;

		const resDelNew = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${newItem.id}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resDelNew.status).toBe(200);
	});

	it('should validate volume-satuan pairs, compute guards, relations, standar harga, and anti-tampering via HTTP', async () => {
		// Create a baseline BTL-GAJI item for PATCH tests
		const resBase = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 2,
				sat1: 'Bulan',
				hargaSatuan: 50000
			})
		});
		expect(resBase.status).toBe(201);
		const baseItem = (await resBase.json()) as any;

		// 1. Validator volume-satuan pairs (400)
		const resVol0WithVol2 = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${baseItem.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ vol1: 0, vol2: 2, sat2: 'Hari' })
		});
		expect(resVol0WithVol2.status).toBe(400);

		const resNullSat1 = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${baseItem.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ vol1: 2, sat1: null })
		});
		expect(resNullSat1.status).toBe(400);

		const resSat2WithoutVol2 = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				sat2: 'Hari',
				hargaSatuan: 50000
			})
		});
		expect(resSat2WithoutVol2.status).toBe(400);

		// 2. Compute volume & satuan guards in service (422)
		const resZeroNonMurni = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${baseItem.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ vol1: 0 })
		});
		expect(resZeroNonMurni.status).toBe(422);
		expect(((await resZeroNonMurni.json()) as any).errorCode).toBe('VOLUME_REQUIRED');

		const resClearSat1 = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${baseItem.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ sat1: null })
		});
		expect(resClearSat1.status).toBe(422);
		expect(((await resClearSat1.json()) as any).errorCode).toBe('SATUAN_REQUIRED');

		const syncedNullVolId = generateUUIDv7();
		const resSyncNullVol = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify([
				{
					id: syncedNullVolId,
					jenisBl: 'BTL-GAJI',
					kodeAkun: '5.1.01.01.01.0001',
					hargaSatuan: 50000,
					totalHarga: 50000,
					akunId: testAkunId,
					rkaSubGiatId: testRkaSubGiatId,
					kelompokId: createdKatId,
					keteranganId: createdKetId,
					rkaSubGiatDanaId: testRkaSubGiatDanaId,
					vol1: null,
					sat1: 'Unit',
					sipdId: 0
				}
			])
		});

		expect(resSyncNullVol.status).toBe(200);

		const resPatchNullVol = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${syncedNullVolId}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ hargaSatuan: 60000 }) }
		);
		expect(resPatchNullVol.status).toBe(422);
		expect(((await resPatchNullVol.json()) as any).errorCode).toBe('VOLUME_REQUIRED');

		// 3. Relation integrity (404 & 422)
		const otherSubGiat = await db
			.insert(rkaSubGiat)
			.values(
				getSubGiatDbInsertData(testRkaGiatId, testJadwalId, adminUserId, generateUUIDv7(), {
					kodeSubGiat: '5.2.01.01.997.REL',
					kodeSbl: '5.2.01.01.997.REL',
					namaSubGiat: 'Sub Giat Other Relation'
				})
			)
			.returning();
		const otherSubGiatRow = otherSubGiat[0];
		const [otherKel] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Other Kel',
				isPaket: 0,
				rkaSubGiatAktifId: otherSubGiatRow.rkaSubGiatAktifId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [otherKet] = await db
			.insert(rkaSubGiatRinciKet)
			.values({
				nama: 'Other Ket',
				rkaSubGiatAktifId: otherSubGiatRow.rkaSubGiatAktifId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [otherDana] = await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: otherSubGiatRow.id,
				sumberDanaId: testSumberDanaId,
				nama: 'Other Dana',
				kode: '5.1.1',
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const resAkun404 = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: generateUUIDv7(),
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resAkun404.status).toBe(404);

		const resAkunMismatch = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testBarjasAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resAkunMismatch.status).toBe(422);
		expect(((await resAkunMismatch.json()) as any).errorCode).toBe('AKUN_INVALID_FOR_JENIS_BL');

		const resKel404 = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: generateUUIDv7(),
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resKel404.status).toBe(404);

		const resKelWrongSubGiat = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: otherKel.id,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resKelWrongSubGiat.status).toBe(422);
		expect(((await resKelWrongSubGiat.json()) as any).errorCode).toBe('INVALID_RELATION');

		const resKet404 = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: generateUUIDv7(),
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resKet404.status).toBe(404);

		const resKetWrongSubGiat = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: otherKet.id,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resKetWrongSubGiat.status).toBe(422);
		expect(((await resKetWrongSubGiat.json()) as any).errorCode).toBe('INVALID_RELATION');

		const resDana404 = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: generateUUIDv7(),
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resDana404.status).toBe(404);

		const resDanaWrongSubGiat = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: otherDana.id,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 50000
			})
		});
		expect(resDanaWrongSubGiat.status).toBe(422);
		expect(((await resDanaWrongSubGiat.json()) as any).errorCode).toBe('INVALID_RELATION');

		// 4. Standar Harga & Manual Pricing validation
		const resSh404 = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testBarjasAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BARJAS-MODAL',
				standarHargaId: generateUUIDv7(),
				vol1: 1,
				sat1: 'Rim',
				hargaSatuan: 1000
			})
		});
		expect(resSh404.status).toBe(404);

		const [shWrongYear] = await db
			.insert(standarHarga)
			.values({
				harga: 10000,
				kelompok: 1,
				kodeKelStandarHarga: '1.1.01',
				kodeStandarHarga: 'SH-WRONG-YR',
				namaKelStandarHarga: 'ATK',
				namaStandarHarga: 'Wrong Year',
				nilaiTkdn: 80,
				satuan: 'Rim',
				tahun: TAHUN + 99,
				tipeStandarHarga: 'SSH',
				status: STATUS.ACTIVE,
				isPdn: 1,
				isSipd: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const resShWrongYear = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testBarjasAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BARJAS-MODAL',
				standarHargaId: shWrongYear.id,
				vol1: 1,
				sat1: 'Rim',
				hargaSatuan: 1000
			})
		});
		expect(resShWrongYear.status).toBe(422);
		expect(((await resShWrongYear.json()) as any).errorCode).toBe('STANDAR_HARGA_TAHUN_MISMATCH');

		const [shDraft] = await db
			.insert(standarHarga)
			.values({
				harga: 10000,
				kelompok: 1,
				kodeKelStandarHarga: '1.1.01',
				kodeStandarHarga: 'SH-DRAFT',
				namaKelStandarHarga: 'ATK',
				namaStandarHarga: 'Draft SH',
				nilaiTkdn: 80,
				satuan: 'Rim',
				tahun: TAHUN,
				tipeStandarHarga: 'SSH',
				status: STATUS.DRAFT,
				isPdn: 1,
				isSipd: 0,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const resShDraft = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testBarjasAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BARJAS-MODAL',
				standarHargaId: shDraft.id,
				vol1: 1,
				sat1: 'Rim',
				hargaSatuan: 1000
			})
		});
		expect(resShDraft.status).toBe(422);
		expect(((await resShDraft.json()) as any).errorCode).toBe('STANDAR_HARGA_INACTIVE');

		const resZeroHarga = await app.request('/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				rkaSubGiatId: testRkaSubGiatId,
				keteranganId: createdKetId,
				kelompokId: createdKatId,
				akunId: testAkunId,
				rkaSubGiatDanaId: testRkaSubGiatDanaId,
				jenisBl: 'BTL-GAJI',
				vol1: 1,
				sat1: 'Unit',
				hargaSatuan: 0
			})
		});
		expect(resZeroHarga.status).toBe(422);
		expect(((await resZeroHarga.json()) as any).errorCode).toBe('INVALID_HARGA_SATUAN');

		// 5. PATCH changing relations & anti-tampering + list isolation
		const [kel2] = await db
			.insert(rkaSubGiatRinciKel)
			.values({
				nama: 'Kelompok 2',
				isPaket: 0,
				rkaSubGiatAktifId: testRkaSubGiatId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [ket2] = await db
			.insert(rkaSubGiatRinciKet)
			.values({
				nama: 'Keterangan 2',
				rkaSubGiatAktifId: testRkaSubGiatId,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const [dana2] = await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: testRkaSubGiatId,
				sumberDanaId: testSumberDanaId,
				nama: 'Dana 2',
				kode: '5.1.2',
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const resPatchRel = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${baseItem.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({
				jenisBl: 'BARJAS-MODAL',
				akunId: testBarjasAkunId,
				standarHargaId: testStandarHargaId,
				kelompokId: kel2.id,
				keteranganId: ket2.id,
				rkaSubGiatDanaId: dana2.id,
				kodeAkun: '9.9.99.99',
				totalHarga: 1
			})
		});
		expect(resPatchRel.status).toBe(200);
		const patchedRel = (await resPatchRel.json()) as any;
		expect(patchedRel.jenisBl).toBe('BARJAS-MODAL');
		expect(patchedRel.kodeAkun).toBe('5.1.02.01.01.0001');
		expect(patchedRel.kodeStandarHarga).toBe('SH-TEST-001');
		expect(patchedRel.hargaSatuan).toBe(75000);
		expect(patchedRel.totalHarga).toBe(150000);

		const resTamper = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${baseItem.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ vol1: 3, kodeAkun: '0.0.00.00', spek: 'Tampered Spek', totalHarga: 999 })
		});
		expect(resTamper.status).toBe(200);
		const tamperedData = (await resTamper.json()) as any;
		expect(tamperedData.kodeAkun).toBe('5.1.02.01.01.0001');
		expect(tamperedData.spek).toBe('Putih Polos 500 Lembar');
		expect(tamperedData.totalHarga).toBe(225000);

		// List isolation across two rkaSubGiat sharing the same subGiatId
		const resOtherList = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci?rkaSubGiatId=${otherSubGiatRow.id}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resOtherList.status).toBe(200);
		expect(((await resOtherList.json()) as any).items).toEqual([]);
	});

	it('should guard null FK relations on PATCH and handle non-6-segment akun & sipdId dana match in tree', async () => {
		const nullFkId = generateUUIDv7();
		const resSyncNullFk = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify([
				{
					id: nullFkId,
					jenisBl: 'BTL-GAJI',
					kodeAkun: '5.1.01.01.01',
					akunNama: 'Belanja Gaji 5 Segmen',
					hargaSatuan: 10000,
					totalHarga: 20000,
					akunId: null,
					rkaSubGiatId: testRkaSubGiatId,
					kelompokId: null,
					keteranganId: null,
					rkaSubGiatDanaId: null,
					vol1: 2,
					sat1: 'Unit',
					sipdDanaId: 777001,
					sipdId: 0
				}
			])
		});
		expect(resSyncNullFk.status).toBe(200);

		// PATCH changing jenisBl when akunId is null should return 422 INVALID_RELATION instead of 500 22P02
		const resPatchNullAkun = await app.request(`/perencanaan/rka/sub-kegiatan/rinci/${nullFkId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ jenisBl: 'BARJAS-MODAL' })
		});
		expect(resPatchNullAkun.status).toBe(422);
		expect(((await resPatchNullAkun.json()) as any).errorCode).toBe('INVALID_RELATION');

		// Sync BARJAS-MODAL item with akunId: null, then PATCH hargaSatuan -> 422 INVALID_RELATION (guard !merged.akunId in standarHarga check)
		const nullFkBarjasId = generateUUIDv7();
		const resSyncNullBarjas = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify([
				{
					id: nullFkBarjasId,
					jenisBl: 'BARJAS-MODAL',
					kodeAkun: '5.1.02.01.01.0001',
					akunNama: 'Belanja Barang Tanpa AkunId',
					hargaSatuan: 10000,
					totalHarga: 20000,
					akunId: null,
					standarHargaId: testStandarHargaId,
					rkaSubGiatId: testRkaSubGiatId,
					kelompokId: null,
					keteranganId: null,
					rkaSubGiatDanaId: null,
					vol1: 2,
					sat1: 'Unit',
					sipdDanaId: 777001,
					sipdId: 0
				}
			])
		});
		expect(resSyncNullBarjas.status).toBe(200);

		const resPatchNullAkunSh = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci/${nullFkBarjasId}`,
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ hargaSatuan: 15000 }) }
		);
		expect(resPatchNullAkunSh.status).toBe(422);
		expect(((await resPatchNullAkunSh.json()) as any).errorCode).toBe('INVALID_RELATION');

		// Seed dana with matching sipdId (777001) and check tree includes 5-segment akun & isSipdDanaMismatch: false
		await db
			.insert(rkaSubGiatDana)
			.values({
				rkaSubGiatId: testRkaSubGiatId,
				sumberDanaId: testSumberDanaId,
				nama: 'Dana SipdId Match',
				kode: '5.1.9',
				sipdId: 777001,
				createdBy: adminUserId,
				updatedBy: adminUserId
			});

		const resTree = await app.request(
			`/perencanaan/rka/sub-kegiatan/rinci?rkaSubGiatId=${testRkaSubGiatId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(resTree.status).toBe(200);
		const treeData = (await resTree.json()) as any;
		const fiveSegItem = treeData.items.find((row: any) => row.id === nullFkId);
		expect(fiveSegItem).toBeDefined();
		expect(fiveSegItem.totalHarga).toBe(20000);
		expect(fiveSegItem.isSipdDanaMismatch).toBe(false);
	});
});
