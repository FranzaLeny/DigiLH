import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('FAQ Module', () => {
	let adminHeader: Record<string, string>;
	let createdFaqId: string;

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();
	});

	describe('GET /layanan/faq', () => {
		it('should return 200 with list of FAQs without authentication', async () => {
			const res = await app.request('/layanan/faq', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
			expect(Array.isArray(data.items)).toBe(true);
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0]).toHaveProperty('pertanyaan');
			expect(data.items[0]).toHaveProperty('jawaban');
			expect(data.items[0]).toHaveProperty('kategori');
		});

		it('should filter FAQs by search keyword', async () => {
			const res = await app.request('/layanan/faq?search=Sampah', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].pertanyaan).toContain('sampah');
		});

		it('should filter FAQs by kategori', async () => {
			const res = await app.request('/layanan/faq?kategori=Pengelolaan%20Sampah', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].kategori).toBe('Pengelolaan Sampah');
		});
	});

	describe('POST /layanan/faq', () => {
		it('should return 401 when creating FAQ without auth', async () => {
			const res = await app.request('/layanan/faq', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					kategori: 'Edukasi Lingkungan',
					pertanyaan: 'Apakah sekolah bisa mengajukan bibit pohon penghijauan ke DLH?',
					jawaban: 'Bisa, dengan mengirimkan surat permohonan resmi dari pihak sekolah.'
				})
			});

			expect(res.status).toBe(401);
		});

		it('should return 201 when creating FAQ as admin', async () => {
			const res = await app.request('/layanan/faq', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					kategori: 'Edukasi Lingkungan',
					pertanyaan: 'Apakah sekolah bisa mengajukan bibit pohon penghijauan ke DLH Lembata?',
					jawaban:
						'Bisa, pihak sekolah dapat mengirimkan surat permohonan resmi yang ditujukan kepada Kepala Dinas Lingkungan Hidup Kabupaten Lembata.',
					urutan: 5
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.pertanyaan).toBe(
				'Apakah sekolah bisa mengajukan bibit pohon penghijauan ke DLH Lembata?'
			);
			expect(data.kategori).toBe('Edukasi Lingkungan');

			createdFaqId = data.id;
		});
	});

	describe('GET /layanan/faq/:id', () => {
		it('should return 200 with FAQ detail by id', async () => {
			const res = await app.request(`/layanan/faq/${createdFaqId}`, { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdFaqId);
			expect(data.kategori).toBe('Edukasi Lingkungan');
		});

		it('should return 404 when id not found', async () => {
			const nonExistentUuid = '018f0000-0000-7000-8000-000000000000';
			const res = await app.request(`/layanan/faq/${nonExistentUuid}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(404);
		});
	});

	describe('PATCH /layanan/faq/:id', () => {
		it('should return 401 when updating FAQ without auth', async () => {
			const res = await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ urutan: 6 })
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 when updating FAQ as admin', async () => {
			const res = await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					urutan: 6,
					jawaban:
						'Bisa, pihak sekolah dapat mengajukan permohonan resmi dan koordinasi dengan Bidang Tata Lingkungan.'
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.urutan).toBe(6);
			expect(data.jawaban).toContain('Bidang Tata Lingkungan');
		});

		it('should return 400 when updating status mixed with other fields', async () => {
			const res = await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ urutan: 7, status: STATUS.ACTIVE })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status tidak boleh digabung');
		});

		it('should return 422 when attempting to modify content of ACTIVE FAQ', async () => {
			// Activate
			await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});

			const res = await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ urutan: 8 })
			});

			expect(res.status).toBe(422);
		});
	});

	describe('DELETE /layanan/faq/:id', () => {
		it('should return 401 when deleting FAQ without auth', async () => {
			const res = await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(401);
		});

		it('should return 422 when attempting to delete ACTIVE FAQ', async () => {
			const res = await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(422);

			// Revert to DRAFT
			await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.DRAFT })
			});
		});

		it('should return 200 with deleted: true when deleting FAQ as admin', async () => {
			const res = await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			// Verify 404 on subsequent GET
			const getRes = await app.request(`/layanan/faq/${createdFaqId}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			expect(getRes.status).toBe(404);
		});
	});
});
