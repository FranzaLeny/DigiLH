import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { getCurrentYear } from '@core/utils/date';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { jenisNaskah, penomoran } from '@modules/umum/penomoran/penomoran.schema';
import {
	perjalananDinas,
	perjalananDinasDasar,
	perjalananDinasLaporan,
	perjalananDinasPelaksana,
	perjalananDinasTujuan
} from '@modules/umum/perjalanan-dinas/perjalanan-dinas.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let adminUserId: string;
let testSkpdId: string;
let testPegawaiId: string;
let testKlasifikasiId: string;
let testJenisNaskahId: string;
let testSpdJenisNaskahId: string;
let testPenomoranId: string;
let testKopSuratId: string;
let testPerjalananDinasId: string;
let testSpdPenomoranId: string;
let testRegisteredPdId: string;
let testPdToDraftId: string;
const testPangkatKode = 'PG_IV_E';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_pd',
		password: 'password123',
		email: 'testuser_forbidden_pd@example.com',
		name: 'Test User Forbidden PD',
		role: 'user'
	});

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found');
	adminUserId = adminUser.id;

	// 1. Pangkat Golongan
	await db
		.insert(pangkatGolongan)
		.values({
			kode: testPangkatKode,
			pangkat: 'Pembina Utama',
			golongan: 'IV/e',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// 2. SKPD
	const skpdRes = await db
		.insert(skpd)
		.values({
			kode: 'SKPD_SPD_TEST',
			nama: 'Dinas Kebersihan Test',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSkpdId = skpdRes[0].id;

	// 3. Pegawai
	const pegawaiRes = await db
		.insert(pegawai)
		.values({
			nama: 'Dr. H. Admin Suadmin, M.Si',
			namaTanpaGelar: 'Admin Suadmin',
			instansi: 'Pemerintah Test',
			jenisPegawai: 'PNS',
			jenisKelamin: 'L',
			tempatLahir: 'Bandung',
			tanggalLahir: '1970-01-01',
			skpdId: testSkpdId,
			namaSkpd: 'Dinas Kebersihan Test',
			kodePangkatGolongan: testPangkatKode,
			nip: '197001011990011001',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testPegawaiId = pegawaiRes[0].id;

	// 4. Surat Klasifikasi
	const klasifikasiRes = await db
		.insert(suratKlasifikasi)
		.values({
			kode: '090',
			nama: 'Perjalanan Dinas',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testKlasifikasiId = klasifikasiRes[0].id;

	// 5. Jenis Naskah & Penomoran
	const jnStRes = await db
		.insert(jenisNaskah)
		.values({ nama: 'Surat Tugas PD Test', kode: 'ST', status: STATUS.ACTIVE })
		.returning();
	testJenisNaskahId = jnStRes[0].id;

	const jnSpdRes = await db
		.insert(jenisNaskah)
		.values({ nama: 'SPD PD Test', kode: 'SPD', status: STATUS.ACTIVE })
		.returning();
	testSpdJenisNaskahId = jnSpdRes[0].id;

	const penomoranRes = await db
		.insert(penomoran)
		.values({
			nama: `Penomoran PD ${getCurrentYear()}`,
			jenisNaskahId: testJenisNaskahId,
			tahun: getCurrentYear(),
			skpdId: testSkpdId,
			template: `090/{nomor}/DLH/${getCurrentYear()}`,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testPenomoranId = penomoranRes[0].id;

	// 6. Kop Surat
	const kopRes = await db
		.insert(kopSurat)
		.values({
			nama: 'Kop Dinas Test',
			skpdId: testSkpdId,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testKopSuratId = kopRes[0].id;

	// 7. Penomoran SPD
	const penomoranSpdRes = await db
		.insert(penomoran)
		.values({
			nama: `Penomoran SPD ${getCurrentYear()}`,
			jenisNaskahId: testSpdJenisNaskahId,
			tahun: getCurrentYear(),
			skpdId: testSkpdId,
			template: `090/{nomor}/DLH/SPD/${getCurrentYear()}`,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSpdPenomoranId = penomoranSpdRes[0].id;

	// 8. Seed Registered Perjalanan Dinas (remains registered)
	const [reg] = await db
		.insert(perjalananDinas)
		.values({
			isLanjutan: 0,
			withSpd: 1,
			tingkatPd: 'Tingkat Lokal',
			maksudPd: 'Maksud PD Registered',
			tahun: 2024,
			tanggalBerangkat: '2024-06-01',
			tanggalPulang: '2024-06-02',
			jumlahHari: 2,
			alatAngkut: 'Mobil',
			tempatBerangkat: 'Bandung',
			tempatTujuan: 'Soreang',
			tanggal: '2024-05-30',
			namaTtd: 'Dr. H. Admin Suadmin, M.Si',
			pangkatTtd: 'Pembina Utama',
			jabatanTtd: 'Kepala Dinas',
			nipTtd: '197001011990011001',
			tempatTtd: 'Bandung',
			pegawaiTtdId: testPegawaiId,
			skpdId: testSkpdId,
			klasifikasiId: testKlasifikasiId,
			noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
			penomoranId: testPenomoranId,
			status: STATUS.REGISTERED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testRegisteredPdId = reg.id;

	// 9. Seed Registered Perjalanan Dinas for demote
	const [reg2] = await db
		.insert(perjalananDinas)
		.values({
			isLanjutan: 0,
			withSpd: 1,
			tingkatPd: 'Tingkat Lokal',
			maksudPd: 'Maksud PD Registered Demote',
			tahun: 2024,
			tanggalBerangkat: '2024-06-01',
			tanggalPulang: '2024-06-02',
			jumlahHari: 2,
			alatAngkut: 'Mobil',
			tempatBerangkat: 'Bandung',
			tempatTujuan: 'Soreang',
			tanggal: '2024-05-30',
			namaTtd: 'Dr. H. Admin Suadmin, M.Si',
			pangkatTtd: 'Pembina Utama',
			jabatanTtd: 'Kepala Dinas',
			nipTtd: '197001011990011001',
			tempatTtd: 'Bandung',
			pegawaiTtdId: testPegawaiId,
			skpdId: testSkpdId,
			klasifikasiId: testKlasifikasiId,
			noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
			penomoranId: testPenomoranId,
			status: STATUS.REGISTERED,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testPdToDraftId = reg2.id;
});

describe('POST /umum/surat/perjalanan-dinas', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ maksudPd: 'Gagal' })
		});
		expect(res.status).toBe(401);
	});

	it('should allow creation for user role (create permission)', async () => {
		const payload = {
			isLanjutan: 0,
			withSpd: 1,
			tingkatPd: 'Tingkat Lokal',
			maksudPd: 'Koordinasi Internal User',
			tahun: getCurrentYear(),
			tanggalBerangkat: `${getCurrentYear()}-06-01`,
			tanggalPulang: `${getCurrentYear()}-06-02`,
			jumlahHari: 2,
			alatAngkut: 'Mobil',
			tempatBerangkat: 'Bandung',
			tempatTujuan: 'Soreang',
			tanggal: `${getCurrentYear()}-05-30`,
			namaTtd: 'Dr. H. Admin Suadmin, M.Si',
			pangkatTtd: 'Pembina Utama',
			jabatanTtd: 'Kepala Dinas',
			nipTtd: '197001011990011001',
			tempatTtd: 'Bandung',
			pegawaiTtdId: testPegawaiId,
			skpdId: testSkpdId,
			klasifikasiId: testKlasifikasiId,
			noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
			penomoranId: testPenomoranId,
			spdPenomoranId: testSpdPenomoranId,
			dasar: ['Perintah'],
			tujuan: ['Kantor'],
			pelaksana: []
		};
		const res = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		expect(res.status).toBe(201);
	});

	it('should successfully create a new perjalanan dinas with nested data', async () => {
		const payload = {
			isLanjutan: 0,
			withSpd: 1,
			tingkatPd: 'Tingkat Nasional',
			maksudPd: 'Koordinasi Penanganan Sampah Nasional',
			tahun: getCurrentYear(),
			tanggalBerangkat: `${getCurrentYear()}-05-01`,
			tanggalPulang: `${getCurrentYear()}-05-03`,
			jumlahHari: 3,
			alatAngkut: 'Pesawat Terbang',
			tempatBerangkat: 'Bandung',
			tempatTujuan: 'Jakarta',
			kopSuratId: testKopSuratId,
			tanggal: `${getCurrentYear()}-04-25`,
			namaTtd: 'Dr. H. Admin Suadmin, M.Si',
			pangkatTtd: 'Pembina Utama',
			jabatanTtd: 'Kepala Dinas',
			nipTtd: '197001011990011001',
			tempatTtd: 'Bandung',
			pegawaiTtdId: testPegawaiId,
			klasifikasiId: testKlasifikasiId,
			noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
			penomoranId: testPenomoranId,
			spdPenomoranId: testSpdPenomoranId,
			skpdId: testSkpdId,
			// Nested data
			dasar: ['Undang-Undang Lingkungan Hidup', 'Surat Tugas Atasan'],
			tujuan: ['Gedung Manggala Wanabakti', 'Kementerian LHK'],
			pelaksana: [
				{
					nomorUrut: 1,
					jenisPegawai: 'PNS',
					nama: 'Dr. H. Admin Suadmin, M.Si',
					nip: '197001011990011001',
					pangkatGol: testPangkatKode,
					jabatan: 'Kepala Dinas',
					unitKerja: 'Dinas Kebersihan Test',
					pegawaiId: testPegawaiId,
					isPengikut: 0
				}
			]
		};

		const res = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		testPerjalananDinasId = data.id;
	});
});

describe('Registration Process', () => {
	let regPdId1: string;
	let regPdId2: string;
	let regPdId3: string;

	beforeAll(async () => {
		const pdRes = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Reg PD 1',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-06-01`,
				tanggalPulang: `${getCurrentYear()}-06-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-05-20`,
				spdTanggal: `${getCurrentYear()}-05-20`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		regPdId1 = pdRes[0].id;

		const pdRes2 = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Reg PD 2',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-07-01`,
				tanggalPulang: `${getCurrentYear()}-07-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-05-20`,
				spdTanggal: `${getCurrentYear()}-05-20`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		regPdId2 = pdRes2[0].id;

		const pdRes3 = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 0,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Reg PD 3 No SPD',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-08-01`,
				tanggalPulang: `${getCurrentYear()}-08-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-07-30`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		regPdId3 = pdRes3[0].id;

		// Add pelaksana to all reg records to ensure overlap check is executed
		await db.insert(perjalananDinasPelaksana).values([
			{
				perjalananDinasId: regPdId1,
				nomorUrut: 1,
				jenisPegawai: 'PNS',
				nama: 'Pelaksana Reg 1',
				pegawaiId: testPegawaiId,
				jabatan: 'Staff',
				unitKerja: 'DLH',
				isPengikut: 0
			},
			{
				perjalananDinasId: regPdId2,
				nomorUrut: 1,
				jenisPegawai: 'PNS',
				nama: 'Pelaksana Reg 2',
				pegawaiId: testPegawaiId,
				jabatan: 'Staff',
				unitKerja: 'DLH',
				isPengikut: 0
			},
			{
				perjalananDinasId: regPdId3,
				nomorUrut: 1,
				jenisPegawai: 'PNS',
				nama: 'Pelaksana Reg 3',
				pegawaiId: testPegawaiId,
				jabatan: 'Staff',
				unitKerja: 'DLH',
				isPengikut: 0
			}
		]);
	});

	describe('ST Registration', () => {
		it('should fail registering ST without auth', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st' })
			});
			expect(res.status).toBe(401);
		});

		it('should assign a registration number to ST (surat 1)', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.noUrut).toBe(1);
			expect(data.status).toBe(STATUS.REGISTERED);

			const [p] = await db.select().from(penomoran).where(eq(penomoran.id, testPenomoranId));
			expect(p.nomorUrut).toBe(1);
		});

		it('should be idempotent for ST registration', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();

			const [p] = await db.select().from(penomoran).where(eq(penomoran.id, testPenomoranId));
			expect(p.nomorUrut).toBe(1);
		});

		it('should assign a registration number to ST (surat 2)', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.noUrut).toBe(2);

			const [p] = await db.select().from(penomoran).where(eq(penomoran.id, testPenomoranId));
			expect(p.nomorUrut).toBe(2);
		});

		it('should fail registering ST with backdated date', async () => {
			const payload = {
				isLanjutan: 0,
				withSpd: 0,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'ST Backdate',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-09-01`,
				tanggalPulang: `${getCurrentYear()}-09-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-05-19`, // Earlier than 2026-05-20
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				dasar: [],
				tujuan: [],
				pelaksana: []
			};

			const createRes = await app.request('/umum/surat/perjalanan-dinas', {
				method: 'POST',
				headers: authHeader,
				body: JSON.stringify(payload)
			});
			const backdatedPdId = ((await createRes.json()) as any).id;

			const res = await app.request(`/umum/surat/perjalanan-dinas/${backdatedPdId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st' })
			});

			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail registering ST if pelaksana has overlapping travel', async () => {
			// Register regPdId1 first to make it a conflict
			await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st' })
			});

			// regPdId1 is already registered at 2026-06-01 to 2026-06-02
			// Add a pelaksana to regPdId1 (since it might not have one from beforeAll)
			await db
				.insert(perjalananDinasPelaksana)
				.values({
					perjalananDinasId: regPdId1,
					nomorUrut: 1,
					jenisPegawai: 'PNS',
					nama: 'Pelaksana Overlap',
					pegawaiId: testPegawaiId,
					jabatan: 'Staff',
					unitKerja: 'DLH',
					isPengikut: 0
				})
				.onConflictDoNothing();

			// Create new PD for same person at same dates
			const payload = {
				isLanjutan: 0,
				withSpd: 0,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'ST Overlap',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-06-01`,
				tanggalPulang: `${getCurrentYear()}-06-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-05-25`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				dasar: [],
				tujuan: [],
				pelaksana: [
					{
						nomorUrut: 1,
						jenisPegawai: 'PNS',
						nama: 'Pelaksana Overlap',
						pegawaiId: testPegawaiId,
						jabatan: 'Staff',
						unitKerja: 'DLH',
						isPengikut: 0
					}
				]
			};

			const createRes = await app.request('/umum/surat/perjalanan-dinas', {
				method: 'POST',
				headers: authHeader,
				body: JSON.stringify(payload)
			});
			const overlapPdId = ((await createRes.json()) as any).id;

			const res = await app.request(`/umum/surat/perjalanan-dinas/${overlapPdId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st' })
			});

			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail revoking ST if not the latest', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st', action: 'unregister' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should successfully revoke ST for the latest (surat 2)', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st', action: 'unregister' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.noUrut).toBe(0);
			expect(data.status).toBe(STATUS.DRAFT);

			const [p] = await db.select().from(penomoran).where(eq(penomoran.id, testPenomoranId));
			expect(p.nomorUrut).toBe(1);
		});

		it('should revoke ST for surat 1', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st', action: 'unregister' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.noUrut).toBe(0);

			const [p] = await db.select().from(penomoran).where(eq(penomoran.id, testPenomoranId));
			expect(p.nomorUrut).toBe(0);
		});
		it('should fail revoking ST if not registered', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId3}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st', action: 'unregister' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});
	});

	describe('SPD Registration', () => {
		it('should fail registering SPD if penomoran not set', async () => {
			const pdNoSpdRes = await db
				.insert(perjalananDinas)
				.values({
					isLanjutan: 0,
					withSpd: 1,
					tingkatPd: 'Tingkat Lokal',
					maksudPd: 'No Spd Penomoran',
					tahun: getCurrentYear(),
					tanggalBerangkat: `${getCurrentYear()}-06-01`,
					tanggalPulang: `${getCurrentYear()}-06-02`,
					jumlahHari: 2,
					alatAngkut: 'Mobil',
					tempatBerangkat: 'Bandung',
					tempatTujuan: 'Soreang',
					tanggal: `${getCurrentYear()}-05-27`,
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					pangkatTtd: 'Pembina Utama',
					jabatanTtd: 'Kepala Dinas',
					nipTtd: '197001011990011001',
					tempatTtd: 'Bandung',
					pegawaiTtdId: testPegawaiId,
					skpdId: testSkpdId,
					klasifikasiId: testKlasifikasiId,
					noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
					penomoranId: testPenomoranId,
					status: STATUS.DRAFT,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			const pdNoSpdId = pdNoSpdRes[0].id;

			const res = await app.request(`/umum/surat/perjalanan-dinas/${pdNoSpdId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should assign a registration number to SPD', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.spdNoUrut).toBe(1);
			expect(data.spdStatus).toBe(STATUS.REGISTERED);

			const [p] = await db.select().from(penomoran).where(eq(penomoran.id, testSpdPenomoranId));
			expect(p.nomorUrut).toBe(1);
		});

		it('should revoke SPD', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.spdNoUrut).toBe(0);
			expect(data.spdStatus).toBe(STATUS.DRAFT);

			const [p] = await db.select().from(penomoran).where(eq(penomoran.id, testSpdPenomoranId));
			expect(p.nomorUrut).toBe(0);
		});

		it('should fail registering SPD if PD does not have SPD', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId3}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should be idempotent for SPD registration', async () => {
			// Assign first
			await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});

			// Assign second time
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail registering SPD with backdated date', async () => {
			const payload = {
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'SPD Backdate',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-10-01`,
				tanggalPulang: `${getCurrentYear()}-10-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-05-20`,
				spdTanggal: `${getCurrentYear()}-05-19`, // Earlier than 2026-05-20
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				dasar: [],
				tujuan: [],
				pelaksana: []
			};

			const createRes = await app.request('/umum/surat/perjalanan-dinas', {
				method: 'POST',
				headers: authHeader,
				body: JSON.stringify(payload)
			});
			const backdatedPdId = ((await createRes.json()) as any).id;

			const res = await app.request(`/umum/surat/perjalanan-dinas/${backdatedPdId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});

			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail registering SPD if pelaksana has overlapping travel', async () => {
			// Register regPdId2 (ST) first to make it a conflict
			await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'st' })
			});

			// regPdId2 is already registered for ST at 2026-07-01 to 2026-07-02
			// Ensure it has the pelaksana
			await db
				.insert(perjalananDinasPelaksana)
				.values({
					perjalananDinasId: regPdId2,
					nomorUrut: 1,
					jenisPegawai: 'PNS',
					nama: 'Pelaksana Overlap SPD',
					pegawaiId: testPegawaiId,
					jabatan: 'Staff',
					unitKerja: 'DLH',
					isPengikut: 0
				})
				.onConflictDoNothing();

			// Create new PD for same person at same dates
			const payload = {
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'SPD Overlap',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-07-01`,
				tanggalPulang: `${getCurrentYear()}-07-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-05-25`,
				spdTanggal: `${getCurrentYear()}-05-25`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				dasar: [],
				tujuan: [],
				pelaksana: [
					{
						nomorUrut: 1,
						jenisPegawai: 'PNS',
						nama: 'Pelaksana Overlap SPD',
						pegawaiId: testPegawaiId,
						jabatan: 'Staff',
						unitKerja: 'DLH',
						isPengikut: 0
					}
				]
			};

			const createRes = await app.request('/umum/surat/perjalanan-dinas', {
				method: 'POST',
				headers: authHeader,
				body: JSON.stringify(payload)
			});
			const overlapPdId = ((await createRes.json()) as any).id;

			const res = await app.request(`/umum/surat/perjalanan-dinas/${overlapPdId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});

			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail revoking SPD if PD does not have SPD', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId3}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail revoking SPD if penomoran not set', async () => {
			const pdNoSpdRes = await db
				.insert(perjalananDinas)
				.values({
					isLanjutan: 0,
					withSpd: 1,
					tingkatPd: 'Tingkat Lokal',
					maksudPd: 'No Spd Penomoran Revoke',
					tahun: getCurrentYear(),
					tanggalBerangkat: `${getCurrentYear()}-06-01`,
					tanggalPulang: `${getCurrentYear()}-06-02`,
					jumlahHari: 2,
					alatAngkut: 'Mobil',
					tempatBerangkat: 'Bandung',
					tempatTujuan: 'Soreang',
					tanggal: `${getCurrentYear()}-05-27`,
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					pangkatTtd: 'Pembina Utama',
					jabatanTtd: 'Kepala Dinas',
					nipTtd: '197001011990011001',
					tempatTtd: 'Bandung',
					pegawaiTtdId: testPegawaiId,
					skpdId: testSkpdId,
					klasifikasiId: testKlasifikasiId,
					noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
					penomoranId: testPenomoranId,
					status: STATUS.DRAFT,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			const pdNoSpdId = pdNoSpdRes[0].id;

			const res = await app.request(`/umum/surat/perjalanan-dinas/${pdNoSpdId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail revoking SPD if not registered', async () => {
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail revoking SPD if not the latest number', async () => {
			// PD2 already registered with No 1 in idempotent test
			// Register PD1 with No 2
			await db
				.update(perjalananDinas)
				.set({ spdPenomoranId: testSpdPenomoranId })
				.where(eq(perjalananDinas.id, regPdId1));

			await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});

			// Try to revoke PD2 (No 1) while PD1 (No 2) is the latest
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
			});
			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.message).toBeString();
		});

		it('should fail registering SPD if date is earlier than last registered', async () => {
			// Register a PD with date 2026-05-20
			await db
				.update(perjalananDinas)
				.set({ spdTanggal: `${getCurrentYear()}-05-20` })
				.where(eq(perjalananDinas.id, regPdId2));
			await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});

			// Create a new PD with earlier date
			const pdOldRes = await db
				.insert(perjalananDinas)
				.values({
					isLanjutan: 0,
					withSpd: 1,
					tingkatPd: 'Tingkat Lokal',
					maksudPd: 'Old PD',
					tahun: getCurrentYear(),
					tanggalBerangkat: `${getCurrentYear()}-06-01`,
					tanggalPulang: `${getCurrentYear()}-06-02`,
					jumlahHari: 2,
					alatAngkut: 'Mobil',
					tempatBerangkat: 'Bandung',
					tempatTujuan: 'Soreang',
					tanggal: `${getCurrentYear()}-05-19`,
					spdTanggal: `${getCurrentYear()}-05-19`, // EARLIER than 2026-05-20
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					pangkatTtd: 'Pembina Utama',
					jabatanTtd: 'Kepala Dinas',
					nipTtd: '197001011990011001',
					tempatTtd: 'Bandung',
					pegawaiTtdId: testPegawaiId,
					skpdId: testSkpdId,
					klasifikasiId: testKlasifikasiId,
					noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
					penomoranId: testPenomoranId,
					spdPenomoranId: testSpdPenomoranId,
					status: STATUS.DRAFT,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			const pdOldId = pdOldRes[0].id;

			const res = await app.request(`/umum/surat/perjalanan-dinas/${pdOldId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});
			const data = (await res.json()) as any;
			expect(res.status).toBe(422);
			expect(data.message).toBeString();
		});

		it('should successfully revoke SPD for the latest', async () => {
			// Revoke PD1 (No 2)
			const res = await app.request(`/umum/surat/perjalanan-dinas/${regPdId1}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
			});
			expect(res.status).toBe(200);

			// Then revoke PD2 (No 1)
			const res2 = await app.request(`/umum/surat/perjalanan-dinas/${regPdId2}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
			});
			expect(res2.status).toBe(200);
		});

		it('should successfully register both ST and SPD simultaneously', async () => {
			const pdBothRes = await db
				.insert(perjalananDinas)
				.values({
					isLanjutan: 0,
					withSpd: 1,
					tingkatPd: 'Tingkat Lokal',
					maksudPd: 'ST SPD Both',
					tahun: getCurrentYear(),
					tanggalBerangkat: `${getCurrentYear()}-11-01`,
					tanggalPulang: `${getCurrentYear()}-11-02`,
					jumlahHari: 2,
					alatAngkut: 'Mobil',
					tempatBerangkat: 'Bandung',
					tempatTujuan: 'Soreang',
					tanggal: `${getCurrentYear()}-05-20`,
					spdTanggal: `${getCurrentYear()}-05-20`,
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					pangkatTtd: 'Pembina Utama',
					jabatanTtd: 'Kepala Dinas',
					nipTtd: '197001011990011001',
					tempatTtd: 'Bandung',
					pegawaiTtdId: testPegawaiId,
					skpdId: testSkpdId,
					klasifikasiId: testKlasifikasiId,
					noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
					penomoranId: testPenomoranId,
					spdPenomoranId: testSpdPenomoranId,
					status: STATUS.DRAFT,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			const pdBothId = pdBothRes[0].id;

			const res = await app.request(`/umum/surat/perjalanan-dinas/${pdBothId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({})
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.status).toBe(STATUS.REGISTERED);
			expect(data.spdStatus).toBe(STATUS.REGISTERED);

			// Skenario mixed: Revoke SPD, keep ST
			const resMixed = await app.request(`/umum/surat/perjalanan-dinas/${pdBothId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
			});
			expect(resMixed.status).toBe(200);
			const dataMixed = (await resMixed.json()) as any;
			expect(dataMixed.status).toBe(STATUS.REGISTERED);
			expect(dataMixed.spdStatus).toBe(STATUS.DRAFT);

			// Skenario revoke both (ST false, SPD false)
			// Pertama register SPD lagi agar statusnya REGISTERED
			await app.request(`/umum/surat/perjalanan-dinas/${pdBothId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			});

			const resRevokeBoth = await app.request(`/umum/surat/perjalanan-dinas/${pdBothId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'unregister' })
			});
			expect(resRevokeBoth.status).toBe(200);
			const dataRevokeBoth = (await resRevokeBoth.json()) as any;
			expect(dataRevokeBoth.status).toBe(STATUS.DRAFT);
			expect(dataRevokeBoth.spdStatus).toBe(STATUS.DRAFT);
		});

		it('should fallback to penomoran template when noTemplate and spdNoTemplate are omitted', async () => {
			const pdFallbackRes = await db
				.insert(perjalananDinas)
				.values({
					isLanjutan: 0,
					withSpd: 1,
					tingkatPd: 'Tingkat Lokal',
					maksudPd: 'Fallback Template Test',
					tahun: getCurrentYear(),
					tanggalBerangkat: `${getCurrentYear()}-11-05`,
					tanggalPulang: `${getCurrentYear()}-11-06`,
					jumlahHari: 2,
					alatAngkut: 'Mobil',
					tempatBerangkat: 'Bandung',
					tempatTujuan: 'Cimahi',
					tanggal: `${getCurrentYear()}-05-21`,
					spdTanggal: `${getCurrentYear()}-05-21`,
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					pangkatTtd: 'Pembina Utama',
					jabatanTtd: 'Kepala Dinas',
					nipTtd: '197001011990011001',
					tempatTtd: 'Bandung',
					pegawaiTtdId: testPegawaiId,
					skpdId: testSkpdId,
					klasifikasiId: testKlasifikasiId,
					spdKlasifikasiId: testKlasifikasiId,
					noTemplate: null,
					spdNoTemplate: null,
					penomoranId: testPenomoranId,
					spdPenomoranId: testSpdPenomoranId,
					status: STATUS.DRAFT,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			const pdFallbackId = pdFallbackRes[0].id;

			const regRes = await app.request(`/umum/surat/perjalanan-dinas/${pdFallbackId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({})
			});
			expect(regRes.status).toBe(200);
			const regData = (await regRes.json()) as any;
			expect(regData.status).toBe(STATUS.REGISTERED);
			expect(regData.spdStatus).toBe(STATUS.REGISTERED);
			expect(regData.noTemplate).toBeString();
			expect(regData.spdNoTemplate).toBeString();
			expect(regData.noUrut).toBeGreaterThan(0);
			expect(regData.spdNoUrut).toBeGreaterThan(0);

			// Clean up by unregistering both
			await app.request(`/umum/surat/perjalanan-dinas/${pdFallbackId}/register`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'unregister' })
			});
		});
	});
});

describe('GET /umum/surat/perjalanan-dinas', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list perjalanan dinas', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.items.length).toBeGreaterThanOrEqual(1);
	});

	it('should list with search parameter', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas?search=Koordinasi', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas?sort=-tanggal&sort=createdAt', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with status filter', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas?status=${STATUS.DRAFT}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.status === STATUS.DRAFT)).toBe(true);
	});

	it('should allow list for user role (list permission)', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with multiple status array filter', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas?status=${STATUS.DRAFT}&status=${STATUS.PUBLISHED}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should list with multiple skpdId array filter', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas?skpdId=${testSkpdId}&skpdId=${testSkpdId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should list with single skpdId filter', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should return 401 without auth for report pelaksana', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas/report/pelaksana?tanggalMulai=${getCurrentYear()}-01-01&tanggalAkhir=${getCurrentYear()}-12-31`,
			{ method: 'GET' }
		);
		expect(res.status).toBe(401);
	});

	it('should successfully get report pelaksana', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas/report/pelaksana?tanggalMulai=${getCurrentYear()}-01-01&tanggalAkhir=${getCurrentYear()}-12-31`,
			{ method: 'GET', headers: authHeader }
		);

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
	});

	it('should get report pelaksana with multiple status filter', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas/report/pelaksana?tanggalMulai=${getCurrentYear()}-01-01&tanggalAkhir=${getCurrentYear()}-12-31&status=${STATUS.DRAFT}&status=${STATUS.PUBLISHED}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should get report pelaksana with single status filter', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas/report/pelaksana?tanggalMulai=${getCurrentYear()}-01-01&tanggalAkhir=${getCurrentYear()}-12-31&status=${STATUS.PUBLISHED}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should get report pelaksana with multiple skpdId filter', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas/report/pelaksana?tanggalMulai=${getCurrentYear()}-01-01&tanggalAkhir=${getCurrentYear()}-12-31&skpdId=${testSkpdId}&skpdId=${testSkpdId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should get report pelaksana with single skpdId filter', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas/report/pelaksana?tanggalMulai=${getCurrentYear()}-01-01&tanggalAkhir=${getCurrentYear()}-12-31&skpdId=${testSkpdId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/surat/perjalanan-dinas/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count perjalanan dinas', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas/count', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas/count', {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});

	it('should count with multiple status and skpdId array filters', async () => {
		const res = await app.request(
			`/umum/surat/perjalanan-dinas/count?status=${STATUS.DRAFT}&status=${STATUS.PUBLISHED}&skpdId=${testSkpdId}&skpdId=${testSkpdId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should count with single skpdId filter', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/count?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/surat/perjalanan-dinas/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'GET'
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no get permission)', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request(
			'/umum/surat/perjalanan-dinas/01900000-0000-7000-8000-000000000000',
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(404);
	});

	it('should return perjalanan dinas detail', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(testPerjalananDinasId);
		expect(data.maksudPd).toBe('Koordinasi Penanganan Sampah Nasional');
	});
});

describe('PATCH /umum/surat/perjalanan-dinas/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'PATCH',
			body: JSON.stringify({ maksudPd: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no update permission)', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ maksudPd: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request(
			'/umum/surat/perjalanan-dinas/01900000-0000-7000-8000-000000000000',
			{ method: 'PATCH', headers: authHeader, body: JSON.stringify({ maksudPd: 'Updated' }) }
		);
		expect(res.status).toBe(404);
	});

	it('should successfully update perjalanan dinas', async () => {
		// 1. Update Data
		const resData = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ maksudPd: 'Koordinasi Penanganan Sampah Nasional (Updated)' })
		});
		expect(resData.status).toBe(200);
		const dataUpdate = (await resData.json()) as any;
		expect(dataUpdate.maksudPd).toBe('Koordinasi Penanganan Sampah Nasional (Updated)');

		// 2. Update Status
		const resStatus = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(resStatus.status).toBe(200);
		const statusUpdate = (await resStatus.json()) as any;
		expect(statusUpdate.status).toBe(STATUS.ACTIVE);

		// 3. Update Relations
		const resRel = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({
				dasar: ['Dasar Baru 1'],
				tujuan: ['Tujuan Baru 1'],
				pelaksana: [
					{
						nomorUrut: 1,
						jenisPegawai: 'PNS',
						nama: 'Pegawai Baru',
						nip: '111222333',
						pangkatGol: testPangkatKode,
						jabatan: 'Staf',
						unitKerja: 'Unit Baru',
						pegawaiId: testPegawaiId,
						isPengikut: 0
					}
				]
			})
		});
		expect(resRel.status).toBe(200);
		const relUpdate = (await resRel.json()) as any;
		expect(relUpdate.pelaksana.length).toBe(1);
		expect(relUpdate.pelaksana[0].nama).toBe('Pegawai Baru');
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, maksudPd: 'Updated' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors).toContain(
			'Pembaruan status tidak boleh digabung dengan bidang data lain'
		);
	});

	it('should fail updating data field on registered record', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testRegisteredPdId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ maksudPd: 'Updated Maksud' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});

	it('should fail updating data field when SPD is registered even if status is draft', async () => {
		const [pdSpdReg] = await db
			.insert(perjalananDinas)
			.values({
				tingkatPd: 'B',
				maksudPd: 'Perjalanan Uji SPD Lock',
				tahun: getCurrentYear(),
				tanggalBerangkat: '2026-07-01',
				tanggalPulang: '2026-07-02',
				jumlahHari: 2,
				alatAngkut: 'Kendaraan Dinas',
				tempatBerangkat: 'Kantor DLH',
				tempatTujuan: 'Tujuan Lock',
				tanggal: '2026-06-30',
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				tempatTtd: 'Lewoleba',
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				skpdId: testSkpdId,
				withSpd: 1,
				status: STATUS.DRAFT,
				spdStatus: STATUS.REGISTERED,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();

		const res = await app.request(`/umum/surat/perjalanan-dinas/${pdSpdReg.id}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ maksudPd: 'Coba Update Saat SPD Registered' })
		});
		expect(res.status).toBe(422);

		await db.delete(perjalananDinas).where(eq(perjalananDinas.id, pdSpdReg.id));
	});

	it('should succeed updating status field on registered record (Unregister)', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPdToDraftId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('DELETE /umum/surat/perjalanan-dinas/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'DELETE'
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role (no delete permission)', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should fail deleting if SPD is registered', async () => {
		// Create a PD, register SPD
		const payload = {
			isLanjutan: 0,
			withSpd: 1,
			tingkatPd: 'Tingkat Lokal',
			maksudPd: 'Hapus SPD Terdaftar',
			tahun: getCurrentYear(),
			tanggalBerangkat: `${getCurrentYear()}-11-01`,
			tanggalPulang: `${getCurrentYear()}-11-02`,
			jumlahHari: 2,
			alatAngkut: 'Mobil',
			tempatBerangkat: 'Bandung',
			tempatTujuan: 'Soreang',
			tanggal: `${getCurrentYear()}-05-22`,
			spdTanggal: `${getCurrentYear()}-05-22`,
			namaTtd: 'Dr. H. Admin Suadmin, M.Si',
			pangkatTtd: 'Pembina Utama',
			jabatanTtd: 'Kepala Dinas',
			nipTtd: '197001011990011001',
			tempatTtd: 'Bandung',
			pegawaiTtdId: testPegawaiId,
			skpdId: testSkpdId,
			klasifikasiId: testKlasifikasiId,
			noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
			penomoranId: testPenomoranId,
			spdPenomoranId: testSpdPenomoranId,
			dasar: [],
			tujuan: [],
			pelaksana: []
		};

		const createRes = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		const pdId = ((await createRes.json()) as any).id;

		// Register SPD
		const regSpdRes = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ documentType: 'spd' })
		});
		expect(regSpdRes.status).toBe(200);

		// Try to delete
		const res = await app.request(`/umum/surat/perjalanan-dinas/${pdId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.message).toBeString();

		// Clean up: unregister SPD and delete
		await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
		});
		await app.request(`/umum/surat/perjalanan-dinas/${pdId}`, {
			method: 'DELETE',
			headers: authHeader
		});
	});

	it('should successfully delete perjalanan dinas', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted perjalanan dinas', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testPerjalananDinasId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting registered record', async () => {
		const res = await app.request(`/umum/surat/perjalanan-dinas/${testRegisteredPdId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});
});

describe('GET /umum/surat/perjalanan-dinas/pelaksana', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas/pelaksana', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully check pelaksana availability', async () => {
		const query = new URLSearchParams({
			pegawaiIds: testPegawaiId,
			tanggalBerangkat: `${getCurrentYear()}-01-01`,
			tanggalPulang: `${getCurrentYear()}-12-31`
		});
		const res = await app.request(`/umum/surat/perjalanan-dinas/pelaksana?${query.toString()}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(Array.isArray(data.items)).toBe(true);
	});

	it('should work with excludeId', async () => {
		const query = new URLSearchParams({
			pegawaiIds: testPegawaiId,
			excludeId: testPerjalananDinasId
		});
		const res = await app.request(`/umum/surat/perjalanan-dinas/pelaksana?${query.toString()}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(Array.isArray(data.items)).toBe(true);
	});
});

describe('GET /umum/surat/perjalanan-dinas/registered', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas/registered', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should fail if skpdId or tahun is missing', async () => {
		const res = await app.request('/umum/surat/perjalanan-dinas/registered', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(400);
	});

	it('should successfully get register book list for skpd and year', async () => {
		const payload = {
			isLanjutan: 0,
			withSpd: 1,
			tingkatPd: 'Tingkat Lokal',
			maksudPd: 'Test Buku Register',
			tahun: getCurrentYear(),
			tanggalBerangkat: `${getCurrentYear()}-09-10`,
			tanggalPulang: `${getCurrentYear()}-09-12`,
			jumlahHari: 3,
			alatAngkut: 'Mobil',
			tempatBerangkat: 'Bandung',
			tempatTujuan: 'Garut',
			tanggal: `${getCurrentYear()}-09-01`,
			spdTanggal: `${getCurrentYear()}-09-01`,
			namaTtd: 'Dr. H. Admin Suadmin, M.Si',
			pangkatTtd: 'Pembina Utama',
			jabatanTtd: 'Kepala Dinas',
			nipTtd: '197001011990011001',
			tempatTtd: 'Bandung',
			pegawaiTtdId: testPegawaiId,
			skpdId: testSkpdId,
			klasifikasiId: testKlasifikasiId,
			spdPenomoranId: testSpdPenomoranId,
			noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
			spdNoTemplate: `090/{no_urut}/DLH/SPD/${getCurrentYear()}`,
			penomoranId: testPenomoranId,
			dasar: [],
			tujuan: [],
			pelaksana: []
		};

		const createRes = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		expect(createRes.status).toBe(201);
		const pd = (await createRes.json()) as any;

		// Register ST
		const regStRes = await app.request(`/umum/surat/perjalanan-dinas/${pd.id}/register`, {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ documentType: 'st' })
		});
		expect(regStRes.status).toBe(200);

		// Register SPD
		const regSpdRes = await app.request(`/umum/surat/perjalanan-dinas/${pd.id}/register`, {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ documentType: 'spd' })
		});
		expect(regSpdRes.status).toBe(200);

		// Now fetch the register book
		const query = new URLSearchParams({ skpdId: testSkpdId, tahun: String(getCurrentYear()) });
		const res = await app.request(`/umum/surat/perjalanan-dinas/registered?${query.toString()}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('items');
		expect(data.items.length).toBeGreaterThanOrEqual(1);

		const firstItem = data.items[0];
		expect(firstItem).toHaveProperty('nomorUrut');
		expect(firstItem).toHaveProperty('nomorSt');
		expect(firstItem).toHaveProperty('tanggalSt');
		expect(firstItem).toHaveProperty('nomorSpd');
		expect(firstItem).toHaveProperty('tanggalSpd');
		expect(firstItem).toHaveProperty('pelaksana');
		expect(firstItem).toHaveProperty('tujuan');
		expect(firstItem).toHaveProperty('maksud');
		expect(firstItem).toHaveProperty('tanggalBerangkat');
		expect(firstItem).toHaveProperty('tanggalKembali');

		// Try filtering by nomorUrut using gt logic
		const queryFilterGt = new URLSearchParams({
			skpdId: testSkpdId,
			tahun: String(getCurrentYear()),
			nomorUrut: '0'
		});
		const filterRes = await app.request(
			`/umum/surat/perjalanan-dinas/registered?${queryFilterGt.toString()}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(filterRes.status).toBe(200);
		const filterData = (await filterRes.json()) as any;
		expect(filterData.items.length).toBeGreaterThanOrEqual(1);

		const queryFilterGtHigh = new URLSearchParams({
			skpdId: testSkpdId,
			tahun: String(getCurrentYear()),
			nomorUrut: '100'
		});
		const filterHighRes = await app.request(
			`/umum/surat/perjalanan-dinas/registered?${queryFilterGtHigh.toString()}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(filterHighRes.status).toBe(200);
		const filterHighData = (await filterHighRes.json()) as any;
		expect(filterHighData.items.length).toBe(0);
	});

	it('should sort entries with identical dates by nomorUrut and return null nomorSt for SPD-only entry', async () => {
		const sameDate = `${getCurrentYear()}-09-02`;
		const basePayload = {
			isLanjutan: 0,
			tingkatPd: 'Tingkat Lokal',
			maksudPd: 'Uji Sort Tanggal Sama',
			tahun: getCurrentYear(),
			tanggalBerangkat: `${getCurrentYear()}-09-15`,
			tanggalPulang: `${getCurrentYear()}-09-16`,
			jumlahHari: 2,
			alatAngkut: 'Mobil',
			tempatBerangkat: 'Bandung',
			tempatTujuan: 'Cirebon',
			namaTtd: 'Dr. H. Admin Suadmin, M.Si',
			pangkatTtd: 'Pembina Utama',
			jabatanTtd: 'Kepala Dinas',
			nipTtd: '197001011990011001',
			tempatTtd: 'Bandung',
			pegawaiTtdId: testPegawaiId,
			skpdId: testSkpdId,
			klasifikasiId: testKlasifikasiId,
			dasar: [],
			tujuan: [],
			pelaksana: []
		};

		const stCreateRes = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				...basePayload,
				withSpd: 0,
				tanggal: sameDate,
				penomoranId: testPenomoranId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`
			})
		});
		expect(stCreateRes.status).toBe(201);
		const stPd = (await stCreateRes.json()) as any;

		const spdCreateRes = await app.request('/umum/surat/perjalanan-dinas', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				...basePayload,
				withSpd: 1,
				tanggal: sameDate,
				spdTanggal: sameDate,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				spdNoTemplate: `090/{no_urut}/DLH/SPD/${getCurrentYear()}`
			})
		});
		expect(spdCreateRes.status).toBe(201);
		const spdPd = (await spdCreateRes.json()) as any;

		const regSt = await app.request(`/umum/surat/perjalanan-dinas/${stPd.id}/register`, {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ documentType: 'st' })
		});
		expect(regSt.status).toBe(200);

		const regSpd = await app.request(`/umum/surat/perjalanan-dinas/${spdPd.id}/register`, {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ documentType: 'spd' })
		});
		expect(regSpd.status).toBe(200);

		const query = new URLSearchParams({ skpdId: testSkpdId, tahun: String(getCurrentYear()) });
		const res = await app.request(`/umum/surat/perjalanan-dinas/registered?${query.toString()}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		const spdOnlyItem = data.items.find((item: any) => item.id === spdPd.id);
		expect(spdOnlyItem).toBeDefined();
		expect(spdOnlyItem.nomorSt).toBeNull();
		expect(spdOnlyItem.nomorSpd).toBeTruthy();

		// Clean up
		await app.request(`/umum/surat/perjalanan-dinas/${stPd.id}/register`, {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ documentType: 'st', action: 'unregister' })
		});
		await app.request(`/umum/surat/perjalanan-dinas/${spdPd.id}/register`, {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
		});
	});
});

describe('Custom simultaneous register and unregister logic', () => {
	it('should register ST first if tanggal ST and SPD are equal', async () => {
		const pdRes = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Simultaneous Equal Date',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-12-01`,
				tanggalPulang: `${getCurrentYear()}-12-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-12-05`,
				spdTanggal: `${getCurrentYear()}-12-05`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				spdNoTemplate: `090/{no_urut}/DLH/SPD/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const pdId = pdRes[0].id;

		const res = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.REGISTERED);
		expect(data.spdStatus).toBe(STATUS.REGISTERED);

		// Clean up by unregistering
		const resUnreg = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ action: 'unregister' })
		});
		expect(resUnreg.status).toBe(200);
	});

	it('should register ST first if ST date is earlier than SPD date', async () => {
		const pdRes = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Simultaneous ST Earlier',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-12-01`,
				tanggalPulang: `${getCurrentYear()}-12-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-12-06`, // ST Date: 06 (Earlier than 07)
				spdTanggal: `${getCurrentYear()}-12-07`, // SPD Date: 07
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				spdNoTemplate: `090/{no_urut}/DLH/SPD/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const pdId = pdRes[0].id;

		const res = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.REGISTERED);
		expect(data.spdStatus).toBe(STATUS.REGISTERED);

		// Clean up
		const resUnreg = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ action: 'unregister' })
		});
		expect(resUnreg.status).toBe(200);
	});

	it('should register SPD first if SPD date is earlier than ST date', async () => {
		const pdRes = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Simultaneous SPD Earlier',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-12-01`,
				tanggalPulang: `${getCurrentYear()}-12-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-12-09`, // ST Date: 09
				spdTanggal: `${getCurrentYear()}-12-08`, // SPD Date: 08 (Earlier than 09)
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				spdNoTemplate: `090/{no_urut}/DLH/SPD/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const pdId = pdRes[0].id;

		const res = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.REGISTERED);
		expect(data.spdStatus).toBe(STATUS.REGISTERED);

		// Clean up
		const resUnreg = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ action: 'unregister' })
		});
		expect(resUnreg.status).toBe(200);
	});

	it('should register and unregister ST only if document does not have SPD', async () => {
		const pdRes = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 0, // NO SPD
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Simultaneous No SPD Test',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-12-01`,
				tanggalPulang: `${getCurrentYear()}-12-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-12-10`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const pdId = pdRes[0].id;

		// Register (simultaneous request, but withSpd is 0)
		const res = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({})
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.REGISTERED);
		expect(data.spdStatus).toBe(STATUS.DRAFT); // remains Draft since withSpd is 0

		// Unregister (simultaneous request, but withSpd is 0)
		const resUnreg = await app.request(`/umum/surat/perjalanan-dinas/${pdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ action: 'unregister' })
		});
		expect(resUnreg.status).toBe(200);
		const dataUnreg = (await resUnreg.json()) as any;
		expect(dataUnreg.status).toBe(STATUS.DRAFT);
		expect(dataUnreg.spdStatus).toBe(STATUS.DRAFT);
	});

	it('should handle unregister ordering when noUrutSpd > noUrutSt', async () => {
		// To make sure spdNoUrut > noUrut, we register SPD on a different document to increment SPD book number
		const pdSpdRes = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Helper to increment SPD number',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-12-01`,
				tanggalPulang: `${getCurrentYear()}-12-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-12-11`,
				spdTanggal: `${getCurrentYear()}-12-11`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				spdNoTemplate: `090/{no_urut}/DLH/SPD/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const pdSpdId = pdSpdRes[0].id;

		// Register ONLY SPD on pdSpdId
		const resSpdOnly = await app.request(`/umum/surat/perjalanan-dinas/${pdSpdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ documentType: 'spd' })
		});
		expect(resSpdOnly.status).toBe(200);

		// Register SPD on a second dummy document so spdNoUrut is strictly greater than noUrut
		const pdSpdExtraRes = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'SPD Only Extra',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-12-03`,
				tanggalPulang: `${getCurrentYear()}-12-04`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Cimahi',
				tanggal: `${getCurrentYear()}-12-12`,
				spdTanggal: `${getCurrentYear()}-12-12`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				spdNoTemplate: `090/{no_urut}/DLH/SPD/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const resSpdExtra = await app.request(
			`/umum/surat/perjalanan-dinas/${pdSpdExtraRes[0].id}/register`,
			{
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ documentType: 'spd' })
			}
		);
		expect(resSpdExtra.status).toBe(200);

		// Now create the target document for simultaneous registration
		const pdTargetRes = await db
			.insert(perjalananDinas)
			.values({
				isLanjutan: 0,
				withSpd: 1,
				tingkatPd: 'Tingkat Lokal',
				maksudPd: 'Target document for noUrutSpd > noUrutSt',
				tahun: getCurrentYear(),
				tanggalBerangkat: `${getCurrentYear()}-12-01`,
				tanggalPulang: `${getCurrentYear()}-12-02`,
				jumlahHari: 2,
				alatAngkut: 'Mobil',
				tempatBerangkat: 'Bandung',
				tempatTujuan: 'Soreang',
				tanggal: `${getCurrentYear()}-12-12`,
				spdTanggal: `${getCurrentYear()}-12-12`,
				namaTtd: 'Dr. H. Admin Suadmin, M.Si',
				pangkatTtd: 'Pembina Utama',
				jabatanTtd: 'Kepala Dinas',
				nipTtd: '197001011990011001',
				tempatTtd: 'Bandung',
				pegawaiTtdId: testPegawaiId,
				skpdId: testSkpdId,
				klasifikasiId: testKlasifikasiId,
				noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
				spdNoTemplate: `090/{no_urut}/DLH/SPD/${getCurrentYear()}`,
				penomoranId: testPenomoranId,
				spdPenomoranId: testSpdPenomoranId,
				status: STATUS.DRAFT,
				createdBy: adminUserId,
				updatedBy: adminUserId
			})
			.returning();
		const pdTargetId = pdTargetRes[0].id;

		// Register simultaneously
		const resRegTarget = await app.request(`/umum/surat/perjalanan-dinas/${pdTargetId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({})
		});
		expect(resRegTarget.status).toBe(200);
		const dataTarget = (await resRegTarget.json()) as any;

		// Verify that spdNoUrut > noUrut
		expect(dataTarget.spdNoUrut).toBeGreaterThan(dataTarget.noUrut);

		// Unregister simultaneously. This will trigger "revokeSpd" first because spdNoUrut > noUrut
		const resUnregTarget = await app.request(`/umum/surat/perjalanan-dinas/${pdTargetId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ action: 'unregister' })
		});
		expect(resUnregTarget.status).toBe(200);
		const dataUnregTarget = (await resUnregTarget.json()) as any;
		expect(dataUnregTarget.status).toBe(STATUS.DRAFT);
		expect(dataUnregTarget.spdStatus).toBe(STATUS.DRAFT);

		// Clean up pdSpdId as well to keep penomoran clean
		await app.request(`/umum/surat/perjalanan-dinas/${pdSpdId}/register`, {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ documentType: 'spd', action: 'unregister' })
		});
	});

	describe('POST /umum/surat/perjalanan-dinas/:id/laporan', () => {
		it('harus mengembalikan 404 jika ID perjalanan dinas tidak ditemukan', async () => {
			const nonExistentId = '0192e2e7-0000-7000-8000-000000000000';
			const res = await app.request(`/umum/surat/perjalanan-dinas/${nonExistentId}/laporan`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ regenerate: false })
			});
			expect(res.status).toBe(404);
		});

		it('harus langsung mengembalikan laporan dari DB jika sudah tersimpan tanpa panggil AI', async () => {
			const pdBaru = await db
				.insert(perjalananDinas)
				.values({
					tingkatPd: 'A',
					maksudPd: 'Konsultasi Perizinan',
					tahun: getCurrentYear(),
					tanggalBerangkat: '2026-06-10',
					tanggalPulang: '2026-06-12',
					jumlahHari: 3,
					alatAngkut: 'Kendaraan Dinas',
					tempatBerangkat: 'Kantor DLH',
					tempatTujuan: 'Dinas LH Provinsi',
					tanggal: '2026-06-08',
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					tempatTtd: 'Lewoleba',
					klasifikasiId: testKlasifikasiId,
					noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
					penomoranId: testPenomoranId,
					skpdId: testSkpdId,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			const pdTargetId = pdBaru[0].id;

			const existingHasil = [
				'Terlaksananya koordinasi selesai dilaksanakan.',
				'Tercapainya peninjauan lapangan dengan baik.'
			];
			await db
				.insert(perjalananDinasLaporan)
				.values({
					perjalananDinasId: pdTargetId,
					umum: ['Surat Tugas Nomor: 090/01/DLH/2026;'],
					dasar: ['DPA DLH 2026.'],
					maksudTujuan: 'Konsultasi Perizinan',
					kegiatan: 'Melakukan konsultasi teknis',
					hasil: existingHasil,
					kesimpulan: 'Rekomendasi diterima.',
					penutup: 'Demikian laporan dibuat.',
					tempatTtd: 'Lewoleba',
					tanggalLaporan: '2026-06-12',
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					jabatanTtd: 'Kepala Dinas'
				});

			const res = await app.request(`/umum/surat/perjalanan-dinas/${pdTargetId}/laporan`, {
				method: 'POST',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ regenerate: false })
			});
			expect(res.status).toBe(200);
			const body = (await res.json()) as { hasil: string[]; kegiatan: string };
			expect(body.hasil).toEqual(existingHasil);
		});

		it('harus mengembalikan 500 jika GEMINI_API_KEY belum disetel saat auto-generate', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			delete process.env.GEMINI_API_KEY;

			const pdBaru = await db
				.insert(perjalananDinas)
				.values({
					tingkatPd: 'A',
					maksudPd: 'Konsultasi Teknis Amdal',
					tahun: getCurrentYear(),
					tanggalBerangkat: '2026-06-01',
					tanggalPulang: '2026-06-03',
					jumlahHari: 3,
					alatAngkut: 'Kendaraan Dinas',
					tempatBerangkat: 'Kantor DLH',
					tempatTujuan: 'Kementerian LHK Jakarta',
					tanggal: '2026-05-30',
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					tempatTtd: 'Lewoleba',
					klasifikasiId: testKlasifikasiId,
					noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
					penomoranId: testPenomoranId,
					skpdId: testSkpdId,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();

			try {
				const res = await app.request(`/umum/surat/perjalanan-dinas/${pdBaru[0].id}/laporan`, {
					method: 'POST',
					headers: { ...authHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ regenerate: false })
				});
				expect(res.status).toBe(500);
				const body = (await res.json()) as { errorCode: string; message: string };
				expect(body.errorCode).toBe('AI_CONFIG_ERROR');
			} finally {
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				}
			}
		});

		it('harus memanggil Gemini API, menyimpan laporan ke DB, dan mengembalikan laporan saat belum ada', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			process.env.GEMINI_API_KEY = 'test-gemini-key';

			const originalFetch = globalThis.fetch;
			const mockGenerated = {
				latarBelakangUmum: ['Berdasarkan penugasan kedinasan.'],
				dasarHukum: ['Surat Tugas Nomor: 090/01/DLH/2026'],
				maksudTujuan: 'Survei Kualitas Udara',
				kegiatan: 'Survei teknis lapangan kualitas udara.',
				hasil: [
					'Terlaksananya konsultasi teknis terkait Amdal dengan pejabat kementerian.',
					'Tercapainya catatan rekomendasi perbaikan dokumen lingkungan hidup.'
				],
				kesimpulan: 'Disarankan melakukan pemantauan berkala.',
				penutup: 'Demikian laporan dibuat.'
			};

			globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
				const url =
					typeof input === 'string'
						? input
						: input instanceof URL
							? input.toString()
							: (input as Request).url;
				if (url.includes('generativelanguage.googleapis.com')) {
					return new Response(
						JSON.stringify({
							candidates: [{ content: { parts: [{ text: JSON.stringify(mockGenerated) }] } }]
						}),
						{ status: 200, headers: { 'Content-Type': 'application/json' } }
					);
				}
				return originalFetch(input, init);
			}) as unknown as typeof fetch;

			try {
				const pdBaru = await db
					.insert(perjalananDinas)
					.values({
						tingkatPd: 'B',
						maksudPd: 'Survei Kualitas Udara',
						tahun: getCurrentYear(),
						tanggalBerangkat: '2026-07-01',
						tanggalPulang: '2026-07-02',
						jumlahHari: 2,
						alatAngkut: 'Kendaraan Dinas',
						tempatBerangkat: 'Kantor DLH',
						tempatTujuan: 'Kawasan Industri Cilegon',
						tanggal: '2026-06-30',
						namaTtd: 'Dr. H. Admin Suadmin, M.Si',
						tempatTtd: 'Lewoleba',
						klasifikasiId: testKlasifikasiId,
						noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
						penomoranId: testPenomoranId,
						skpdId: testSkpdId,
						createdBy: adminUserId,
						updatedBy: adminUserId
					})
					.returning();
				const targetId = pdBaru[0].id;

				// Seed pelaksana with unitKerja and dasar penugasan
				await db
					.insert(perjalananDinasPelaksana)
					.values({
						perjalananDinasId: targetId,
						pegawaiId: testPegawaiId,
						nama: 'Dr. Pelaksana Uji, M.Si',
						nip: '198001012005011001',
						jabatan: 'Pengawas Lingkungan Hidup',
						unitKerja: 'Dinas Lingkungan Hidup',
						jenisPegawai: 'PNS'
					});
				await db
					.insert(perjalananDinasDasar)
					.values({ perjalananDinasId: targetId, dasar: 'DPA Dinas Lingkungan Hidup TA 2026' });
				await db
					.insert(perjalananDinasTujuan)
					.values({ perjalananDinasId: targetId, tujuan: 'Kementerian Lingkungan Hidup dan Kehutanan' });

				const res = await app.request(`/umum/surat/perjalanan-dinas/${targetId}/laporan`, {
					method: 'POST',
					headers: { ...authHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ regenerate: false })
				});
				expect(res.status).toBe(200);
				const body = (await res.json()) as { hasil: string[]; kegiatan: string; kesimpulan: string };
				expect(body.hasil).toEqual(mockGenerated.hasil);
				expect(body.kegiatan).toBe(mockGenerated.kegiatan);

				const checkDb = await db.query.perjalananDinasLaporan.findFirst({
					where: eq(perjalananDinasLaporan.perjalananDinasId, targetId)
				});
				expect(checkDb?.hasil).toEqual(mockGenerated.hasil);

				// Panggilan kedua harus mengembalikan dari DB tanpa panggil AI lagi
				globalThis.fetch = (async () => {
					throw new Error('AI tidak boleh dipanggil lagi');
				}) as unknown as typeof fetch;

				const resCached = await app.request(`/umum/surat/perjalanan-dinas/${targetId}/laporan`, {
					method: 'POST',
					headers: { ...authHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ regenerate: false })
				});
				expect(resCached.status).toBe(200);
				const bodyCached = (await resCached.json()) as { hasil: string[] };
				expect(bodyCached.hasil).toEqual(mockGenerated.hasil);
			} finally {
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				}
				globalThis.fetch = originalFetch;
			}
		});

		it('harus menghasilkan laporan saat PD memiliki nomor dan tanggal SPD lengkap', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			process.env.GEMINI_API_KEY = 'test-gemini-key';
			const originalFetch = globalThis.fetch;

			const mockGenerated = {
				latarBelakangUmum: ['Latar belakang SPD.'],
				dasarHukum: ['Surat Perjalanan Dinas Nomor: 090/10/SPD/2026'],
				maksudTujuan: 'Maksud SPD',
				kegiatan: 'Kegiatan teknis SPD.',
				hasil: ['Terlaksananya kegiatan pemantauan.'],
				kesimpulan: 'Kesimpulan SPD.',
				penutup: 'Penutup SPD.'
			};

			globalThis.fetch = (async () => {
				return new Response(
					JSON.stringify({
						candidates: [{ content: { parts: [{ text: JSON.stringify(mockGenerated) }] } }]
					}),
					{ status: 200, headers: { 'Content-Type': 'application/json' } }
				);
			}) as unknown as typeof fetch;

			try {
				const [pdSpd] = await db
					.insert(perjalananDinas)
					.values({
						tingkatPd: 'B',
						maksudPd: 'Perjalanan Dengan SPD Lengkap',
						tahun: getCurrentYear(),
						tanggalBerangkat: '2026-07-01',
						tanggalPulang: '2026-07-02',
						jumlahHari: 2,
						alatAngkut: 'Kendaraan Dinas',
						tempatBerangkat: 'Kantor DLH',
						tempatTujuan: 'Tujuan SPD',
						tanggal: '2026-06-30',
						namaTtd: 'Dr. H. Admin Suadmin, M.Si',
						tempatTtd: 'Lewoleba',
						klasifikasiId: testKlasifikasiId,
						noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
						penomoranId: testPenomoranId,
						skpdId: testSkpdId,
						withSpd: 1,
						spdNoTemplate: `090/{no_spd}/DLH/${getCurrentYear()}`,
						spdNoUrut: 10,
						spdTanggal: '2026-06-30',
						createdBy: adminUserId,
						updatedBy: adminUserId
					})
					.returning();

				const res = await app.request(`/umum/surat/perjalanan-dinas/${pdSpd.id}/laporan`, {
					method: 'POST',
					headers: { ...authHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ regenerate: true })
				});
				expect(res.status).toBe(200);

				await db
					.delete(perjalananDinasLaporan)
					.where(eq(perjalananDinasLaporan.perjalananDinasId, pdSpd.id));
				await db.delete(perjalananDinas).where(eq(perjalananDinas.id, pdSpd.id));
			} finally {
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				}
				globalThis.fetch = originalFetch;
			}
		});

		it('harus menangani berbagai skenario kegagalan pemanggilan AI pada laporan', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			process.env.GEMINI_API_KEY = 'test-gemini-key';
			const originalFetch = globalThis.fetch;

			const [pdFail] = await db
				.insert(perjalananDinas)
				.values({
					tingkatPd: 'B',
					maksudPd: 'Perjalanan Uji Gagal AI',
					tahun: getCurrentYear(),
					tanggalBerangkat: '2026-07-01',
					tanggalPulang: '2026-07-02',
					jumlahHari: 2,
					alatAngkut: 'Kendaraan Dinas',
					tempatBerangkat: 'Kantor DLH',
					tempatTujuan: 'Tujuan Gagal',
					tanggal: '2026-06-30',
					namaTtd: 'Dr. H. Admin Suadmin, M.Si',
					tempatTtd: 'Lewoleba',
					klasifikasiId: testKlasifikasiId,
					noTemplate: `090/{no_urut}/DLH/${getCurrentYear()}`,
					penomoranId: testPenomoranId,
					skpdId: testSkpdId,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();

			try {
				// 1. Respon HTTP gagal (503)
				globalThis.fetch = (async () => {
					return {
						ok: false,
						status: 503,
						statusText: 'Service Unavailable',
						text: async () => 'Service Unavailable Body'
					} as Response;
				}) as unknown as typeof fetch;

				const res503 = await app.request(`/umum/surat/perjalanan-dinas/${pdFail.id}/laporan`, {
					method: 'POST',
					headers: { ...authHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ regenerate: true })
				});
				expect(res503.status).toBe(500);
				const body503 = (await res503.json()) as any;
				expect(body503.errorCode).toBe('AI_SERVICE_ERROR');

				// 2. Respon kandidat kosong
				globalThis.fetch = (async () => {
					return new Response(JSON.stringify({ candidates: [] }), {
						status: 200,
						headers: { 'Content-Type': 'application/json' }
					});
				}) as unknown as typeof fetch;

				const resEmpty = await app.request(`/umum/surat/perjalanan-dinas/${pdFail.id}/laporan`, {
					method: 'POST',
					headers: { ...authHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ regenerate: true })
				});
				expect(resEmpty.status).toBe(500);
				const bodyEmpty = (await resEmpty.json()) as any;
				expect(bodyEmpty.errorCode).toBe('AI_INVALID_RESPONSE');

				// 3. Respon bukan JSON
				globalThis.fetch = (async () => {
					return new Response(
						JSON.stringify({ candidates: [{ content: { parts: [{ text: 'bukan json' }] } }] }),
						{ status: 200, headers: { 'Content-Type': 'application/json' } }
					);
				}) as unknown as typeof fetch;

				const resParse = await app.request(`/umum/surat/perjalanan-dinas/${pdFail.id}/laporan`, {
					method: 'POST',
					headers: { ...authHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ regenerate: true })
				});
				expect(resParse.status).toBe(500);
				const bodyParse = (await resParse.json()) as any;
				expect(bodyParse.errorCode).toBe('AI_PARSE_ERROR');

				// 4. Respon JSON tidak lengkap
				globalThis.fetch = (async () => {
					return new Response(
						JSON.stringify({
							candidates: [{ content: { parts: [{ text: JSON.stringify({ latarBelakangUmum: [] }) }] } }]
						}),
						{ status: 200, headers: { 'Content-Type': 'application/json' } }
					);
				}) as unknown as typeof fetch;

				const resIncomplete = await app.request(`/umum/surat/perjalanan-dinas/${pdFail.id}/laporan`, {
					method: 'POST',
					headers: { ...authHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ regenerate: true })
				});
				expect(resIncomplete.status).toBe(500);
				const bodyIncomplete = (await resIncomplete.json()) as any;
				expect(bodyIncomplete.errorCode).toBe('AI_EMPTY_RESPONSE');
			} finally {
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				}
				globalThis.fetch = originalFetch;
				await db.delete(perjalananDinas).where(eq(perjalananDinas.id, pdFail.id));
			}
		});
	});

	describe('GET /umum/surat/perjalanan-dinas/rekap', () => {
		let rekapDraftId: string;
		let rekapRegId: string;
		let rekapSecondPegawaiId: string;

		beforeAll(async () => {
			const pegawai2 = await db
				.insert(pegawai)
				.values({
					nama: 'Siti Rekap Test',
					namaTanpaGelar: 'Siti Rekap Test',
					instansi: 'Pemerintah Test',
					jenisPegawai: 'PPPK',
					jenisKelamin: 'P',
					tempatLahir: 'Kupang',
					tanggalLahir: '1992-05-05',
					skpdId: testSkpdId,
					namaSkpd: 'Dinas Kebersihan Test',
					kodePangkatGolongan: testPangkatKode,
					nip: '199205052020012002',
					status: STATUS.ACTIVE,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			rekapSecondPegawaiId = pegawai2[0].id;

			const [draftPd] = await db
				.insert(perjalananDinas)
				.values({
					tahun: 2026,
					tanggal: '2026-04-01',
					tanggalBerangkat: '2026-04-02',
					tanggalPulang: '2026-04-04',
					jumlahHari: 3,
					alatAngkut: 'Darat',
					tempatBerangkat: 'Lewoleba',
					tempatTujuan: 'Larantuka',
					maksudPd: 'Rekap Draft Test',
					namaTtd: 'Kepala Dinas',
					tempatTtd: 'Lewoleba',
					klasifikasiId: testKlasifikasiId,
					penomoranId: testPenomoranId,
					noTemplate: '090/{nomor}/DLH/2026',
					noUrut: 0,
					skpdId: testSkpdId,
					status: STATUS.DRAFT,
					withSpd: 0,
					spdStatus: STATUS.DRAFT,
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			rekapDraftId = draftPd.id;

			await db
				.insert(perjalananDinasPelaksana)
				.values({
					perjalananDinasId: rekapDraftId,
					pegawaiId: testPegawaiId,
					nama: 'Dr. H. Admin Suadmin, M.Si',
					nip: '197001011990011001',
					jabatan: 'Kepala Dinas',
					unitKerja: 'Dinas Kebersihan Test',
					pangkatGol: testPangkatKode,
					jenisPegawai: 'PNS',
					isPengikut: 0
				})
				.onConflictDoNothing();

			const [regPd] = await db
				.insert(perjalananDinas)
				.values({
					tahun: 2026,
					tanggal: '2026-05-10',
					tanggalBerangkat: '2026-05-11',
					tanggalPulang: '2026-05-15',
					jumlahHari: 5,
					alatAngkut: 'Udara',
					tempatBerangkat: 'Lewoleba',
					tempatTujuan: 'Kupang',
					maksudPd: 'Rekap Registered Test',
					namaTtd: 'Kepala Dinas',
					tempatTtd: 'Lewoleba',
					klasifikasiId: testKlasifikasiId,
					penomoranId: testPenomoranId,
					noTemplate: '090/{nomor}/DLH/2026',
					noUrut: 99,
					skpdId: testSkpdId,
					status: STATUS.REGISTERED,
					withSpd: 1,
					spdPenomoranId: testSpdPenomoranId,
					spdNoTemplate: '090/{nomor}/SPD/2026',
					spdNoUrut: 55,
					spdStatus: STATUS.REGISTERED,
					kodeRekening: '5.1.02.04.01.0001',
					createdBy: adminUserId,
					updatedBy: adminUserId
				})
				.returning();
			rekapRegId = regPd.id;

			await db.insert(perjalananDinasPelaksana).values([
				{
					perjalananDinasId: rekapRegId,
					pegawaiId: testPegawaiId,
					nama: 'Dr. H. Admin Suadmin, M.Si',
					nip: '197001011990011001',
					jabatan: 'Kepala Dinas',
					unitKerja: 'Dinas Kebersihan Test',
					pangkatGol: testPangkatKode,
					jenisPegawai: 'PNS',
					isPengikut: 0
				},
				{
					perjalananDinasId: rekapRegId,
					pegawaiId: rekapSecondPegawaiId,
					nama: 'Siti Rekap Test',
					nip: '199205052020012002',
					jabatan: 'Staf Teknis',
					unitKerja: 'Dinas Kebersihan Test',
					pangkatGol: testPangkatKode,
					jenisPegawai: 'PPPK',
					isPengikut: 1
				}
			]);
		});

		it('should return 200 with all statuses grouped by pelaksana when status is omitted', async () => {
			const res = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2026`,
				{ headers: authHeader }
			);
			expect(res.status).toBe(200);
			const body = (await res.json()) as { items: any[] };
			expect(Array.isArray(body.items)).toBe(true);

			const adminGroup = body.items.find((i) => i.pegawaiId === testPegawaiId);
			expect(adminGroup).toBeDefined();
			expect(adminGroup.totalPerjalanan).toBeGreaterThanOrEqual(2);
			const draftTrip = adminGroup.perjalanan.find((p: any) => p.id === rekapDraftId);
			const regTrip = adminGroup.perjalanan.find((p: any) => p.id === rekapRegId);
			expect(draftTrip).toBeDefined();
			expect(draftTrip.nomorSt).toBeNull();
			expect(regTrip).toBeDefined();
			expect(regTrip.nomorSt).toBe('090/99/DLH/2026');
			expect(regTrip.nomorSpd).toBe('090/55/SPD/2026');
		});

		it('should filter by single status and array status', async () => {
			const resSingle = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2026&status=${STATUS.REGISTERED}`,
				{ headers: authHeader }
			);
			expect(resSingle.status).toBe(200);
			const bodySingle = (await resSingle.json()) as { items: any[] };
			const adminGroup = bodySingle.items.find((i) => i.pegawaiId === testPegawaiId);
			expect(adminGroup.perjalanan.some((p: any) => p.id === rekapDraftId)).toBe(false);
			expect(adminGroup.perjalanan.some((p: any) => p.id === rekapRegId)).toBe(true);

			const resArr = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2026&status=${STATUS.DRAFT}&status=${STATUS.REGISTERED}`,
				{ headers: authHeader }
			);
			expect(resArr.status).toBe(200);
			const bodyArr = (await resArr.json()) as { items: any[] };
			const adminGroupArr = bodyArr.items.find((i) => i.pegawaiId === testPegawaiId);
			expect(adminGroupArr.perjalanan.some((p: any) => p.id === rekapDraftId)).toBe(true);
			expect(adminGroupArr.perjalanan.some((p: any) => p.id === rekapRegId)).toBe(true);
		});

		it('should filter by overlapping date range and pegawaiId', async () => {
			const resOverlap = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2026&tanggalMulai=2026-05-14&tanggalAkhir=2026-05-20&pegawaiId=${rekapSecondPegawaiId}`,
				{ headers: authHeader }
			);
			expect(resOverlap.status).toBe(200);
			const body = (await resOverlap.json()) as { items: any[] };
			expect(body.items.length).toBe(1);
			expect(body.items[0].pegawaiId).toBe(rekapSecondPegawaiId);
			expect(body.items[0].totalPerjalanan).toBe(1);
			expect(body.items[0].totalHari).toBe(5);
		});

		it('should return empty items when no data matches', async () => {
			const res = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2099`,
				{ headers: authHeader }
			);
			expect(res.status).toBe(200);
			const body = (await res.json()) as { items: any[] };
			expect(body.items).toEqual([]);
		});

		it('should return 400 on invalid query params', async () => {
			const resMissing = await app.request(`/umum/surat/perjalanan-dinas/rekap?tahun=2026`, {
				headers: authHeader
			});
			expect(resMissing.status).toBe(400);

			const resHalfDate = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2026&tanggalMulai=2026-05-01`,
				{ headers: authHeader }
			);
			expect(resHalfDate.status).toBe(400);

			const resReversedDate = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2026&tanggalMulai=2026-05-10&tanggalAkhir=2026-05-01`,
				{ headers: authHeader }
			);
			expect(resReversedDate.status).toBe(400);

			const resExtra = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2026&unknown=1`,
				{ headers: authHeader }
			);
			expect(resExtra.status).toBe(400);
		});

		it('should return 401 without auth', async () => {
			const resNoAuth = await app.request(
				`/umum/surat/perjalanan-dinas/rekap?skpdId=${testSkpdId}&tahun=2026`
			);
			expect(resNoAuth.status).toBe(401);
		});
	});
});
