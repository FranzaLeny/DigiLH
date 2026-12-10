import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { getCurrentYear } from '@core/utils/date';
import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { jenisNaskah, penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let pegawaiHeader: Record<string, string>;
let skpdId: string;
let skpdId2: string;
let penomoranMasukId: string;
let penomoranMasukId2: string;
let penomoranKeluarId: string;
let penomoranTahunLainId: string;
let pegawaiPnsId: string;
let pegawaiNoRuangId: string;
let pegawaiNonAsnId: string;
let suratId1: string;
let suratId2: string;
let suratManualId: string;

interface SuratMasukRes {
	id: string;
	status: number;
	noUrut: number;
	tahun: number;
	pegawaiId: string | null;
	namaPenerima: string;
	nipPenerima: string | null;
	pangkatPenerima: string | null;
	penomoran?: { id: string };
}

const currentYear = getCurrentYear();
const nonExistentId = '01950000-0000-7000-8000-999999999999';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_sm',
		password: 'password123',
		email: 'testuser_forbidden_sm@example.com',
		name: 'Test User Forbidden SM',
		role: 'user'
	});
	pegawaiHeader = await getAuthUserHeaderByUsername({
		username: 'testpegawai_sm',
		password: 'password123',
		email: 'testpegawai_sm@example.com',
		name: 'Test Pegawai SM',
		role: 'pegawai'
	});

	const loggedInUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	const adminId = loggedInUser!.id;

	const [newSkpd] = await db
		.insert(skpd)
		.values({
			kode: 'SM-TEST-SKPD-1',
			nama: 'SKPD TEST SURAT MASUK 1',
			isSkpd: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	skpdId = newSkpd.id;

	const [newSkpd2] = await db
		.insert(skpd)
		.values({
			kode: 'SM-TEST-SKPD-2',
			nama: 'SKPD TEST SURAT MASUK 2',
			isSkpd: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	skpdId2 = newSkpd2.id;

	const [jnMasuk1] = await db
		.insert(jenisNaskah)
		.values({ nama: 'TEST_SM_AGENDA_1', kode: 'SM1', isTerpusat: false, status: STATUS.ACTIVE })
		.returning();

	const [jnMasuk2] = await db
		.insert(jenisNaskah)
		.values({ nama: 'TEST_SM_AGENDA_2', kode: 'SM2', isTerpusat: false, status: STATUS.ACTIVE })
		.returning();

	const [jnKeluar] = await db
		.insert(jenisNaskah)
		.values({ nama: 'TEST_SM_KELUAR', kode: 'SMK', isTerpusat: false, status: STATUS.ACTIVE })
		.returning();

	const [pnMasuk] = await db
		.insert(penomoran)
		.values({
			jenisNaskahId: jnMasuk1.id,
			kategori: 'SURAT-MASUK',
			tahun: currentYear,
			skpdId,
			nama: 'Agenda Surat Masuk Test',
			kode: 'SM',
			nomorUrut: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	penomoranMasukId = pnMasuk.id;

	const [pnMasuk2] = await db
		.insert(penomoran)
		.values({
			jenisNaskahId: jnMasuk2.id,
			kategori: 'SURAT-MASUK',
			tahun: currentYear,
			skpdId: skpdId2,
			nama: 'Agenda Surat Masuk Test 2',
			kode: 'SM2',
			nomorUrut: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	penomoranMasukId2 = pnMasuk2.id;

	const [pnKeluar] = await db
		.insert(penomoran)
		.values({
			jenisNaskahId: jnKeluar.id,
			kategori: 'SURAT-KELUAR',
			tahun: currentYear,
			skpdId,
			nama: 'Penomoran Surat Keluar Test SM',
			kode: 'SK',
			nomorUrut: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	penomoranKeluarId = pnKeluar.id;

	const [pnTahunLain] = await db
		.insert(penomoran)
		.values({
			jenisNaskahId: jnMasuk1.id,
			kategori: 'SURAT-MASUK',
			tahun: currentYear - 1,
			skpdId,
			nama: 'Agenda Surat Masuk Tahun Lalu',
			kode: 'SML',
			nomorUrut: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	penomoranTahunLainId = pnTahunLain.id;

	await db
		.insert(pangkatGolongan)
		.values([
			{
				kode: 'SM-III/b',
				pangkat: 'Penata Muda Tk. I',
				golongan: 'III',
				ruang: 'b',
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			},
			{
				kode: 'SM-IV/none',
				pangkat: null,
				golongan: 'IV',
				ruang: null,
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			}
		])
		.onConflictDoNothing();

	const [pg1] = await db
		.insert(pegawai)
		.values({
			instansi: 'DLH',
			jenisPegawai: 'PNS',
			jenisKelamin: 'L',
			nama: 'Budi Santoso, S.T.',
			namaTanpaGelar: 'Budi Santoso',
			nip: '199001012015011099',
			jabatan: 'Analis Lingkungan',
			kodePangkatGolongan: 'SM-III/b',
			skpdId,
			namaSkpd: 'SKPD TEST SURAT MASUK 1',
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	pegawaiPnsId = pg1.id;

	const [pg2] = await db
		.insert(pegawai)
		.values({
			instansi: 'DLH',
			jenisPegawai: 'PNS',
			jenisKelamin: 'P',
			nama: 'Siti Aminah',
			namaTanpaGelar: 'Siti Aminah',
			nip: '199102022016012099',
			jabatan: 'Kepala Bidang',
			kodePangkatGolongan: 'SM-IV/none',
			skpdId,
			namaSkpd: 'SKPD TEST SURAT MASUK 1',
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	pegawaiNoRuangId = pg2.id;

	const [pg3] = await db
		.insert(pegawai)
		.values({
			instansi: 'DLH',
			jenisPegawai: 'NON_ASN',
			jenisKelamin: 'L',
			nama: 'Andi Wijaya',
			namaTanpaGelar: 'Andi Wijaya',
			nip: null,
			jabatan: 'Tenaga Administrasi',
			kodePangkatGolongan: null,
			skpdId,
			namaSkpd: 'SKPD TEST SURAT MASUK 1',
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	pegawaiNonAsnId = pg3.id;
}, 15000);

describe('Umum Surat Masuk API', () => {
	const baseBody = () => ({
		skpdId,
		namaSkpd: 'SKPD TEST SURAT MASUK 1',
		penomoranId: penomoranMasukId,
		noBerkas: '005',
		pengirim: 'Sekretariat Daerah',
		tanggalSurat: `${currentYear}-03-01`,
		noSurat: '005/001/SETDA/2026',
		perihal: 'Undangan Rapat Koordinasi Lingkungan',
		noPetunjuk: 'PTJ-01',
		noPaket: 'PKT-01',
		sifat: 'B',
		tanggalTerima: `${currentYear}-03-05`,
		pegawaiId: pegawaiPnsId
	});

	it('401 Unauthorized tanpa autentikasi', async () => {
		const res = await app.request('/umum/surat/masuk');
		expect(res.status).toBe(401);
	});

	it('403 Forbidden untuk role user pada endpoint create/get/lock/delete', async () => {
		const res = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...userHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify(baseBody())
		});
		expect(res.status).toBe(403);
	});

	it('400 Bad Request saat tanggalSurat > tanggalTerima atau tanpa pegawaiId & namaPenerima', async () => {
		const resDate = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				...baseBody(),
				tanggalSurat: `${currentYear}-03-10`,
				tanggalTerima: `${currentYear}-03-05`
			})
		});
		expect(resDate.status).toBe(400);

		const { pegawaiId: _, ...withoutPegawai } = baseBody();
		const resPenerima = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify(withoutPegawai)
		});
		expect(resPenerima.status).toBe(400);
	});

	it('404 / 422 saat create dengan penomoran atau pegawai tidak valid', async () => {
		const resNotFoundPenomoran = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...baseBody(), penomoranId: nonExistentId })
		});
		expect(resNotFoundPenomoran.status).toBe(404);

		const resWrongKategori = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...baseBody(), penomoranId: penomoranKeluarId })
		});
		expect(resWrongKategori.status).toBe(422);

		const resWrongTahun = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...baseBody(), penomoranId: penomoranTahunLainId })
		});
		expect(resWrongTahun.status).toBe(422);

		const resNotFoundPegawai = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...baseBody(), pegawaiId: nonExistentId })
		});
		expect(resNotFoundPegawai.status).toBe(404);
	});

	it('201 Created dengan pegawai PNS (snapshot lengkap) dan Non-ASN / manual', async () => {
		const res1 = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify(baseBody())
		});
		expect(res1.status).toBe(201);
		const d1 = (await res1.json()) as SuratMasukRes;
		expect(d1.status).toBe(STATUS.DRAFT);
		expect(d1.noUrut).toBe(0);
		expect(d1.tahun).toBe(currentYear);
		expect(d1.namaPenerima).toBe('Budi Santoso, S.T.');
		expect(d1.nipPenerima).toBe('199001012015011099');
		expect(d1.pangkatPenerima).toBe('Penata Muda Tk. I (III/b)');
		suratId1 = d1.id;

		const res2 = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				...baseBody(),
				noSurat: '005/002/SETDA/2026',
				perihal: 'Surat Kedua',
				sifat: 'P',
				tanggalTerima: `${currentYear}-03-08`,
				pegawaiId: pegawaiNoRuangId
			})
		});
		expect(res2.status).toBe(201);
		const d2 = (await res2.json()) as SuratMasukRes;
		expect(d2.pangkatPenerima).toBe('IV');
		suratId2 = d2.id;

		const res3 = await app.request('/umum/surat/masuk', {
			method: 'POST',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				...baseBody(),
				skpdId: skpdId2,
				penomoranId: penomoranMasukId2,
				noSurat: '005/003/MANUAL/2026',
				perihal: 'Surat Manual Penerima',
				sifat: 'S',
				tanggalTerima: `${currentYear}-03-04`,
				pegawaiId: null,
				namaPenerima: 'Petugas Piket'
			})
		});
		expect(res3.status).toBe(201);
		const d3 = (await res3.json()) as SuratMasukRes;
		expect(d3.pegawaiId).toBeNull();
		expect(d3.namaPenerima).toBe('Petugas Piket');
		suratManualId = d3.id;
	});

	it('200 OK list, count, filter, sort, search, dan detail', async () => {
		const resList = await app.request(
			`/umum/surat/masuk?skpdId=${skpdId}&tahun=${currentYear}&sort=-tanggalTerima&sort=noSurat`
		);
		expect(resList.status).toBe(401);

		const resDefaultList = await app.request(`/umum/surat/masuk?tahun=${currentYear}`, {
			headers: authHeader
		});
		expect(resDefaultList.status).toBe(200);

		const resAuthList = await app.request(
			`/umum/surat/masuk?skpdId=${skpdId}&penomoranId=${penomoranMasukId}&pegawaiId=${pegawaiPnsId}&sifat=B&status=${STATUS.DRAFT}&tahun=${currentYear}&tanggalMulai=${currentYear}-03-01&tanggalAkhir=${currentYear}-03-31&sort=-tanggalTerima`,
			{ headers: authHeader }
		);
		expect(resAuthList.status).toBe(200);
		const listData = (await resAuthList.json()) as { items: SuratMasukRes[] };
		expect(listData.items.length).toBeGreaterThanOrEqual(1);

		const resArrayFilter = await app.request(
			`/umum/surat/masuk?skpdId=${skpdId}&skpdId=${skpdId2}&penomoranId=${penomoranMasukId}&penomoranId=${penomoranMasukId2}&status=${STATUS.DRAFT}&status=${STATUS.LOCKED}&tahun=${currentYear}&search=Koordinasi`,
			{ headers: authHeader }
		);
		expect(resArrayFilter.status).toBe(200);

		const resCount = await app.request(
			`/umum/surat/masuk/count?skpdId=${skpdId}&tahun=${currentYear}`,
			{ headers: authHeader }
		);
		expect(resCount.status).toBe(200);
		const countData = (await resCount.json()) as { count: number };
		expect(countData.count).toBeGreaterThanOrEqual(2);

		const resDetail = await app.request(`/umum/surat/masuk/${suratId1}`, { headers: authHeader });
		expect(resDetail.status).toBe(200);
		const detailData = (await resDetail.json()) as SuratMasukRes;
		expect(detailData.id).toBe(suratId1);
		expect(detailData.penomoran?.id).toBe(penomoranMasukId);

		const resNotFound = await app.request(`/umum/surat/masuk/${nonExistentId}`, {
			headers: authHeader
		});
		expect(resNotFound.status).toBe(404);
	});

	it('PATCH /umum/surat/masuk/:id update saat DRAFT dan validasi error', async () => {
		const resEmpty = await app.request(`/umum/surat/masuk/${suratId1}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({})
		});
		expect(resEmpty.status).toBe(400);

		const resInvalidDateRange = await app.request(`/umum/surat/masuk/${suratId1}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				tanggalSurat: `${currentYear}-03-09`,
				tanggalTerima: `${currentYear}-03-08`
			})
		});
		expect(resInvalidDateRange.status).toBe(400);

		const resNotFound = await app.request(`/umum/surat/masuk/${nonExistentId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ perihal: 'Baru' })
		});
		expect(resNotFound.status).toBe(404);

		const resBadDateExisting = await app.request(`/umum/surat/masuk/${suratId1}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ tanggalSurat: `${currentYear}-03-20` })
		});
		expect(resBadDateExisting.status).toBe(422);

		const resNullPegawaiNoName = await app.request(`/umum/surat/masuk/${suratId1}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ pegawaiId: null })
		});
		expect(resNullPegawaiNoName.status).toBe(422);

		const resUpdatePegawai = await app.request(`/umum/surat/masuk/${suratId1}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ pegawaiId: pegawaiNonAsnId, tanggalTerima: `${currentYear}-03-06` })
		});
		expect(resUpdatePegawai.status).toBe(200);
		const updated1 = (await resUpdatePegawai.json()) as SuratMasukRes;
		expect(updated1.namaPenerima).toBe('Andi Wijaya');
		expect(updated1.nipPenerima).toBeNull();
		expect(updated1.pangkatPenerima).toBeNull();

		const resUpdateManualName = await app.request(`/umum/surat/masuk/${suratManualId}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ namaPenerima: 'Petugas Piket Baru' })
		});
		expect(resUpdateManualName.status).toBe(200);
		const updatedManual = (await resUpdateManualName.json()) as SuratMasukRes;
		expect(updatedManual.namaPenerima).toBe('Petugas Piket Baru');
	});

	it('POST & DELETE /:id/lock mengelola nomor urut dan guard LOCKED', async () => {
		const resNotFoundLock = await app.request(`/umum/surat/masuk/${nonExistentId}/lock`, {
			method: 'POST',
			headers: authHeader
		});
		expect(resNotFoundLock.status).toBe(404);

		const resUnlockDraft = await app.request(`/umum/surat/masuk/${suratId1}/lock`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resUnlockDraft.status).toBe(422);

		// Lock suratId2 (tanggalTerima 03-08) -> noUrut 1
		const resLock2 = await app.request(`/umum/surat/masuk/${suratId2}/lock`, {
			method: 'POST',
			headers: authHeader
		});
		expect(resLock2.status).toBe(200);
		const locked2 = (await resLock2.json()) as SuratMasukRes;
		expect(locked2.status).toBe(STATUS.LOCKED);
		expect(locked2.noUrut).toBe(1);

		// Lock suratId2 lagi -> ALREADY_LOCKED (422)
		const resLock2Again = await app.request(`/umum/surat/masuk/${suratId2}/lock`, {
			method: 'POST',
			headers: authHeader
		});
		expect(resLock2Again.status).toBe(422);

		// Lock suratId1 (tanggalTerima 03-06 < tanggalTerakhir 03-08) -> 422
		const resLockOlder = await app.request(`/umum/surat/masuk/${suratId1}/lock`, {
			method: 'POST',
			headers: authHeader
		});
		expect(resLockOlder.status).toBe(422);

		// Update tanggalTerima suratId1 ke 03-09 lalu lock -> noUrut 2
		await app.request(`/umum/surat/masuk/${suratId1}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ tanggalTerima: `${currentYear}-03-09` })
		});
		const resLock1 = await app.request(`/umum/surat/masuk/${suratId1}/lock`, {
			method: 'POST',
			headers: authHeader
		});
		expect(resLock1.status).toBe(200);
		const locked1 = (await resLock1.json()) as SuratMasukRes;
		expect(locked1.noUrut).toBe(2);

		// PATCH & DELETE pada data LOCKED -> 422
		const resPatchLocked = await app.request(`/umum/surat/masuk/${suratId1}`, {
			method: 'PATCH',
			headers: { ...authHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ perihal: 'Tidak boleh' })
		});
		expect(resPatchLocked.status).toBe(422);

		const resDeleteLocked = await app.request(`/umum/surat/masuk/${suratId1}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resDeleteLocked.status).toBe(422);

		// GET /agenda saat data LOCKED (hanya mengembalikan status LOCKED terurut noUrut asc)
		const resAgendaUnauth = await app.request(
			`/umum/surat/masuk/agenda?skpdId=${skpdId}&tahun=${currentYear}`
		);
		expect(resAgendaUnauth.status).toBe(401);

		const resAgendaInvalid = await app.request('/umum/surat/masuk/agenda', { headers: authHeader });
		expect(resAgendaInvalid.status).toBe(400);

		const resAgenda = await app.request(
			`/umum/surat/masuk/agenda?skpdId=${skpdId}&tahun=${currentYear}`,
			{ headers: authHeader }
		);
		expect(resAgenda.status).toBe(200);
		const agendaData = (await resAgenda.json()) as { items: SuratMasukRes[] };
		expect(agendaData.items.length).toBe(2);
		expect(agendaData.items[0].noUrut).toBe(1);
		expect(agendaData.items[1].noUrut).toBe(2);

		const resAgendaSinglePn = await app.request(
			`/umum/surat/masuk/agenda?skpdId=${skpdId}&tahun=${currentYear}&penomoranId=${penomoranMasukId}&tanggalMulai=${currentYear}-03-09&tanggalAkhir=${currentYear}-03-09`,
			{ headers: authHeader }
		);
		expect(resAgendaSinglePn.status).toBe(200);
		const agendaSingleData = (await resAgendaSinglePn.json()) as { items: SuratMasukRes[] };
		expect(agendaSingleData.items.length).toBe(1);
		expect(agendaSingleData.items[0].id).toBe(suratId1);

		const resAgendaArrayPn = await app.request(
			`/umum/surat/masuk/agenda?skpdId=${skpdId}&tahun=${currentYear}&penomoranId=${penomoranMasukId}&penomoranId=${penomoranMasukId2}`,
			{ headers: authHeader }
		);
		expect(resAgendaArrayPn.status).toBe(200);

		// Unlock suratId2 (bukan nomor urut terakhir) -> 422
		const resUnlockNonLatest = await app.request(`/umum/surat/masuk/${suratId2}/lock`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resUnlockNonLatest.status).toBe(422);

		// Unlock suratId1 (nomor urut terakhir = 2) -> 200, tanggalTerakhir kembali ke 03-08
		const resUnlock1 = await app.request(`/umum/surat/masuk/${suratId1}/lock`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resUnlock1.status).toBe(200);
		const unlocked1 = (await resUnlock1.json()) as SuratMasukRes;
		expect(unlocked1.status).toBe(STATUS.DRAFT);
		expect(unlocked1.noUrut).toBe(0);

		// Unlock suratId2 (nomor urut terakhir = 1) -> 200, tidak ada locked tersisa (tanggalTerakhir null)
		const resUnlock2 = await app.request(`/umum/surat/masuk/${suratId2}/lock`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resUnlock2.status).toBe(200);
	});

	it('DELETE /umum/surat/masuk/:id menghapus data DRAFT dan 404 jika tidak ditemukan', async () => {
		const resDeleteNotFound = await app.request(`/umum/surat/masuk/${nonExistentId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resDeleteNotFound.status).toBe(404);

		const resDelete = await app.request(`/umum/surat/masuk/${suratManualId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(resDelete.status).toBe(200);
		const delData = await resDelete.json();
		expect(delData).toEqual({ deleted: true });
	});
});
