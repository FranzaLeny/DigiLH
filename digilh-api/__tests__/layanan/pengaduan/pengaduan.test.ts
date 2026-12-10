import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { pengaduan } from '@modules/layanan/pengaduan/pengaduan.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let testPengaduanId: string;
let testFinalizedPengaduanId = '';
let testDeleteFinalizedPengaduanId = '';

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_pengaduan',
		password: 'password123',
		email: 'testuser_forbidden_pengaduan@example.com',
		name: 'Test User Forbidden Pengaduan',
		role: 'user'
	});

	// Seed Finalized Pengaduan for PATCH lock enforcement
	const [finalPatch] = await db
		.insert(pengaduan)
		.values({
			namaPelapor: 'Test Pelapor Final',
			emailPelapor: 'final.patch@example.com',
			teleponPelapor: '08123456789',
			noWaPelapor: '08123456789',
			alamatPelapor: 'Jl. Final',
			desaPelapor: 'Desa Final',
			kecamatanPelapor: 'Kec Final',
			kabupatenPelapor: 'Kab Final',
			provinsiPelapor: 'Prov Final',
			mediaLingkungan: 'Air',
			lokasi: 'Final Lokasi',
			waktuKejadian: '10:00:00',
			tanggalKejadian: '2024-01-01',
			dampak: 'Final Dampak',
			latitude: '0',
			longitude: '0',
			status: STATUS.FINALIZED
		})
		.returning();
	testFinalizedPengaduanId = finalPatch.id;

	// Seed Finalized Pengaduan for DELETE lock enforcement
	const [finalDelete] = await db
		.insert(pengaduan)
		.values({
			namaPelapor: 'Test Pelapor Final Delete',
			emailPelapor: 'final.delete@example.com',
			teleponPelapor: '08123456789',
			noWaPelapor: '08123456789',
			alamatPelapor: 'Jl. Final',
			desaPelapor: 'Desa Final',
			kecamatanPelapor: 'Kec Final',
			kabupatenPelapor: 'Kab Final',
			provinsiPelapor: 'Prov Final',
			mediaLingkungan: 'Air',
			lokasi: 'Final Lokasi',
			waktuKejadian: '10:00:00',
			tanggalKejadian: '2024-01-01',
			dampak: 'Final Dampak',
			latitude: '0',
			longitude: '0',
			status: STATUS.FINALIZED
		})
		.returning();
	testDeleteFinalizedPengaduanId = finalDelete.id;
});

describe('POST /layanan/pengaduan', () => {
	it('should successfully create a new pengaduan (Public)', async () => {
		const res = await app.request('/layanan/pengaduan', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				namaPelapor: 'Budi Pelapor Public',
				emailPelapor: 'budi.public@example.com',
				teleponPelapor: '08123456789',
				noWaPelapor: '08123456789',
				alamatPelapor: 'Jl. Public No. 1',
				desaPelapor: 'Desa Test',
				kecamatanPelapor: 'Kecamatan Test',
				kabupatenPelapor: 'Kabupaten Test',
				provinsiPelapor: 'Provinsi Test',
				waktuKejadian: '10:00:00',
				tanggalKejadian: '2024-04-09',
				lokasi: 'Lokasi Test',
				latitude: '-6.1234',
				longitude: '106.1234',
				mediaLingkungan: 'Air',
				dampak: 'Pencemaran Air'
			})
		});
		expect(res.status).toBe(201);
	});

	it('should fail with invalid email', async () => {
		const res = await app.request('/layanan/pengaduan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				namaPelapor: 'Budi Test',
				emailPelapor: 'invalid-email',
				teleponPelapor: '0812345678',
				noWaPelapor: '0812345678',
				alamatPelapor: 'Jl. Test No. 1',
				desaPelapor: 'Desa Test',
				kecamatanPelapor: 'Kecamatan Test',
				kabupatenPelapor: 'Kabupaten Test',
				provinsiPelapor: 'Provinsi Test',
				waktuKejadian: '10:00:00',
				tanggalKejadian: '2024-04-09',
				lokasi: 'Lokasi Test',
				latitude: '-6.1234',
				longitude: '106.1234',
				mediaLingkungan: 'Air',
				dampak: 'Pencemaran Air'
			})
		});
		expect(res.status).toBe(400);
	});

	it('should successfully create a new pengaduan (Auth with Penerima)', async () => {
		const res = await app.request('/layanan/pengaduan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				namaPelapor: 'Budi Pelapor Auth',
				emailPelapor: 'budi.auth@example.com',
				teleponPelapor: '08123456789',
				noWaPelapor: '08123456789',
				alamatPelapor: 'Jl. Test Raya No. 123',
				desaPelapor: 'Desa Test',
				kecamatanPelapor: 'Kecamatan Test',
				kabupatenPelapor: 'Kabupaten Test',
				provinsiPelapor: 'Provinsi Test',
				waktuKejadian: '09:30:00',
				tanggalKejadian: '2024-04-08',
				lokasi: 'Sungai Test',
				latitude: '-6.9175',
				longitude: '107.6191',
				mediaLingkungan: 'Sungai',
				dampak: 'Ikan mati massal',
				namaPenerima: 'Admin Test',
				jabatanPenerima: 'Staff'
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		testPengaduanId = data.id;
	});

	it('should fail creating pengaduan when authenticated but missing penerima info', async () => {
		const res = await app.request('/layanan/pengaduan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				namaPelapor: 'Budi Pelapor Auth Fail',
				emailPelapor: 'budi.authfail@example.com',
				teleponPelapor: '08123456789',
				noWaPelapor: '08123456789',
				alamatPelapor: 'Jl. Test Raya No. 123',
				desaPelapor: 'Desa Test',
				kecamatanPelapor: 'Kecamatan Test',
				kabupatenPelapor: 'Kabupaten Test',
				provinsiPelapor: 'Provinsi Test',
				waktuKejadian: '09:30:00',
				tanggalKejadian: '2024-04-08',
				lokasi: 'Sungai Test',
				latitude: '-6.9175',
				longitude: '107.6191',
				mediaLingkungan: 'Sungai',
				dampak: 'Ikan mati massal'
			})
		});
		expect(res.status).toBe(400);
	});

	it('should successfully create pengaduan with long namaPenerima and jabatanPenerima', async () => {
		const longNama = 'Prof. Dr. Ir. Christianus Rimbaraya, S.T., M.Si., Ph.D., IPU., ASEAN Eng.';
		const longJabatan = 'Kepala Bidang Pengendalian Pencemaran dan Kerusakan Lingkungan Hidup Daerah';
		const res = await app.request('/layanan/pengaduan', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				namaPelapor: 'Budi Pelapor Auth Long',
				emailPelapor: 'budi.authlong@example.com',
				teleponPelapor: '08123456789',
				noWaPelapor: '08123456789',
				alamatPelapor: 'Jl. Test Raya No. 123',
				desaPelapor: 'Desa Test',
				kecamatanPelapor: 'Kecamatan Test',
				kabupatenPelapor: 'Kabupaten Test',
				provinsiPelapor: 'Provinsi Test',
				waktuKejadian: '09:30:00',
				tanggalKejadian: '2024-04-08',
				lokasi: 'Sungai Test',
				latitude: '-6.9175',
				longitude: '107.6191',
				mediaLingkungan: 'Sungai',
				dampak: 'Ikan mati massal',
				namaPenerima: longNama,
				jabatanPenerima: longJabatan
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data.namaPenerima).toBe(longNama);
		expect(data.jabatanPenerima).toBe(longJabatan);
	});
});

describe('GET /layanan/pengaduan', () => {
	it('should allow public list without authentication (returns PUBLISHED only)', async () => {
		const res = await app.request('/layanan/pengaduan', { method: 'GET' });
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
	});

	it('should successfully list pengaduan with pagination', async () => {
		const res = await app.request('/layanan/pengaduan?page=1&limit=10', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.meta).toHaveProperty('total');
		expect(data.items.length).toBeGreaterThanOrEqual(1);
	});

	it('should allow list for user role (censored)', async () => {
		const res = await app.request('/layanan/pengaduan', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items[0].namaPelapor).toContain('*');
	});

	it('should list with multiple array filters', async () => {
		const res = await app.request(
			`/layanan/pengaduan?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should list with single status filter', async () => {
		const res = await app.request(`/layanan/pengaduan?status=${STATUS.ACTIVE}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.status === STATUS.ACTIVE)).toBe(true);
	});

	it('should list with search parameter', async () => {
		const res = await app.request('/layanan/pengaduan?search=Test', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThanOrEqual(0);
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/layanan/pengaduan?sort=-createdAt', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /layanan/pengaduan/count', () => {
	it('should successfully count pengaduan (Public)', async () => {
		const res = await app.request('/layanan/pengaduan/count', { method: 'GET' });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should successfully count pengaduan (Auth)', async () => {
		const res = await app.request('/layanan/pengaduan/count', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
	});

	it('should count with multiple array filters', async () => {
		const res = await app.request(
			`/layanan/pengaduan/count?status=${STATUS.ACTIVE}&status=${STATUS.DRAFT}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should count with search parameter', async () => {
		const res = await app.request('/layanan/pengaduan/count?search=Test', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /layanan/pengaduan/:id', () => {
	it('should return pengaduan detail', async () => {
		const res = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(testPengaduanId);
	});

	it('should allow get detail for user role (censored)', async () => {
		const res = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.namaPelapor).toContain('*');
	});

	it('should return 404 for non-existent id', async () => {
		const fakeId = '01900000-0000-7000-8000-000000000000';
		const res = await app.request(`/layanan/pengaduan/${fakeId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});
});

describe('PATCH /layanan/pengaduan/:id', () => {
	it('should fail updating without auth', async () => {
		const res = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id on update', async () => {
		const res = await app.request('/layanan/pengaduan/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaPenerima: 'Admin DLH Updated' })
		});
		expect(res.status).toBe(404);
	});

	it('should successfully update pengaduan', async () => {
		// 1. Update Data
		const resData = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaPenerima: 'Admin DLH Updated', jabatanPenerima: 'Kepala Bidang' })
		});
		expect(resData.status).toBe(200);
		const dataUpdate = (await resData.json()) as any;
		expect(dataUpdate.namaPenerima).toBe('Admin DLH Updated');

		// 2. Update Status
		const resStatus = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(resStatus.status).toBe(200);
		const statusUpdate = (await resStatus.json()) as any;
		expect(statusUpdate.status).toBe(STATUS.ACTIVE);
	});

	it('should fail updating data field on finalized record', async () => {
		const res = await app.request(`/layanan/pengaduan/${testFinalizedPengaduanId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ namaPelapor: 'Updated Pelapor' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});

	it('should succeed updating status field on finalized record', async () => {
		const res = await app.request(`/layanan/pengaduan/${testFinalizedPengaduanId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.ACCEPTED })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.ACCEPTED);
	});
});

describe('DELETE /layanan/pengaduan/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/layanan/pengaduan/${testPengaduanId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should successfully delete pengaduan', async () => {
		const res = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should return 404 when deleting already deleted pengaduan', async () => {
		const res = await app.request(`/layanan/pengaduan/${testPengaduanId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting finalized record', async () => {
		const res = await app.request(`/layanan/pengaduan/${testDeleteFinalizedPengaduanId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});
});
