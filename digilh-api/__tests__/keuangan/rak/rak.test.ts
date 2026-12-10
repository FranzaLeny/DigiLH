import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { akun, mapAkunTahun, rak, rkaJadwal, spj, tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let userHeader: Record<string, string>;

beforeAll(async () => {
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_rak',
		password: 'password123',
		email: 'testuser_rak@example.com',
		name: 'Test User RAK',
		role: 'user'
	});
});

describe('GET /keuangan/rak/laporan', () => {
	it('should reject requests without authentication', async () => {
		const res = await app.request('/keuangan/rak/laporan');
		expect(res.status).toBe(401);
	});

	it('should return 400 for missing required query params', async () => {
		const res = await app.request('/keuangan/rak/laporan', { headers: userHeader });
		expect(res.status).toBe(400);
	});

	it('should return empty list if no data matches', async () => {
		const fakeUuid = '018e66e1-2292-710e-827d-944b93198031';
		const res = await app.request(`/keuangan/rak/laporan?skpdId=${fakeUuid}&jadwalId=${fakeUuid}`, {
			headers: userHeader
		});

		if (res.status !== 200) {
			console.log(await res.text());
		}
		expect(res.status).toBe(200);
		const json = (await res.json()) as any;
		expect(json.items).toBeArray();
	});

	it('should return 400 when providing only skpdId without jadwalId', async () => {
		const fakeUuid = '018e66e1-2292-710e-827d-944b93198031';
		const res = await app.request(`/keuangan/rak/laporan?skpdId=${fakeUuid}`, {
			headers: userHeader
		});
		expect(res.status).toBe(400);
	});

	it('should return 400 when providing only jadwalId without skpdId', async () => {
		const fakeUuid = '018e66e1-2292-710e-827d-944b93198031';
		const res = await app.request(`/keuangan/rak/laporan?jadwalId=${fakeUuid}`, {
			headers: userHeader
		});
		expect(res.status).toBe(400);
	});

	it('should support rkaSubGiatId query filter', async () => {
		const fakeUuid = '018e66e1-2292-710e-827d-944b93198031';
		const res = await app.request(
			`/keuangan/rak/laporan?rkaSubGiatId=${fakeUuid}&jadwalId=${fakeUuid}&skpdId=${fakeUuid}`,
			{ headers: userHeader }
		);
		expect(res.status).toBe(200);
		const json = (await res.json()) as any;
		expect(json.items).toBeArray();
	});

	it('should aggregate rak and spj correctly for valid data with merging and akun lookup', async () => {
		const daerahId = '00000000-0000-7000-8000-000000000001';
		const systemUserId = '00000000-0000-0000-0000-000000000000';
		const tahapId = '01900000-0000-7000-8000-000000009101';
		const jadwalId = '01900000-0000-7000-8000-000000009102';
		const skpdId = '01900000-0000-7000-8000-000000009103';
		const subSkpdId = '01900000-0000-7000-8000-000000009104';
		const subGiatId = '01900000-0000-7000-8000-000000009105';
		const rkaSubGiatId = '01900000-0000-7000-8000-000000009106';
		const akunId = '01900000-0000-7000-8000-000000009107';
		const danaId1 = '01900000-0000-7000-8000-000000009108';
		const danaId2 = '01900000-0000-7000-8000-000000009109';

		await db
			.insert(tahapan)
			.values({
				id: tahapId,
				namaTahap: 'Tahap RAK Laporan Test',
				status: STATUS.ACTIVE,
				createdBy: systemUserId,
				updatedBy: systemUserId
			})
			.onConflictDoNothing();

		await db
			.insert(rkaJadwal)
			.values({
				id: jadwalId,
				tahun: 2024,
				isPerubahan: 0,
				geserKhusus: 0,
				namaSubTahap: 'Jadwal RAK Laporan Test',
				tahapId,
				waktuMulai: new Date('2024-01-01'),
				waktuSelesai: new Date('2024-12-31'),
				status: STATUS.DRAFT,
				createdBy: systemUserId,
				updatedBy: systemUserId
			})
			.onConflictDoNothing();

		await db
			.insert(akun)
			.values({
				id: akunId,
				kodeAkun: '5.1.1',
				namaAkun: 'Akun A dari Akun Lookup',
				level: 3,
				createdBy: systemUserId,
				updatedBy: systemUserId
			})
			.onConflictDoNothing();

		await db.insert(mapAkunTahun).values({ akunId, tahun: 2024 }).onConflictDoNothing();

		await db
			.insert(spj)
			.values([
				{
					skpdId,
					tahun: 2024,
					kodeUrut: 'bku.001-1-2-3-4-5.1.1',
					kode: '5.1.1',
					uraian: 'Akun A',
					kodeSubSkpd: '1.02.0.00.0.00.01.0000',
					kodeSubGiat: '1.02.01.2.01.0001',
					pagu: 780,
					anggaran: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120],
					sisa: [9, 18, 27, 36, 45, 54, 63, 72, 81, 90, 99, 108],
					realisasi: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
					lsGaji: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					lsLain: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					upGuTu: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
					realisasiTotal: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
					lsGajiTotal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					lsLainTotal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					upGuTuTotal: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
					createdBy: systemUserId,
					updatedBy: systemUserId
				},
				{
					skpdId,
					tahun: 2024,
					kodeUrut: 'bku.001-1-2-3-4-5.1.2',
					kode: '5.1.2',
					uraian: 'Akun A Tambahan',
					kodeSubSkpd: '1.02.0.00.0.00.01.0000',
					kodeSubGiat: '1.02.01.2.01.0001',
					pagu: 60,
					anggaran: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
					sisa: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
					realisasi: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
					lsGaji: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					lsLain: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					upGuTu: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
					realisasiTotal: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
					lsGajiTotal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					lsLainTotal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
					upGuTuTotal: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
					createdBy: systemUserId,
					updatedBy: systemUserId
				}
			])
			.onConflictDoNothing();

		await db
			.insert(rak)
			.values([
				{
					tahun: 2024,
					daerahId,
					subGiatId,
					rkaSubGiatId,
					jadwalId,
					skpdId,
					subSkpdId,
					akunId,
					danaId: danaId1,
					kodeAkun: '5.1.1',
					namaAkun: 'Akun A',
					rak: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120],
					nilai: 780,
					nilaiRak: 780,
					kodeUrusan: '1',
					namaUrusan: 'Urusan A',
					kodeBidangUrusan: '1.02',
					namaBidangUrusan: 'Bidang A',
					kodeSkpd: '1.02.0.00.0.00.01.0000',
					namaSkpd: 'SKPD A',
					kodeSubSkpd: '1.02.0.00.0.00.01.0000',
					namaSubSkpd: 'Sub SKPD A',
					kodeProgram: '1.02.01',
					namaProgram: 'Program A',
					kodeGiat: '1.02.01.2.01',
					namaGiat: 'Giat A',
					kodeSubGiat: '1.02.01.2.01.0001',
					namaSubGiat: 'Sub Giat A',
					createdBy: systemUserId,
					updatedBy: systemUserId
				},
				{
					tahun: 2024,
					daerahId,
					subGiatId,
					rkaSubGiatId,
					jadwalId,
					skpdId,
					subSkpdId,
					akunId,
					danaId: danaId2,
					kodeAkun: '5.1.2',
					namaAkun: 'Akun A Tambahan',
					rak: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
					nilai: 60,
					nilaiRak: 60,
					kodeUrusan: '1',
					namaUrusan: 'Urusan A',
					kodeBidangUrusan: '1.02',
					namaBidangUrusan: 'Bidang A',
					kodeSkpd: '1.02.0.00.0.00.01.0000',
					namaSkpd: 'SKPD A',
					kodeSubSkpd: '1.02.0.00.0.00.01.0000',
					namaSubSkpd: 'Sub SKPD A',
					kodeProgram: '1.02.01',
					namaProgram: 'Program A',
					kodeGiat: '1.02.01.2.01',
					namaGiat: 'Giat A',
					kodeSubGiat: '1.02.01.2.01.0001',
					namaSubGiat: 'Sub Giat A',
					createdBy: systemUserId,
					updatedBy: systemUserId
				}
			])
			.onConflictDoNothing();

		const res = await app.request(`/keuangan/rak/laporan?skpdId=${skpdId}&jadwalId=${jadwalId}`, {
			headers: userHeader
		});

		expect(res.status).toBe(200);
		const json = (await res.json()) as any;

		expect(json.items).toBeArray();
		expect(json.items.length).toBeGreaterThan(0);
		expect(json.items[0].subGiatId).toBe(rkaSubGiatId);
		expect(json.items[0].nilaiAnggaran).toBe(840);
	});
});
