import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('Layanan Publik Module', () => {
	let adminHeader: Record<string, string>;
	let createdLayananId: string;

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();
	});

	describe('GET /layanan/publik', () => {
		it('should return 200 with list items without authentication', async () => {
			const res = await app.request('/layanan/publik', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(Array.isArray(data.items)).toBe(true);
		});

		it('should return 200 with search parameter', async () => {
			const res = await app.request('/layanan/publik?search=Laboratorium', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(Array.isArray(data.items)).toBe(true);
		});
	});

	describe('POST /layanan/publik', () => {
		it('should return 401 when creating without auth', async () => {
			const res = await app.request('/layanan/publik', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					nama: 'Izin Lingkungan Hidup',
					deskripsi: 'Permohonan persetujuan lingkungan untuk kegiatan usaha.'
				})
			});

			expect(res.status).toBe(401);
		});

		it('should return 201 when creating with valid payload as admin', async () => {
			const res = await app.request('/layanan/publik', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					nama: 'Persetujuan Lingkungan (AMDAL & UKL-UPL)',
					deskripsi:
						'Layanan penerbitan persetujuan teknis dan dokumen kelayakan lingkungan bagi rencana usaha dan kegiatan.',
					url: 'https://amdalnet.menlhk.go.id',
					sasaran: 'Pelaku Usaha, Instansi Pemerintah',
					waktuProses: '14 – 60 Hari Kerja',
					persyaratan: ['Surat Permohonan', 'Dokumen AMDAL'],
					prosedur: ['Pendaftaran', 'Verifikasi berkas'],
					actionLabel: 'Ajukan Dokumen AMDALnet',
					kontak: '081234567890',
					urutan: 1
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.nama).toBe('Persetujuan Lingkungan (AMDAL & UKL-UPL)');
			expect(data.sasaran).toBe('Pelaku Usaha, Instansi Pemerintah');
			expect(data.waktuProses).toBe('14 – 60 Hari Kerja');
			expect(data.persyaratan).toEqual(['Surat Permohonan', 'Dokumen AMDAL']);
			expect(data.prosedur).toEqual(['Pendaftaran', 'Verifikasi berkas']);
			expect(data.actionLabel).toBe('Ajukan Dokumen AMDALnet');
			expect(data.urutan).toBe(1);

			createdLayananId = data.id;
		});

		it('should return 400 when creating with invalid payload', async () => {
			const res = await app.request('/layanan/publik', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ urutan: 1 })
			});

			expect(res.status).toBe(400);
		});
	});

	describe('GET /layanan/publik/:id', () => {
		it('should return 200 with detail of layanan', async () => {
			const res = await app.request(`/layanan/publik/${createdLayananId}`, { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdLayananId);
			expect(data.nama).toBe('Persetujuan Lingkungan (AMDAL & UKL-UPL)');
			expect(data.actionLabel).toBe('Ajukan Dokumen AMDALnet');
		});

		it('should return 404 when layanan not found', async () => {
			const nonExistentUuid = '018f0000-0000-7000-8000-000000000000';
			const res = await app.request(`/layanan/publik/${nonExistentUuid}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(404);
		});
	});

	describe('PATCH /layanan/publik/:id', () => {
		it('should return 401 when updating without auth', async () => {
			const res = await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nama: 'Persetujuan Lingkungan (AMDAL & UKL-UPL) (Updated)' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 and update layanan as admin', async () => {
			const res = await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					nama: 'Persetujuan Lingkungan (AMDAL & UKL-UPL) Revisi',
					sasaran: 'Pelaku Usaha, Instansi, Yayasan',
					waktuProses: '5 – 14 Hari Kerja',
					persyaratan: ['Surat permohonan resmi', 'NIB dan KTP'],
					prosedur: ['Pengajuan berkas ke loket', 'Verifikasi administrasi'],
					actionLabel: 'Lihat Syarat & Alur Pengajuan',
					urutan: 2
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.nama).toBe('Persetujuan Lingkungan (AMDAL & UKL-UPL) Revisi');
			expect(data.sasaran).toBe('Pelaku Usaha, Instansi, Yayasan');
			expect(data.waktuProses).toBe('5 – 14 Hari Kerja');
			expect(data.persyaratan).toEqual(['Surat permohonan resmi', 'NIB dan KTP']);
			expect(data.prosedur).toEqual(['Pengajuan berkas ke loket', 'Verifikasi administrasi']);
			expect(data.actionLabel).toBe('Lihat Syarat & Alur Pengajuan');
			expect(data.urutan).toBe(2);
		});

		it('should return 400 when updating status mixed with other fields', async () => {
			const res = await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ urutan: 5, status: STATUS.ACTIVE })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status tidak boleh digabung');
		});

		it('should return 422 when attempting to modify content of ACTIVE layanan', async () => {
			// Activate
			await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});

			const res = await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ urutan: 6 })
			});

			expect(res.status).toBe(422);
		});
	});

	describe('DELETE /layanan/publik/:id', () => {
		it('should return 401 when deleting without auth', async () => {
			const res = await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(401);
		});

		it('should return 422 when attempting to delete ACTIVE layanan', async () => {
			const res = await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(422);

			// Revert to DRAFT
			await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.DRAFT })
			});
		});

		it('should return 200 with deleted: true when authenticated as admin', async () => {
			const res = await app.request(`/layanan/publik/${createdLayananId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			// Verify subsequent GET returns 404
			const getRes = await app.request(`/layanan/publik/${createdLayananId}`, { method: 'GET' });
			expect(getRes.status).toBe(404);
		});
	});
});
