import { beforeAll, describe, expect, it } from 'bun:test';

import { db } from '@core/lib/db';
import { spj } from '@/modules/schema';
import app from '@/routes';

import { getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let userHeader: Record<string, string>;

beforeAll(async () => {
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_spj',
		password: 'password123',
		email: 'testuser_spj@example.com',
		name: 'Test User SPJ',
		role: 'user'
	});
});

describe('GET /keuangan/spj/laporan', () => {
	it('should reject requests without authentication', async () => {
		const res = await app.request('/keuangan/spj/laporan');
		expect(res.status).toBe(401);
	});

	it('should return 400 for missing required query params', async () => {
		const res = await app.request('/keuangan/spj/laporan?tahun=2024', { headers: userHeader });
		expect(res.status).toBe(400);
		const json: any = await res.json();
		expect(json.errorCode).toBe('INVALID_QUERY_PARAM');
	});

	it('should return 404 if no data matches', async () => {
		const fakeUuid = '018e66e1-2292-710e-827d-944b93198031';
		const res = await app.request(`/keuangan/spj/laporan?tahun=2024&skpdId=${fakeUuid}`, {
			headers: userHeader
		});
		expect(res.status).toBe(404);
		const json = (await res.json()) as any;
		expect(json.errorCode ?? json.error).toBe('NOT_FOUND');
		expect(json.message).toBe('Data Spj tidak ditemukan.');
	});

	it('should successfully group and return SPJ report data', async () => {
		const skpdId = '01900000-0000-7000-8000-000000009201';
		const systemUserId = '00000000-0000-0000-0000-000000000000';

		await db
			.insert(spj)
			.values([
				{
					skpdId,
					tahun: 2024,
					kodeUrut: 'bku.001-1-2-3-4-5.1.01.01.001',
					kode: '5.1.01',
					uraian: 'Belanja Pegawai',
					kodeSubSkpd: '3.27.0.00.0.00.01.0000',
					kodeSubGiat: '3.27.01.2.01.0001',
					anggaran: [1000000],
					sisa: [500000],
					realisasi: [500000],
					lsGaji: [100000],
					lsLain: [200000],
					upGuTu: [200000],
					realisasiTotal: [500000],
					lsGajiTotal: [100000],
					lsLainTotal: [200000],
					upGuTuTotal: [200000],
					pagu: 1000000,
					createdBy: systemUserId,
					updatedBy: systemUserId
				},
				{
					skpdId,
					tahun: 2024,
					kodeUrut: 'bku.001-1-2-3',
					kode: '',
					uraian: 'Non-Akun Group',
					kodeSubSkpd: '3.27.0.00.0.00.01.0000',
					kodeSubGiat: '3.27.01.2.01.0001',
					anggaran: [500000],
					sisa: [250000],
					realisasi: [250000],
					lsGaji: [50000],
					lsLain: [100000],
					upGuTu: [100000],
					realisasiTotal: [250000],
					lsGajiTotal: [50000],
					lsLainTotal: [100000],
					upGuTuTotal: [100000],
					pagu: 500000,
					createdBy: systemUserId,
					updatedBy: systemUserId
				},
				{
					skpdId,
					tahun: 2024,
					kodeUrut: '',
					kode: '',
					uraian: 'Empty BKU',
					kodeSubSkpd: '3.27.0.00.0.00.01.0000',
					kodeSubGiat: '3.27.01.2.01.0001',
					anggaran: [0],
					sisa: [0],
					realisasi: [0],
					lsGaji: [0],
					lsLain: [0],
					upGuTu: [0],
					realisasiTotal: [0],
					lsGajiTotal: [0],
					lsLainTotal: [0],
					upGuTuTotal: [0],
					pagu: 0,
					createdBy: systemUserId,
					updatedBy: systemUserId
				}
			])
			.onConflictDoNothing();

		const res = await app.request(`/keuangan/spj/laporan?tahun=2024&skpdId=${skpdId}`, {
			headers: userHeader
		});

		expect(res.status).toBe(200);
		const json = (await res.json()) as any;

		expect(json.items.spj).toBeDefined();
		expect(json.items.spj['bku.001']).toBeArray();
		expect(json.items.spj['bku.001'].length).toBe(2);
	});
});
