import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { jenisNaskah, penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('Lab Pengujian Module', () => {
	let adminHeader: Record<string, string>;
	let adminId: string;
	let skpdId: string;
	let penomoranId: string;
	let jenisNaskahId: string;
	let kopSuratId: string;
	let pegawai1Id: string;
	let pegawai2Id: string;
	let titikPantauId: string;
	let parameterId: string;
	let parameterId2: string;
	let metodeId: string;
	let bakuMutuId: string;
	let createdPengujianId: string;
	const nonExistentId = '01900000-0000-7000-8000-000000000000';

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();

		const adminUser = await db.query.user.findFirst({
			where: eq(user.email, 'admin_counter_test@example.com')
		});
		adminId = adminUser!.id;

		// 1. Seed SKPD
		const [newSkpd] = await db
			.insert(skpd)
			.values({
				kode: 'LAB-PENGUJIAN-SKPD',
				nama: 'Dinas Lingkungan Hidup Kabupaten Lembata',
				isSkpd: 1,
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			})
			.returning();
		skpdId = newSkpd.id;

		// 2. Seed Pangkat Golongan
		await db
			.insert(pangkatGolongan)
			.values({
				kode: 'IV/a',
				pangkat: 'Pembina',
				golongan: 'IV/a',
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			})
			.onConflictDoNothing();

		// 3. Seed 2 Pegawai
		const [p1] = await db
			.insert(pegawai)
			.values({
				instansi: 'DLH Lembata',
				jenisPegawai: 'PNS',
				jenisKelamin: 'L',
				nama: 'Petrus Demon, S.Si',
				namaTanpaGelar: 'Petrus Demon',
				nip: '198501012010011001',
				jabatan: 'Kepala UPTD Laboratorium Lingkungan',
				skpdId,
				namaSkpd: 'Dinas Lingkungan Hidup Kabupaten Lembata',
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			})
			.returning();
		pegawai1Id = p1.id;

		const [p2] = await db
			.insert(pegawai)
			.values({
				instansi: 'DLH Lembata',
				jenisPegawai: 'PNS',
				jenisKelamin: 'P',
				nama: 'Maria Barek, A.Md',
				namaTanpaGelar: 'Maria Barek',
				nip: '199002022015022002',
				jabatan: 'Pranata Laboratorium',
				skpdId,
				namaSkpd: 'Dinas Lingkungan Hidup Kabupaten Lembata',
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			})
			.returning();
		pegawai2Id = p2.id;

		// 4. Seed Kop Surat
		const [newKop] = await db
			.insert(kopSurat)
			.values({
				skpdId,
				nama: 'Kop Laboratorium Lingkungan',
				topBaris1: 'PEMERINTAH KABUPATEN LEMBATA',
				topBaris2: 'DINAS LINGKUNGAN HIDUP',
				topBaris3: 'UPTD LABORATORIUM LINGKUNGAN',
				status: STATUS.ACTIVE,
				isDefault: 1,
				createdBy: adminId,
				updatedBy: adminId
			})
			.returning();
		kopSuratId = newKop.id;

		// 5. Seed Penomoran
		const [newJn] = await db
			.insert(jenisNaskah)
			.values({
				nama: 'Laporan Hasil Uji Lab Test',
				kode: 'LHU',
				isTerpusat: false,
				deskripsi: 'Jenis Naskah Laporan Hasil Uji',
				status: STATUS.ACTIVE
			})
			.returning();
		jenisNaskahId = newJn.id;

		const [newPen] = await db
			.insert(penomoran)
			.values({
				nama: 'Buku Agenda LHP',
				kode: '{nomor}/LHP/DLH/2026',
				template: '{nomor}/LHP/DLH/2026',
				jenisNaskahId,
				skpdId,
				tahun: 2026,
				nomorUrut: 0,
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			})
			.returning();
		penomoranId = newPen.id;

		// 6. Seed Titik Pantau via API
		const tpRes = await app.request('/layanan/lab/titik-pantau', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Mata Air Waikomo Hulu', alamat: 'Kelurahan Lewoleba Barat' })
		});
		const tpData = (await tpRes.json()) as any;
		titikPantauId = tpData.id;

		// 7. Seed Parameter via API
		const paramRes = await app.request('/layanan/lab/parameter', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				namaParameter: 'pH Air Pengujian',
				kelompok: 'Fisika-Kimia',
				satuan: 'pH Unit'
			})
		});
		const paramData = (await paramRes.json()) as any;
		parameterId = paramData.id;

		const param2Res = await app.request('/layanan/lab/parameter', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				namaParameter: 'Bau Air Pengujian',
				kelompok: 'Fisika-Kimia',
				satuan: 'Kualitatif'
			})
		});
		const param2Data = (await param2Res.json()) as any;
		parameterId2 = param2Data.id;

		// 8. Seed Metode via API
		const metodeRes = await app.request(`/layanan/lab/parameter/${parameterId}/metode`, {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ namaMetode: 'SNI 06-6989.11-2004', biaya: '30000.00' })
		});
		const metodeData = (await metodeRes.json()) as any;
		metodeId = metodeData.id;

		// 9. Seed Baku Mutu via API
		const bmRes = await app.request(`/layanan/lab/parameter/${parameterId}/baku-mutu`, {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ nomorRegulasi: 'PP 22/2021', bakuMutu: '6.0 - 9.0', jenisRumus: 'range' })
		});
		const bmData = (await bmRes.json()) as any;

		bakuMutuId = bmData.id;
	});

	describe('POST /layanan/lab/pengujian', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					penomoranId,
					titikPantauId,
					kopSuratId,
					namaLokasi: 'Hilir Sungai Lewoleba',
					tanggalSampling: '2026-04-01T08:00:00Z',
					tanggal: '2026-04-02',
					jenisContoh: 'Air Permukaan',
					kondisiContoh: 'dikemas dalam Wadah Plastik',
					metodeSampling: 'Sesaat (Grab Sampel)',
					persyaratanKesesuaian: 'PP 22 Tahun 2021',
					metodePengujian: 'SNI, Organoleptik',
					tempatTtd: 'Lewoleba',
					penandatangan1Id: pegawai1Id,
					penandatangan2Id: pegawai2Id,
					penandatangan1Nama: 'Petrus Demon, S.Si',
					penandatangan1Nip: '198501012010011001',
					penandatangan1Jabatan: 'Kepala UPTD Laboratorium',
					penandatangan1Pangkat: 'Pembina (IV/a)',
					penandatangan2Nama: 'Maria Barek, A.Md',
					penandatangan2Nip: '199002022015022002',
					penandatangan2Jabatan: 'Pranata Laboratorium',
					penandatangan2Pangkat: 'Pengatur (II/c)',
					kesimpulan: 'Kualitas air memenuhi baku mutu lingkungan',
					detail: []
				})
			});

			expect(res.status).toBe(401);
		});

		it('should return 400 when body is invalid', async () => {
			const res = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ penomoranId: 'invalid-uuid', detail: [] })
			});

			expect(res.status).toBe(400);
		});

		it('should return 201 when creating pengujian as admin', async () => {
			const res = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					penomoranId,
					titikPantauId,
					kopSuratId,
					namaLokasi: 'Hilir Sungai Lewoleba',
					tanggalSampling: '2026-04-01T08:00:00.000Z',
					tanggal: '2026-04-02',
					jenisContoh: 'Air Permukaan',
					kondisiContoh: 'dikemas dalam Wadah Plastik',
					metodeSampling: 'Sesaat (Grab Sampel)',
					persyaratanKesesuaian: 'PP 22 Tahun 2021',
					metodePengujian: 'SNI, Organoleptik',
					tempatTtd: 'Lewoleba',
					suhuUdara: '28.5',
					kondisiCuaca: 'Cerah Berawan',
					penandatangan1Id: pegawai1Id,
					penandatangan2Id: pegawai2Id,
					penandatangan1Nama: 'Petrus Demon, S.Si',
					penandatangan1Nip: '198501012010011001',
					penandatangan1Jabatan: 'Kepala UPTD Laboratorium',
					penandatangan1Pangkat: 'Pembina (IV/a)',
					penandatangan2Nama: 'Maria Barek, A.Md',
					penandatangan2Nip: '199002022015022002',
					penandatangan2Jabatan: 'Pranata Laboratorium',
					penandatangan2Pangkat: 'Pengatur (II/c)',
					kesimpulan: 'Kualitas air memenuhi baku mutu lingkungan',
					detail: [
						{
							parameterId,
							metodeId,
							petugasPengujiId: pegawai2Id,
							petugasPengujiNama: 'Maria Barek, A.Md',
							petugasPengujiNip: '199002022015022002',
							petugasPengujiJabatan: 'Pranata Laboratorium',
							petugasPengujiPangkat: 'Pengatur (II/c)',
							bakuMutuId,
							namaParameter: 'pH Air Pengujian',
							kelompokParameter: 'AIR-FISIKA',
							satuan: 'pH Unit',
							metode: 'SNI 06-6989.11-2004',
							hasil: '7.2',
							bakuMutu: '6.0 - 9.0',
							jenisRumus: 'range',
							keterangan: 'Memenuhi baku mutu'
						},
						{
							parameterId: parameterId2,
							metodeId,
							petugasPengujiId: pegawai2Id,
							petugasPengujiNama: 'Maria Barek, A.Md',
							petugasPengujiNip: '199002022015022002',
							petugasPengujiJabatan: 'Pranata Laboratorium',
							petugasPengujiPangkat: 'Pengatur (II/c)',
							namaParameter: 'Bau Air',
							kelompokParameter: 'AIR-FISIKA',
							satuan: 'Kualitatif',
							metode: 'Organoleptik',
							bakuMutu: 'Tidak berbau',
							hasil: 'Tidak berbau',
							jenisRumus: 'none',
							keterangan: 'Tidak berbau'
						}
					]
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.penomoranId).toBe(penomoranId);
			expect(data.status).toBe(STATUS.DRAFT);
			expect(data.nomorUrut).toBeNull();
			expect(data.skorPij).toBeDefined();

			createdPengujianId = data.id;
		});
	});

	describe('GET /layanan/lab/pengujian', () => {
		it('should return 200 with list of pengujian', async () => {
			const res = await app.request('/layanan/lab/pengujian', { method: 'GET', headers: adminHeader });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
			expect(Array.isArray(data.items)).toBe(true);
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should filter list by penomoranId', async () => {
			const res = await app.request(`/layanan/lab/pengujian?penomoranId=${penomoranId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].penomoranId).toBe(penomoranId);
		});

		it('should filter list by tahun', async () => {
			const res = await app.request('/layanan/lab/pengujian?tahun=2026', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
		});
	});

	describe('GET /layanan/lab/pengujian/:id', () => {
		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${nonExistentId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(404);
		});

		it('should return 404 when public access', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, { method: 'GET' });

			expect(res.status).toBe(404);
		});

		it('should return 200 with detail of pengujian including details', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdPengujianId);
			expect(data.parameterPengujian).toBe('2 Parameter');
			expect(data.jenisContoh).toBe('Air Permukaan');
			expect(data.kondisiContoh).toBe('dikemas dalam Wadah Plastik');
			expect(data.metodeSampling).toBe('Sesaat (Grab Sampel)');
			expect(data.persyaratanKesesuaian).toBe('PP 22 Tahun 2021');
			expect(data.metodePengujian).toBe('SNI, Organoleptik');
			expect(data.tempatTtd).toBe('Lewoleba');
			expect(Array.isArray(data.detail)).toBe(true);
			expect(data.detail.length).toBe(2);
			expect(data.detail[0].namaParameter).toBe('pH Air Pengujian');
			expect(data.detail[0].kelompokParameter).toBe('AIR-FISIKA');
			expect(data.detail[0].bakuMutu).toBe('6.0 - 9.0');
			expect(data.detail[0].hasil).toBe('7.2');
			expect(data.detail[1].namaParameter).toBe('Bau Air');
			expect(data.detail[1].kelompokParameter).toBe('AIR-FISIKA');
			expect(data.detail[1].bakuMutu).toBe('Tidak berbau');
			expect(data.detail[1].hasil).toBe('Tidak berbau');
		});
	});

	describe('PATCH /layanan/lab/pengujian/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ suhuUdara: '29.0' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 400 when body is empty', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({})
			});

			expect(res.status).toBe(400);
		});

		it('should return 400 when status update is mixed with content fields', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ kesimpulan: 'Kesimpulan Baru', status: STATUS.PENDING })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status sistem tidak boleh digabung');
		});

		it('should return 200 when updating pengujian content', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					suhuUdara: '29.0',
					kesimpulan: 'Kualitas air memenuhi baku mutu lingkungan (Revisi Pengamatan)'
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.suhuUdara).toBe('29.00');
			expect(data.kesimpulan).toBe('Kualitas air memenuhi baku mutu lingkungan (Revisi Pengamatan)');
		});

		it('should return 200 when updating pengujian detail array', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					detail: [
						{
							parameterId,
							metodeId,
							petugasPengujiId: pegawai2Id,
							petugasPengujiNama: 'Maria Barek, A.Md',
							petugasPengujiNip: '199002022015022002',
							petugasPengujiJabatan: 'Pranata Laboratorium',
							petugasPengujiPangkat: 'Pengatur (II/c)',
							bakuMutuId,
							namaParameter: 'pH Air Pengujian (Revisi)',
							kelompokParameter: 'AIR-FISIKA',
							satuan: 'pH Unit',
							metode: 'SNI 06-6989.11-2004',
							hasil: '7.0',
							bakuMutu: '6.0 - 9.0',
							jenisRumus: 'range',
							keterangan: 'Ideal'
						},
						{
							parameterId: parameterId2,
							metodeId,
							petugasPengujiId: pegawai2Id,
							petugasPengujiNama: 'Maria Barek, A.Md',
							petugasPengujiNip: '199002022015022002',
							petugasPengujiJabatan: 'Pranata Laboratorium',
							petugasPengujiPangkat: 'Pengatur (II/c)',
							namaParameter: 'Warna Air',
							kelompokParameter: 'AIR-FISIKA',
							satuan: 'Pt-Co',
							metode: 'Kolorimetri',
							bakuMutu: 'Tidak berwarna',
							hasil: 'Tidak berwarna',
							jenisRumus: 'none'
						}
					]
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdPengujianId);
		});
	});

	describe('POST & DELETE /layanan/lab/pengujian/:id/register-number', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}/register-number`, {
				method: 'POST'
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 and assign register number', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}/register-number`, {
				method: 'POST',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.nomorUrut).toBe(1);
			expect(data.status).toBe(STATUS.REGISTERED);
			expect(data.nomor).toBe('1/LHP/DLH/2026');
		});

		it('should return 422 when attempting to register report with date earlier than penomoran tanggalTerakhir', async () => {
			// Create another report with earlier date
			const createRes = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					penomoranId,
					titikPantauId,
					kopSuratId,
					namaLokasi: 'Hilir Sungai Lewoleba',
					tanggalSampling: '2026-03-01T08:00:00.000Z',
					tanggal: '2026-03-02',
					jenisContoh: 'Air Permukaan',
					kondisiContoh: 'dikemas dalam Wadah Plastik',
					metodeSampling: 'Sesaat (Grab Sampel)',
					tempatTtd: 'Lewoleba',
					penandatangan1Id: pegawai1Id,
					penandatangan2Id: pegawai2Id,
					penandatangan1Nama: 'Petrus Demon, S.Si',
					penandatangan1Nip: '198501012010011001',
					penandatangan1Jabatan: 'Kepala UPTD Laboratorium',
					penandatangan1Pangkat: 'Pembina (IV/a)',
					penandatangan2Nama: 'Maria Barek, A.Md',
					penandatangan2Nip: '199002022015022002',
					penandatangan2Jabatan: 'Pranata Laboratorium',
					penandatangan2Pangkat: 'Pengatur (II/c)',
					kesimpulan: 'Air Bersih',
					detail: [
						{
							parameterId,
							metodeId,
							petugasPengujiId: pegawai2Id,
							petugasPengujiNama: 'Maria Barek, A.Md',
							petugasPengujiNip: '199002022015022002',
							petugasPengujiJabatan: 'Pranata Laboratorium',
							petugasPengujiPangkat: 'Pengatur (II/c)',
							namaParameter: 'pH',
							kelompokParameter: 'AIR-FISIKA',
							satuan: 'pH Unit',
							metode: 'SNI',
							hasil: '7.0',
							bakuMutu: '6.0 - 9.0',
							jenisRumus: 'range'
						}
					]
				})
			});
			const earlierReport = (await createRes.json()) as any;

			const regRes = await app.request(`/layanan/lab/pengujian/${earlierReport.id}/register-number`, {
				method: 'POST',
				headers: adminHeader
			});

			expect(regRes.status).toBe(422);

			// Delete earlierReport
			await app.request(`/layanan/lab/pengujian/${earlierReport.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should return 422 when revoking a report that is not the latest registered number', async () => {
			// Create and register a second report with later date (2026-04-05)
			const createRes = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					penomoranId,
					titikPantauId,
					kopSuratId,
					namaLokasi: 'Hilir Sungai Lewoleba',
					tanggalSampling: '2026-04-05T08:00:00.000Z',
					tanggal: '2026-04-05',
					jenisContoh: 'Air Permukaan',
					kondisiContoh: 'dikemas dalam Wadah Plastik',
					metodeSampling: 'Sesaat (Grab Sampel)',
					tempatTtd: 'Lewoleba',
					penandatangan1Id: pegawai1Id,
					penandatangan2Id: pegawai2Id,
					penandatangan1Nama: 'Petrus Demon, S.Si',
					penandatangan1Nip: '198501012010011001',
					penandatangan1Jabatan: 'Kepala UPTD Laboratorium',
					penandatangan1Pangkat: 'Pembina (IV/a)',
					penandatangan2Nama: 'Maria Barek, A.Md',
					penandatangan2Nip: '199002022015022002',
					penandatangan2Jabatan: 'Pranata Laboratorium',
					penandatangan2Pangkat: 'Pengatur (II/c)',
					kesimpulan: 'Air Bersih 2',
					detail: [
						{
							parameterId,
							metodeId,
							petugasPengujiId: pegawai2Id,
							petugasPengujiNama: 'Maria Barek, A.Md',
							petugasPengujiNip: '199002022015022002',
							petugasPengujiJabatan: 'Pranata Laboratorium',
							petugasPengujiPangkat: 'Pengatur (II/c)',
							namaParameter: 'pH',
							kelompokParameter: 'AIR-FISIKA',
							satuan: 'pH Unit',
							metode: 'SNI',
							hasil: '7.0',
							bakuMutu: '6.0 - 9.0',
							jenisRumus: 'range'
						}
					]
				})
			});
			const report2 = (await createRes.json()) as any;

			await app.request(`/layanan/lab/pengujian/${report2.id}/register-number`, {
				method: 'POST',
				headers: adminHeader
			});

			// Now attempt to revoke createdPengujianId (which is nomorUrut 1 while penomoran is at 2)
			const revokeRes = await app.request(
				`/layanan/lab/pengujian/${createdPengujianId}/register-number`,
				{ method: 'DELETE', headers: adminHeader }
			);

			expect(revokeRes.status).toBe(422);

			// Revoke report2 first
			await app.request(`/layanan/lab/pengujian/${report2.id}/register-number`, {
				method: 'DELETE',
				headers: adminHeader
			});

			// Delete report2
			await app.request(`/layanan/lab/pengujian/${report2.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should return 422 when noTemplate and penomoran template are both empty (TEMPLATE_NOT_FOUND) or placeholder {klasifikasi} has no klasifikasiId', async () => {
			// Create jenis naskah & penomoran without template
			const jnRes = await app.request('/umum/penomoran/jenis-naskah', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'LHU Template Test', kode: 'LHU-TT' })
			});
			expect(jnRes.status).toBe(201);
			const jn = (await jnRes.json()) as any;

			const penRes = await app.request('/umum/penomoran', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					nama: 'Buku Agenda LHU Template Test',
					jenisNaskahId: jn.id,
					skpdId,
					tahun: 2026
				})
			});
			expect(penRes.status).toBe(201);
			const pen = (await penRes.json()) as any;

			await app.request(`/umum/penomoran/${pen.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: 10 })
			});

			const createRes = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					penomoranId: pen.id,
					titikPantauId,
					kopSuratId,
					namaLokasi: 'Lokasi Template Test',
					tanggalSampling: '2026-04-07T08:00:00.000Z',
					tanggal: '2026-04-07',
					jenisContoh: 'Air Permukaan',
					kondisiContoh: 'Baik',
					metodeSampling: 'Grab',
					tempatTtd: 'Lewoleba',
					penandatangan1Id: pegawai1Id,
					penandatangan2Id: pegawai2Id,
					penandatangan1Nama: 'Petrus Demon, S.Si',
					penandatangan1Nip: '198501012010011001',
					penandatangan1Jabatan: 'Kepala UPTD Laboratorium',
					penandatangan1Pangkat: 'Pembina (IV/a)',
					penandatangan2Nama: 'Maria Barek, A.Md',
					penandatangan2Nip: '199002022015022002',
					penandatangan2Jabatan: 'Pranata Laboratorium',
					penandatangan2Pangkat: 'Pengatur (II/c)',
					kesimpulan: 'Normal',
					detail: [
						{
							parameterId,
							metodeId,
							petugasPengujiId: pegawai2Id,
							petugasPengujiNama: 'Maria Barek, A.Md',
							petugasPengujiNip: '199002022015022002',
							petugasPengujiJabatan: 'Pranata Laboratorium',
							petugasPengujiPangkat: 'Pengatur (II/c)',
							namaParameter: 'pH',
							kelompokParameter: 'AIR-FISIKA',
							satuan: 'pH Unit',
							metode: 'SNI',
							hasil: '7.0',
							bakuMutu: '6.0 - 9.0',
							jenisRumus: 'range'
						}
					]
				})
			});
			expect(createRes.status).toBe(201);
			const report = (await createRes.json()) as any;

			// Both noTemplate and penomoran.template empty -> 422 TEMPLATE_NOT_FOUND
			const regMissingTpl = await app.request(`/layanan/lab/pengujian/${report.id}/register-number`, {
				method: 'POST',
				headers: adminHeader
			});
			expect(regMissingTpl.status).toBe(422);
			const missingTplData = (await regMissingTpl.json()) as any;
			expect(missingTplData.errorCode).toBe('TEMPLATE_NOT_FOUND');

			// Update penomoran template to require {klasifikasi} while report.klasifikasiId is null -> 422 KLASIFIKASI_REQUIRED_FOR_TEMPLATE
			await app.request(`/umum/penomoran/${pen.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: 0 })
			});
			await app.request(`/umum/penomoran/${pen.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ template: '{klasifikasi}/{nomor}/LAB/{tahun}' })
			});
			await app.request(`/umum/penomoran/${pen.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: 10 })
			});

			const regMissingKlas = await app.request(`/layanan/lab/pengujian/${report.id}/register-number`, {
				method: 'POST',
				headers: adminHeader
			});
			expect(regMissingKlas.status).toBe(422);
			const missingKlasData = (await regMissingKlas.json()) as any;
			expect(missingKlasData.errorCode).toBe('KLASIFIKASI_REQUIRED_FOR_TEMPLATE');

			await app.request(`/layanan/lab/pengujian/${report.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
			await app.request(`/umum/penomoran/${pen.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: 0 })
			});
			await app.request(`/umum/penomoran/${pen.id}`, { method: 'DELETE', headers: adminHeader });
			await app.request(`/umum/penomoran/jenis-naskah/${jn.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should return 422 when attempting to register again', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}/register-number`, {
				method: 'POST',
				headers: adminHeader
			});

			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.errorCode).toBe('ALREADY_REGISTERED');
		});

		it('should return 422 when attempting to modify content of a REGISTERED report', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ kesimpulan: 'Mencoba ubah laporan terdaftar' })
			});

			expect(res.status).toBe(422);
		});

		it('should return 422 when attempting to delete a REGISTERED report', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(422);
			const err = (await res.json()) as any;
			expect(err.errorCode).toBe('PENGUJIAN_LOCKED');
		});

		it('should return 200 and revoke register number', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}/register-number`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.nomorUrut).toBeNull();
			expect(data.status).toBe(STATUS.DRAFT);
		});

		it('should return 422 when attempting to revoke an unregistered report', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}/register-number`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(422);
			const data = (await res.json()) as any;
			expect(data.errorCode).toBe('NOT_REGISTERED');
		});
	});

	describe('DELETE /layanan/lab/pengujian/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'DELETE'
			});

			expect(res.status).toBe(401);
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${nonExistentId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(404);
		});

		it('should return 200 when deleting draft pengujian', async () => {
			const res = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			const getRes = await app.request(`/layanan/lab/pengujian/${createdPengujianId}`, {
				method: 'GET',
				headers: adminHeader
			});
			expect(getRes.status).toBe(404);
		});
	});

	describe('Additional Validation & Service Edge Cases', () => {
		const getBaseDetailItem = () => ({
			parameterId,
			metodeId,
			petugasPengujiId: pegawai2Id,
			petugasPengujiNama: 'Maria Barek, A.Md',
			petugasPengujiNip: '199002022015022002',
			petugasPengujiJabatan: 'Pranata Laboratorium',
			petugasPengujiPangkat: 'Pengatur (II/c)',
			bakuMutuId,
			namaParameter: 'pH Air Pengujian',
			kelompokParameter: 'AIR-FISIKA',
			satuan: 'pH Unit',
			metode: 'SNI 06-6989.11-2004',
			keterangan: 'Normal'
		});

		const buildValidBody = (detailItems: any[]) => ({
			penomoranId,
			titikPantauId,
			kopSuratId,
			namaLokasi: 'Hilir Sungai Lewoleba',
			tanggalSampling: '2026-04-01T08:00:00.000Z',
			tanggal: '2026-04-02',
			jenisContoh: 'Air Permukaan',
			kondisiContoh: 'dikemas dalam Wadah Plastik',
			metodeSampling: 'Sesaat (Grab Sampel)',
			persyaratanKesesuaian: 'PP 22 Tahun 2021',
			metodePengujian: 'SNI, Organoleptik',
			tempatTtd: 'Lewoleba',
			suhuUdara: '28.5',
			kondisiCuaca: 'Cerah Berawan',
			penandatangan1Id: pegawai1Id,
			penandatangan2Id: pegawai2Id,
			penandatangan1Nama: 'Petrus Demon, S.Si',
			penandatangan1Nip: '198501012010011001',
			penandatangan1Jabatan: 'Kepala UPTD Laboratorium',
			penandatangan1Pangkat: 'Pembina (IV/a)',
			penandatangan2Nama: 'Maria Barek, A.Md',
			penandatangan2Nip: '199002022015022002',
			penandatangan2Jabatan: 'Pranata Laboratorium',
			penandatangan2Pangkat: 'Pengatur (II/c)',
			kesimpulan: 'Kualitas air memenuhi baku mutu lingkungan',
			detail: detailItems
		});

		it('should validate various rumus formulas in detail items (none, linear, range, do)', async () => {
			// Missing jenisRumus
			const resNoRumus = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(buildValidBody([{ ...getBaseDetailItem(), hasil: '10' }]))
			});
			expect(resNoRumus.status).toBe(400);

			// rumus none missing bakuMutu or hasil
			const resNoneMissing = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([{ ...getBaseDetailItem(), jenisRumus: 'none', bakuMutu: 'Baku Mutu X' }])
				)
			});
			expect(resNoneMissing.status).toBe(400);

			const resNoneMissingBakuMutu = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([{ ...getBaseDetailItem(), jenisRumus: 'none', hasil: 'Positif' }])
				)
			});
			expect(resNoneMissingBakuMutu.status).toBe(400);

			// rumus linear missing bakuMutu, non-numeric bakuMutu, or missing hasil
			const resLinearMissingHasil = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([{ ...getBaseDetailItem(), jenisRumus: 'linear', bakuMutu: '50' }])
				)
			});
			expect(resLinearMissingHasil.status).toBe(400);

			const resLinearMissingBakuMutu = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([{ ...getBaseDetailItem(), jenisRumus: 'linear', hasil: '25' }])
				)
			});
			expect(resLinearMissingBakuMutu.status).toBe(400);

			const resLinearNonNumericBakuMutu = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([
						{ ...getBaseDetailItem(), jenisRumus: 'linear', bakuMutu: 'bukan-angka', hasil: '25' }
					])
				)
			});
			expect(resLinearNonNumericBakuMutu.status).toBe(400);

			// rumus range min > max, non-range text, missing bakuMutu, or missing hasil
			const resRangeMinGtMax = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([
						{ ...getBaseDetailItem(), jenisRumus: 'range', bakuMutu: '10 - 5', hasil: '7' }
					])
				)
			});
			expect(resRangeMinGtMax.status).toBe(400);

			const resRangeInvalidText = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([
						{ ...getBaseDetailItem(), jenisRumus: 'range', bakuMutu: 'Tidak berbau', hasil: '7' }
					])
				)
			});
			expect(resRangeInvalidText.status).toBe(400);

			const resRangeMissingBakuMutu = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([{ ...getBaseDetailItem(), jenisRumus: 'range', hasil: '7.0' }])
				)
			});
			expect(resRangeMissingBakuMutu.status).toBe(400);

			const resRangeMissingHasil = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([{ ...getBaseDetailItem(), jenisRumus: 'range', bakuMutu: '6.0 - 9.0' }])
				)
			});
			expect(resRangeMissingHasil.status).toBe(400);

			// rumus do missing bakuMutu, non-numeric bakuMutu, or missing hasil
			const resDoMissingBakuMutu = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(buildValidBody([{ ...getBaseDetailItem(), jenisRumus: 'do', hasil: '5' }]))
			});
			expect(resDoMissingBakuMutu.status).toBe(400);

			const resDoNonNumericBakuMutu = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([
						{ ...getBaseDetailItem(), jenisRumus: 'do', bakuMutu: 'bukan-angka', hasil: '5' }
					])
				)
			});
			expect(resDoNonNumericBakuMutu.status).toBe(400);

			const resDoMissingHasil = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([{ ...getBaseDetailItem(), jenisRumus: 'do', bakuMutu: '4' }])
				)
			});
			expect(resDoMissingHasil.status).toBe(400);

			// Valid payload covering range (X - Y & free user input without bakuMutuId) and do
			const resValidRangeDo = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([
						{
							...getBaseDetailItem(),
							parameterId,
							jenisRumus: 'range',
							bakuMutu: '6.0 - 9.0',
							hasil: '7.5'
						},
						{
							...getBaseDetailItem(),
							parameterId: parameterId2,
							jenisRumus: 'do',
							bakuMutu: '4.0',
							hasil: '5.5',
							bakuMutuId
						}
					])
				)
			});
			expect(resValidRangeDo.status).toBe(201);
			const createdDo = (await resValidRangeDo.json()) as any;
			await app.request(`/layanan/lab/pengujian/${createdDo.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			// Valid payload covering "-" range (ignored in Pij), none, and linear
			const resValidNoneLinear = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([
						{
							...getBaseDetailItem(),
							parameterId,
							jenisRumus: 'range',
							bakuMutu: '-',
							hasil: 'Tidak terdeteksi'
						},
						{
							...getBaseDetailItem(),
							parameterId: parameterId2,
							jenisRumus: 'linear',
							bakuMutu: '50',
							hasil: '25',
							bakuMutuId: null
						}
					])
				)
			});
			expect(resValidNoneLinear.status).toBe(201);
			const createdNoneLinear = (await resValidNoneLinear.json()) as any;

			// Clean up
			await app.request(`/layanan/lab/pengujian/${createdNoneLinear.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should create titik pantau automatically when titikPantauId is not provided', async () => {
			const bodyNoTitikPantau = buildValidBody([
				{
					...getBaseDetailItem(),
					parameterId,
					jenisRumus: 'range',
					bakuMutu: '6.0 - 9.0',
					hasil: '7.0'
				}
			]);
			delete (bodyNoTitikPantau as any).titikPantauId;

			const res = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(bodyNoTitikPantau)
			});
			expect(res.status).toBe(201);
			const created = (await res.json()) as any;
			expect(created.titikPantauId).toBeDefined();

			// Clean up
			await app.request(`/layanan/lab/pengujian/${created.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should support search and status query filters in list endpoint', async () => {
			const resStatus = await app.request('/layanan/lab/pengujian?status=0', {
				method: 'GET',
				headers: adminHeader
			});
			expect(resStatus.status).toBe(200);

			const resSearch = await app.request('/layanan/lab/pengujian?search=Lewoleba', {
				method: 'GET',
				headers: adminHeader
			});
			expect(resSearch.status).toBe(200);
		});

		it('should validate numeric fields, derive tahun from tanggal on PATCH, and omit PII on public detail', async () => {
			const validItem = {
				...getBaseDetailItem(),
				parameterId,
				jenisRumus: 'range',
				bakuMutu: '6.0 - 9.0',
				hasil: '7.0'
			};

			// Invalid suhuUdara and empty namaLokasi -> 400
			const invalidBody = { ...buildValidBody([validItem]), suhuUdara: 'panas', namaLokasi: '' };
			const invalidRes = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(invalidBody)
			});
			expect(invalidRes.status).toBe(400);

			// Create report, update tanggal -> tahun should match tanggal (2027), not tanggalSampling (2026)
			const createRes = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(buildValidBody([validItem]))
			});
			expect(createRes.status).toBe(201);
			const created = (await createRes.json()) as any;

			const patchRes = await app.request(`/layanan/lab/pengujian/${created.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ tanggal: '2027-02-15', tanggalSampling: '2026-12-20T08:00:00.000Z' })
			});
			expect(patchRes.status).toBe(200);
			const patched = (await patchRes.json()) as any;
			expect(patched.tahun).toBe(2027);

			// Publish report and fetch publicly (no auth header) -> PII omitted on relations
			await app.request(`/layanan/lab/pengujian/${created.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.PUBLISHED })
			});

			const pubRes = await app.request(`/layanan/lab/pengujian/${created.id}`, { method: 'GET' });
			expect(pubRes.status).toBe(200);
			const pubData = (await pubRes.json()) as any;
			expect(pubData.penandatangan1?.nik).toBeUndefined();
			expect(pubData.penandatangan1?.alamat).toBeUndefined();
			expect(pubData.penandatangan2?.nik).toBeUndefined();
			if (pubData.permohonan) {
				expect(pubData.permohonan.kontakPemohon).toBeUndefined();
				expect(pubData.permohonan.alamatPemohon).toBeUndefined();
			}

			// Revert to DRAFT and delete
			await app.request(`/layanan/lab/pengujian/${created.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.DRAFT })
			});
			await app.request(`/layanan/lab/pengujian/${created.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should evaluate formulas (none, linear, range, do) and composite Pij via HTTP', async () => {
			// 1. Only null-ratio detail (jenisRumus: none) -> skorPij = 0
			const nullRatioRes = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([
						{
							...getBaseDetailItem(),
							parameterId: parameterId2,
							bakuMutuId: null,
							jenisRumus: 'none',
							bakuMutu: 'Alami',
							hasil: '10'
						}
					])
				)
			});
			expect(nullRatioRes.status).toBe(201);
			const nullRatioData = (await nullRatioRes.json()) as any;
			expect(Number(nullRatioData.skorPij)).toBe(0);
			await app.request(`/layanan/lab/pengujian/${nullRatioData.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			// 2. Single-parameter formula scenarios via HTTP POST + GET
			const formulaCases = [
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'linear', bakuMutu: '10', hasil: '5' },
					expectedRasio: '0.500000',
					expectedBaru: '0.500000',
					expectedPij: '0.5000'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'linear', bakuMutu: '10,0', hasil: '2,5' },
					expectedRasio: '0.250000',
					expectedBaru: '0.250000',
					expectedPij: '0.2500'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'linear', bakuMutu: '10', hasil: '100' },
					expectedRasio: '10.000000',
					expectedBaru: '6.000000',
					expectedPij: '6.0000'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'linear', bakuMutu: '0', hasil: '5' },
					expectedRasio: '0.000000',
					expectedBaru: '0.000000',
					expectedPij: '0.0000'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'linear', bakuMutu: '10', hasil: '-5' },
					expectedRasio: '0.000000',
					expectedBaru: '0.000000',
					expectedPij: '0.0000'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'range', bakuMutu: '6.0 - 9.0', hasil: '7.5' },
					expectedRasio: '0.000000',
					expectedBaru: '0.000000',
					expectedPij: '0.0000'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'range', bakuMutu: '6.0 - 9.0', hasil: '6.5' },
					expectedRasio: '0.666667',
					expectedBaru: '0.666667',
					expectedPij: '0.6667'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'range', bakuMutu: '6,0 - 9,0', hasil: '8,0' },
					expectedRasio: '0.333333' as string | null,
					expectedBaru: '0.333333' as string | null,
					expectedPij: '0.3333'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'range', bakuMutu: '-', hasil: '7.0' },
					expectedRasio: null as string | null,
					expectedBaru: null as string | null,
					expectedPij: '0'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'do', bakuMutu: '4.0', hasil: '8.0' },
					expectedRasio: '0.000000',
					expectedBaru: '0.000000',
					expectedPij: '0.0000'
				},
				{
					item: { ...getBaseDetailItem(), jenisRumus: 'do', bakuMutu: '4.0', hasil: '5.0' },
					expectedRasio: '0.714286',
					expectedBaru: '0.714286',
					expectedPij: '0.7143'
				}
			];

			for (const fc of formulaCases) {
				const res = await app.request('/layanan/lab/pengujian', {
					method: 'POST',
					headers: adminHeader,
					body: JSON.stringify(buildValidBody([fc.item]))
				});
				expect(res.status).toBe(201);
				const created = (await res.json()) as any;
				expect(Number(created.skorPij)).toBe(Number(fc.expectedPij));

				const detailRes = await app.request(`/layanan/lab/pengujian/${created.id}`, {
					method: 'GET',
					headers: adminHeader
				});
				expect(detailRes.status).toBe(200);
				const detailData = (await detailRes.json()) as any;
				if (fc.expectedRasio === null) {
					expect(detailData.detail[0].rasioCiLij).toBeNull();
					expect(detailData.detail[0].rasioCiLijBaru).toBeNull();
				} else {
					expect(Number(detailData.detail[0].rasioCiLij)).toBe(Number(fc.expectedRasio));
					expect(Number(detailData.detail[0].rasioCiLijBaru)).toBe(Number(fc.expectedBaru));
				}

				await app.request(`/layanan/lab/pengujian/${created.id}`, {
					method: 'DELETE',
					headers: adminHeader
				});
			}

			// 3. Composite Pij exact check: linear (5/10 = 0.5) + range (7 in 6-9 = 0.333333) -> 0.4602
			const pijRes = await app.request('/layanan/lab/pengujian', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify(
					buildValidBody([
						{
							...getBaseDetailItem(),
							parameterId: parameterId2,
							bakuMutuId: null,
							jenisRumus: 'linear',
							bakuMutu: '10',
							hasil: '5'
						},
						{ ...getBaseDetailItem(), jenisRumus: 'range', bakuMutu: '6 - 9', hasil: '7' }
					])
				)
			});
			expect(pijRes.status).toBe(201);
			const pijData = (await pijRes.json()) as any;
			expect(pijData.skorPij).toBe('0.4602');

			await app.request(`/layanan/lab/pengujian/${pijData.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});
	});
});
