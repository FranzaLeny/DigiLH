import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('Program Unggulan Module', () => {
	let adminHeader: Record<string, string>;
	let createdProgramId: string;
	let createdProgramSlug: string;

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();

		const res = await app.request('/layanan/program', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				judul: 'Bank Sampah dan Sirkular 3R',
				kategori: 'Pengelolaan Sampah',
				highlight: '24 Titik Bank Sampah Aktif',
				ringkasan: 'Pemberdayaan komunitas dan bank sampah unit di kelurahan dan desa.',
				deskripsi: 'Inisiatif sirkular ekonomi pengelolaan sampah anorganik.',
				gambarSampul: '/images/program/bank-sampah.webp',
				targetWilayah: 'Kecamatan Nubatukan & Omesuri',
				urutan: 1
			})
		});

		if (res.status === 201) {
			const data = (await res.json()) as any;
			await app.request(`/layanan/program/${data.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		}
	});

	describe('GET /layanan/program', () => {
		it('should return 200 with list of featured programs without authentication', async () => {
			const res = await app.request('/layanan/program', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
			expect(Array.isArray(data.items)).toBe(true);
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0]).toHaveProperty('judul');
			expect(data.items[0]).toHaveProperty('slug');
			expect(data.items[0]).toHaveProperty('highlight');
		});

		it('should filter programs by search keyword', async () => {
			const res = await app.request('/layanan/program?search=Sampah', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].slug).toContain('bank-sampah');
		});

		it('should filter programs by kategori', async () => {
			const res = await app.request('/layanan/program?kategori=Pengelolaan%20Sampah', {
				method: 'GET'
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
		});
	});

	describe('GET /layanan/program/slug/:slug', () => {
		it('should return 200 when getting program by slug', async () => {
			const res = await app.request('/layanan/program/slug/bank-sampah-dan-sirkular-3r', {
				method: 'GET'
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.slug).toBe('bank-sampah-dan-sirkular-3r');
			expect(data.judul).toBe('Bank Sampah dan Sirkular 3R');
		});

		it('should return 404 when slug does not exist', async () => {
			const res = await app.request('/layanan/program/slug/slug-tidak-ditemukan-xyz', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(404);
		});
	});

	describe('POST /layanan/program', () => {
		it('should return 401 when creating program without auth', async () => {
			const res = await app.request('/layanan/program', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					judul: 'Gerakan Bersih Pantai Lembata',
					kategori: 'Aksi Bersih',
					highlight: '500 Relawan Terdaftar',
					ringkasan: 'Aksi gotong royong pembersihan sampah plastik di sepanjang garis pantai.',
					gambarSampul: '/images/program/bersih-pantai.webp'
				})
			});

			expect(res.status).toBe(401);
		});

		it('should return 201 when creating program as admin', async () => {
			const res = await app.request('/layanan/program', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					judul: 'Gerakan Bersih Pantai Lembata',
					kategori: 'Aksi Bersih',
					highlight: '500 Relawan Terdaftar',
					ringkasan: 'Aksi gotong royong pembersihan sampah plastik di sepanjang garis pantai.',
					deskripsi: 'Kolaborasi lintas komunitas pemuda, nelayan, dan instansi daerah.',
					gambarSampul: '/images/program/bersih-pantai.webp',
					targetWilayah: 'Kecamatan Ile Ape',
					urutan: 4
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.judul).toBe('Gerakan Bersih Pantai Lembata');
			expect(data.slug).toBe('gerakan-bersih-pantai-lembata');
			expect(data.highlight).toBe('500 Relawan Terdaftar');

			createdProgramId = data.id;
			createdProgramSlug = data.slug;
		});

		it('should append unique suffix when creating program with duplicate slug', async () => {
			const res = await app.request('/layanan/program', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					judul: 'Gerakan Bersih Pantai Lembata',
					kategori: 'Aksi Bersih',
					highlight: '500 Relawan Terdaftar',
					ringkasan: 'Aksi duplikasi slug.',
					gambarSampul: '/images/program/bersih-pantai.webp'
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data.slug).toContain('gerakan-bersih-pantai-lembata-');
			await app.request(`/layanan/program/${data.id}`, { method: 'DELETE', headers: adminHeader });
		});

		it('should return 200 when getting newly created program by slug', async () => {
			const res = await app.request(`/layanan/program/slug/${createdProgramSlug}`, { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.slug).toBe(createdProgramSlug);
			expect(data.judul).toBe('Gerakan Bersih Pantai Lembata');
		});
	});

	describe('GET /layanan/program/:id', () => {
		it('should return 200 with program detail by id', async () => {
			const res = await app.request(`/layanan/program/${createdProgramId}`, { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdProgramId);
			expect(data.judul).toBe('Gerakan Bersih Pantai Lembata');
		});

		it('should return 404 when id not found', async () => {
			const nonExistentUuid = '018f0000-0000-7000-8000-000000000000';
			const res = await app.request(`/layanan/program/${nonExistentUuid}`, { method: 'GET' });

			expect(res.status).toBe(404);
		});
	});

	describe('PATCH /layanan/program/:id', () => {
		it('should return 401 when updating program without auth', async () => {
			const res = await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ highlight: '750 Relawan Terdaftar' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 when updating program as admin', async () => {
			const res = await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ highlight: '750 Relawan Terdaftar', urutan: 5 })
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.highlight).toBe('750 Relawan Terdaftar');
			expect(data.urutan).toBe(5);
		});

		it('should append unique suffix when updating program with a judul that collides with an existing slug', async () => {
			const res = await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ judul: 'Bank Sampah dan Sirkular 3R' })
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.slug).toContain('bank-sampah-dan-sirkular-3r-');
		});

		it('should return 400 when updating program with mixed status and other fields', async () => {
			const res = await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ highlight: 'Highlight Baru', status: STATUS.ACTIVE })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status tidak boleh digabung');
		});

		it('should return 422 when attempting to modify content of ACTIVE program', async () => {
			// Activate
			await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});

			const res = await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ highlight: 'Highlight Gagal' })
			});

			expect(res.status).toBe(422);
		});
	});

	describe('DELETE /layanan/program/:id', () => {
		it('should return 401 when deleting program without auth', async () => {
			const res = await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(401);
		});

		it('should return 422 when attempting to delete ACTIVE program', async () => {
			const res = await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(422);

			// Revert to DRAFT
			await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.DRAFT })
			});
		});

		it('should return 200 with deleted: true when deleting program as admin', async () => {
			const res = await app.request(`/layanan/program/${createdProgramId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			// Verify 404 on subsequent GET
			const getRes = await app.request(`/layanan/program/${createdProgramId}`, { method: 'GET' });
			expect(getRes.status).toBe(404);
		});
	});
});
