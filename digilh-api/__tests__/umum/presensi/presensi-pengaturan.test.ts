import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { presensiLog } from '@modules/umum/presensi/presensi.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let testSkpdId = '';
let testPengaturanId = '';
let testPegawaiId = '';
let testAdminUserId = '';
function generateRandomNIP(): string {
	// 1. Tanggal Lahir (Tahun 1970 - 2000)
	const birthYear = Math.floor(Math.random() * (2000 - 1970 + 1)) + 1970;
	const birthMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
	const birthDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');

	// 2. Tanggal Pengangkatan (Harus setelah umur 20 tahun)
	const hireYear = birthYear + 22 + Math.floor(Math.random() * 5);
	const hireMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');

	// 3. Jenis Kelamin (1 atau 2)
	const gender = Math.floor(Math.random() * 2) + 1;

	// 4. Nomor Urut (001 - 999)
	const sequence = String(Math.floor(Math.random() * 999) + 1).padStart(3, '0');

	return `${birthYear}${birthMonth}${birthDay}${hireYear}${hireMonth}${gender}${sequence}`;
}

// Contoh pemanggilan
beforeAll(async () => {
	authHeader = await getAuthAdminHeader();

	const adminUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	if (!adminUser) throw new Error('Admin user not found for seeding');
	testAdminUserId = adminUser.id;

	const uniq = crypto.randomUUID().split('-')[0];
	// Create test SKPD
	const [newSkpd] = await db
		.insert(skpd)
		.values({
			kode: `SKPD-TEST-PENG-${uniq}`,
			nama: 'SKPD Test Presensi Pengaturan',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testSkpdId = newSkpd.id;

	// Create test Pegawai
	const [newPegawai] = await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Pengaturan Pegawai',
			namaTanpaGelar: 'Pegawai Pengaturan Pegawai',
			nip: generateRandomNIP(),
			jenisPegawai: 'PNS',
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		})
		.returning();
	testPegawaiId = newPegawai.id;

	await db
		.insert(pangkatGolongan)
		.values([
			{
				kode: 'IV/a',
				pangkat: 'Pembina',
				golongan: 'IV',
				ruang: 'a',
				status: STATUS.ACTIVE,
				createdBy: adminUser.id,
				updatedBy: adminUser.id
			},
			{
				kode: 'III/d',
				pangkat: 'Penata Tk. I',
				golongan: 'III',
				ruang: 'd',
				status: STATUS.ACTIVE,
				createdBy: adminUser.id,
				updatedBy: adminUser.id
			},
			{
				kode: 'III/c',
				pangkat: 'Penata',
				golongan: 'III',
				ruang: 'c',
				status: STATUS.ACTIVE,
				createdBy: adminUser.id,
				updatedBy: adminUser.id
			}
		])
		.onConflictDoNothing();

	testPegawaiId = newPegawai.id;

	// Pegawai 1 (Eselon 2)
	await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Eselon 2',
			namaTanpaGelar: 'Pegawai Eselon 2',
			nip: generateRandomNIP(),
			jenisPegawai: 'PNS',
			eselon: 2,
			kodePangkatGolongan: 'IV/a',
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});
	// Pegawai 2 (Eselon 3)
	await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Eselon 3',
			namaTanpaGelar: 'Pegawai Eselon 3',
			nip: generateRandomNIP(),
			jenisPegawai: 'PNS',
			eselon: 3,
			kodePangkatGolongan: 'IV/a',
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});
	// Pegawai 3 (Eselon 3, Pangkat III/c)
	await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Eselon 3 Pangkat c',
			namaTanpaGelar: 'Pegawai Eselon 3 Pangkat c',
			nip: generateRandomNIP(),
			jenisPegawai: 'PNS',
			eselon: 3,
			kodePangkatGolongan: 'III/c',
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});
	// Pegawai 4 (Eselon 6, Pangkat III/c, NIP 2)
	await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Staf A',
			namaTanpaGelar: 'Pegawai Staf A',
			nip: `1${generateRandomNIP().substring(1)}`,
			jenisPegawai: 'PNS',
			eselon: 6,
			kodePangkatGolongan: 'III/c',
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});
	// Pegawai 5 (Eselon 6, Pangkat III/c, NIP 2)
	await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Staf B',
			namaTanpaGelar: 'Pegawai Staf B',
			nip: `2${generateRandomNIP().substring(1)}`,
			jenisPegawai: 'PNS',
			eselon: 6,
			kodePangkatGolongan: 'III/c',
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});
	// Pegawai 6 (Eselon null, Pangkat III/c, NIP null)
	await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Staf C',
			namaTanpaGelar: 'Pegawai Staf C',
			jenisPegawai: 'NON_ASN',
			eselon: 6,
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});
	// Pegawai 7 (Eselon null, Pangkat III/c, NIP 000)
	await db
		.insert(pegawai)
		.values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'L',
			nama: 'Pegawai Staf D',
			namaTanpaGelar: 'Pegawai Staf D',
			jenisPegawai: 'NON_ASN',
			eselon: 6,
			status: STATUS.ACTIVE,
			createdBy: adminUser.id,
			updatedBy: adminUser.id
		});
});

const payload = {
	latitude: '-6.200000',
	longitude: '106.816666',
	radius: 100,
	tanggalMulai: '2026-01-01',
	jamMasuk: '08:00:00',
	jamIstirahatMulai: '12:00:00',
	jamIstirahatSelesai: '13:00:00',
	jamPulang: '16:00:00',
	jadwalHarian: [
		{ hari: 1, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
		{ hari: 2, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
		{ hari: 3, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
		{ hari: 4, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
		{ hari: 5, jamMasuk: '07:30:00', jamPulang: '11:00:00', isLibur: 0 },
		{ hari: 6, jamMasuk: '00:00:00', jamPulang: '00:00:00', isLibur: 1 },
		{ hari: 0, jamMasuk: '00:00:00', jamPulang: '00:00:00', isLibur: 1 }
	]
};

describe('POST /umum/presensi/pengaturan', () => {
	it('should create new pengaturan (DRAFT)', async () => {
		const res = await app.request('/umum/presensi/pengaturan', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, skpdId: testSkpdId })
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.id).toBeDefined();
	});
});

describe('GET /umum/presensi/pengaturan', () => {
	it('should list pengaturan by skpd', async () => {
		const res = await app.request(`/umum/presensi/pengaturan?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.items.length).toBeGreaterThan(0);
		expect(json.items[0].status).toBe(STATUS.DRAFT);

		testPengaturanId = json.items[0].id;
	});
});

describe('GET /umum/presensi/pengaturan/skpd', () => {
	it('should get pengaturan active by skpd', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/skpd?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});

		// It will return 404 because status is still DRAFT (not ACTIVE)
		expect(res.status).toBe(404);
	});
});

describe('GET /umum/presensi/pengaturan/:id', () => {
	it('should get detail pengaturan', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.id).toBe(testPengaturanId);
	});
});

describe('PATCH /umum/presensi/pengaturan/:id', () => {
	it('should update pengaturan status to ACTIVE', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});

		expect(res.status).toBe(200);

		// Verify
		const detail = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'GET',
			headers: authHeader
		});
		const json: any = await detail.json();
		expect(json.status).toBe(STATUS.ACTIVE);
		// tanggalMulai should be set to today when activated
		expect(json.tanggalMulai).toBeDefined();
		expect(json.tanggalBerakhir).toBeNull();
	});

	it('should get active pengaturan by skpd after activation', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/skpd?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.id).toBe(testPengaturanId);
		expect(json.status).toBe(STATUS.ACTIVE);
	});

	it('should return 400 when updating status along with other fields', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.ACTIVE, radius: 100 })
		});

		expect(res.status).toBe(400);
		const json: any = await res.json();
		expect(json.errorCode).toBe('INVALID_JSON_DATA');
		expect(json.formErrors[0]).toBeString();
	});

	it('should not update pengaturan status to INACTIVE if tanggalBerakhir is null', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.INACTIVE })
		});

		const json: any = await res.json();
		expect(res.status).toBe(400);
		expect(json.errorCode).toBe('INVALID_JSON_DATA');
		expect(json.formErrors).toBeArrayOfSize(1);
	});
	it('should update pengaturan status to INACTIVE', async () => {
		await db
			.insert(presensiLog)
			.values({
				pengaturanId: testPengaturanId,
				pegawaiId: testPegawaiId,
				tanggal: '2026-06-15',
				tipe: 'masuk',
				waktu: new Date('2026-06-15T07:00:00Z'),
				latitude: '-6.20',
				longitude: '106.81',
				status: 1,
				isLuarRadius: 0
			});

		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.INACTIVE, tanggalBerakhir: '2026-01-01' }) // Earlier than 2026-06-15
		});

		expect(res.status).toBe(200);
		const json: any = await res.json();

		expect(json.status).toBe(STATUS.INACTIVE);
		expect(json.tanggalBerakhir).toBeDefined();
		expect(json.tanggalBerakhir).toBe('2026-06-15'); // Should be adjusted to last log date
	});

	it('should return 400 when no update field is provided', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({})
		});

		expect(res.status).toBe(400);
		const json: any = await res.json();
		expect(json.errorCode).toBe('INVALID_JSON_DATA');
		expect(json.formErrors[0]).toBeString();
	});
	it('should return 400 when INACTIVE updated with other fields besides tanggalBerakhir', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.INACTIVE, tanggalBerakhir: '2026-12-31', radius: 100 })
		});

		expect(res.status).toBe(400);
		const json: any = await res.json();
		expect(json.errorCode).toBe('INVALID_JSON_DATA');
		expect(json.formErrors[0]).toBeString();
	});
});

describe('DELETE /umum/presensi/pengaturan/:id', () => {
	it('should delete a DRAFT pengaturan', async () => {
		// Create another draft
		await app.request('/umum/presensi/pengaturan', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, skpdId: testSkpdId })
		});

		const list = await app.request(`/umum/presensi/pengaturan?skpdId=${testSkpdId}`, {
			method: 'GET',
			headers: authHeader
		});
		const jsonList: any = await list.json();
		const draftItem = jsonList.items.find((i: any) => i.status === STATUS.DRAFT);
		if (draftItem) {
			const delRes = await app.request(`/umum/presensi/pengaturan/${draftItem.id}`, {
				method: 'DELETE',
				headers: authHeader
			});
			expect(delRes.status).toBe(200);
		}
	});
});

describe('POST /umum/presensi/pengaturan', () => {
	it('should success when creating DRAFT but another DRAFT exists', async () => {
		// Let's create a DRAFT for testSkpdId
		const res1 = await app.request('/umum/presensi/pengaturan', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, skpdId: testSkpdId })
		});
		expect(res1.status).toBe(200);

		// Insert new pegawai before the second DRAFT to trigger merge & sort logic in generatePresensiPegawai
		const uniq = crypto.randomUUID().split('-')[0];
		await db.insert(pegawai).values({
			skpdId: testSkpdId,
			namaSkpd: 'SKPD Test Presensi Pengaturan',
			instansi: 'Pemkab',
			jenisKelamin: 'P',
			nama: 'Pegawai Untuk Skenario B',
			namaTanpaGelar: 'Pegawai Untuk Skenario B',
			nip: `NIP-SKEN-B-${uniq}`,
			jenisPegawai: 'PNS',
			eselon: 1, // High priority
			kodePangkatGolongan: null,
			status: STATUS.ACTIVE,
			createdBy: testAdminUserId,
			updatedBy: testAdminUserId
		});

		// Now try to create another one
		const res = await app.request('/umum/presensi/pengaturan', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, skpdId: testSkpdId })
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		const draftId = json.id;

		// PATCH the draft to update its fields including jadwalHarian
		const patchRes = await app.request(`/umum/presensi/pengaturan/${draftId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				radius: 200,
				jadwalHarian: [
					{ hari: 1, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
					{ hari: 2, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
					{ hari: 3, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
					{ hari: 4, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
					{ hari: 5, jamMasuk: '07:30:00', jamPulang: '11:00:00', isLibur: 0 },
					{ hari: 6, jamMasuk: '00:00:00', jamPulang: '00:00:00', isLibur: 1 },
					{ hari: 0, jamMasuk: '00:00:00', jamPulang: '00:00:00', isLibur: 1 }
				]
			})
		});
		expect(patchRes.status).toBe(200);
	});
});

describe('PATCH /umum/presensi/pengaturan/:id', () => {
	it('should return 404 when updating non-existent pengaturan', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/019f098e-b8d6-77a7-a2d4-7eeeeeeeeee9`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				radius: 200,
				jadwalHarian: [
					{ hari: 1, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
					{ hari: 2, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
					{ hari: 3, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
					{ hari: 4, jamMasuk: '07:30:00', jamPulang: '16:00:00', isLibur: 0 },
					{ hari: 5, jamMasuk: '07:30:00', jamPulang: '11:00:00', isLibur: 0 },
					{ hari: 6, jamMasuk: '00:00:00', jamPulang: '00:00:00', isLibur: 1 },
					{ hari: 0, jamMasuk: '00:00:00', jamPulang: '00:00:00', isLibur: 1 }
				]
			})
		});
		expect(res.status).toBe(404);
		const json: any = await res.json();
		expect(json.errorCode).toBe('DATA_NOT_FOUND');
	});
});

describe('DELETE /umum/presensi/pengaturan/:id', () => {
	it('should return 404 when deleting ACTIVE pengaturan', async () => {
		// testPengaturanId is currently ACTIVE from previous test
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404); // service throws 404
	});
});

describe('PUT /umum/presensi/pengaturan/:id/pegawai', () => {
	it('should insert (upsert) pegawai to pengaturan', async () => {
		// Create a new Pegawai on the fly to test insertion
		const uniq = crypto.randomUUID().split('-')[0];
		const [newPegawai] = await db
			.insert(pegawai)
			.values({
				skpdId: testSkpdId,
				namaSkpd: 'SKPD Test Presensi Pengaturan',
				instansi: 'Pemkab',
				jenisKelamin: 'L',
				nama: 'Pegawai Baru Pengaturan',
				namaTanpaGelar: 'Pegawai Baru Pengaturan',
				nip: `NIP-BARU-${uniq}`,
				jenisPegawai: 'PNS',
				status: STATUS.ACTIVE,
				createdBy: testAdminUserId,
				updatedBy: testAdminUserId
			})
			.returning();

		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}/pegawai`, {
			method: 'PUT',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				presensiPegawai: [{ pegawaiId: newPegawai.id, nomorUrut: 99, isNew: true }]
			})
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(json.message).toBe('Anggota presensi berhasil diperbarui');
	});

	it('should update existing pegawai to pengaturan and ignore non-existing', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}/pegawai`, {
			method: 'PUT',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				presensiPegawai: [
					{
						pegawaiId: testPegawaiId,
						nomorUrut: 10, // updating nomorUrut
						isNew: false
					},
					{
						pegawaiId: '019f098e-b8d6-77a7-a2d4-7eeeeeeeeee9', // dummy (will be ignored or throw based on logic, wait actually findPegawaiAktifByIds will ignore it)
						nomorUrut: 3,
						isNew: true
					}
				]
			})
		});
		expect(res.status).toBe(200);
	});

	it('should delete pegawai from pengaturan if nomorUrut is 0', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}/pegawai`, {
			method: 'PUT',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				presensiPegawai: [
					{
						pegawaiId: testPegawaiId,
						nomorUrut: 0, // deleting
						isNew: false
					}
				]
			})
		});
		expect(res.status).toBe(200);
	});

	it('should return 404 when updating pegawai on non-existent pengaturan', async () => {
		const res = await app.request(
			`/umum/presensi/pengaturan/019f098e-b8d6-77a7-a2d4-7eeeeeeeeee9/pegawai`,
			{
				method: 'PUT',
				headers: { ...authHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					presensiPegawai: [{ pegawaiId: testPegawaiId, nomorUrut: 1, isNew: false }]
				})
			}
		);
		expect(res.status).toBe(404);
	});

	it('should return 400 when missing body validation', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}/pegawai`, {
			method: 'PUT',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({})
		});
		expect(res.status).toBe(400);
		const json: any = await res.json();
		expect(json.errorCode).toBe('INVALID_JSON_DATA');
		expect(json.formErrors).toBeDefined();
	});
});

describe('GET /umum/presensi/pengaturan/:id/pegawai', () => {
	it('should get list of pegawai in pengaturan', async () => {
		const res = await app.request(`/umum/presensi/pengaturan/${testPengaturanId}/pegawai`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const json: any = await res.json();
		expect(Array.isArray(json.presensiPegawai)).toBeTrue();
		expect(json.presensiPegawai.length).toBeGreaterThan(0);
	});
});

describe('PATCH /umum/presensi/pengaturan/:id - Date Overlap Validation (Exclusion Constraint)', () => {
	let overlapTestSkpdId = '';

	beforeAll(async () => {
		const uniq = crypto.randomUUID().split('-')[0];
		const [newSkpd] = await db
			.insert(skpd)
			.values({
				kode: `SKPD-TEST-OVERLAP-${uniq}`,
				nama: 'SKPD Test Presensi Overlap',
				isSkpd: 1,
				status: STATUS.ACTIVE,
				createdBy: testAdminUserId,
				updatedBy: testAdminUserId
			})
			.returning();
		overlapTestSkpdId = newSkpd.id;
	});

	it('should prevent overlapping date ranges on status changes', async () => {
		// 1. Create a DRAFT pengaturan A: 2026-01-01 to null
		const resA = await app.request('/umum/presensi/pengaturan', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, skpdId: overlapTestSkpdId, tanggalMulai: '2026-01-01' })
		});
		expect(resA.status).toBe(200);
		const jsonA: any = await resA.json();
		const idA = jsonA.id;

		// 2. Activate A (2026-01-01 to null) -> SUCCESS
		const resActA = await app.request(`/umum/presensi/pengaturan/${idA}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(resActA.status).toBe(200);

		// 3. Deactivate A (set tanggalBerakhir to 2026-05-31 and status to INACTIVE) -> SUCCESS
		const resDeactA = await app.request(`/umum/presensi/pengaturan/${idA}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.INACTIVE, tanggalBerakhir: '2026-05-31' })
		});
		expect(resDeactA.status).toBe(200);

		// 4. Create a DRAFT pengaturan B: 2026-03-01 to null
		const resB = await app.request('/umum/presensi/pengaturan', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, skpdId: overlapTestSkpdId, tanggalMulai: '2026-03-01' })
		});
		expect(resB.status).toBe(200);
		const jsonB: any = await resB.json();
		const idB = jsonB.id;

		// 5. Activate B (2026-03-01 to null) -> FAIL (409 overlap with A which is 2026-01-01 to 2026-05-31)
		const resActB = await app.request(`/umum/presensi/pengaturan/${idB}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(resActB.status).toBe(409);
		const jsonActB: any = await resActB.json();
		// console.log({ jsonActB });

		expect(jsonActB.errorCode).toBe('EXCLUSION_VIOLATION');

		// 6. Update B tanggalMulai to 2026-06-01 (still in DRAFT status, should succeed)
		const resUpdateBDraft = await app.request(`/umum/presensi/pengaturan/${idB}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ tanggalMulai: '2026-06-01' })
		});
		expect(resUpdateBDraft.status).toBe(200);

		// 7. Try activating B again -> SUCCESS (no longer overlapping since A ends on 2026-05-31)
		const resActB2 = await app.request(`/umum/presensi/pengaturan/${idB}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(resActB2.status).toBe(200);

		// 8. Create C (DRAFT, 2026-01-01 to null) -> SUCCESS (DRAFT can overlap)
		const resC = await app.request('/umum/presensi/pengaturan', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, skpdId: overlapTestSkpdId, tanggalMulai: '2026-01-01' })
		});
		expect(resC.status).toBe(200);

		// 9. Update tanggalMulai of B (currently Active, 2026-06-01 to null) to 2026-05-01 (overlaps with A: 2026-01-01 to 2026-05-31) -> FAIL (409)
		const resUpdateB = await app.request(`/umum/presensi/pengaturan/${idB}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ tanggalMulai: '2026-05-01' })
		});
		expect(resUpdateB.status).toBe(409);
		const jsonUpdateB: any = await resUpdateB.json();
		expect(jsonUpdateB.errorCode).toBe('EXCLUSION_VIOLATION');
	});
});
