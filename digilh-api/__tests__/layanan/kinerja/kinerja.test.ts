import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('Indikator Kinerja Module', () => {
	let adminHeader: Record<string, string>;
	let createdKinerjaId: string;

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();

		const res1 = await app.request('/layanan/kinerja', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				kode: 'iklh',
				judul: 'Indeks Kualitas Lingkungan Hidup (IKLH)',
				deskripsi: 'Indeks komposit pemantauan kualitas lingkungan hidup.',
				nilai: '72.45',
				nilaiNumerik: '72.45',
				satuan: 'Poin',
				statusLabel: 'Baik',
				statusColor: 'emerald',
				targetNilai: 'Target 2025: 70.00',
				periode: 'Tahun 2025',
				sumberData: 'Bidang Tata Lingkungan DLH',
				urutan: 1
			})
		});
		const d1 = (await res1.json()) as any;
		if (d1?.id) {
			await app.request(`/layanan/kinerja/${d1.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		}

		const res2 = await app.request('/layanan/kinerja', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				kode: 'iku',
				judul: 'Indeks Kualitas Udara (IKU)',
				deskripsi: 'Tingkat kebersihan dan mutu udara ambien.',
				nilai: '88.50',
				nilaiNumerik: '88.50',
				satuan: 'Poin',
				statusLabel: 'Sangat Baik',
				statusColor: 'blue',
				targetNilai: 'Target 2025: 86.00',
				periode: 'Tahun 2025',
				sumberData: 'Laboratorium Lingkungan DLH',
				urutan: 2
			})
		});
		const d2 = (await res2.json()) as any;
		if (d2?.id) {
			await app.request(`/layanan/kinerja/${d2.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		}
	});

	describe('GET /layanan/kinerja', () => {
		it('should return 200 with list of indicators without authentication', async () => {
			const res = await app.request('/layanan/kinerja', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
			expect(Array.isArray(data.items)).toBe(true);
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0]).toHaveProperty('kode');
			expect(data.items[0]).toHaveProperty('nilai');
			expect(data.items[0]).toHaveProperty('statusLabel');
		});

		it('should filter indicators by search keyword', async () => {
			const res = await app.request('/layanan/kinerja?search=Udara', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].kode).toBe('iku');
		});
	});

	describe('POST /layanan/kinerja', () => {
		it('should return 401 when creating indicator without auth', async () => {
			const res = await app.request('/layanan/kinerja', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					kode: 'tutupan-mangrove',
					judul: 'Luas Tutupan Hutan Mangrove',
					deskripsi: 'Monitoring vegetasi mangrove pesisir Lembata.',
					nilai: '1,420 Ha',
					satuan: 'Ha',
					statusLabel: 'Meningkat',
					periode: 'Tahun 2025'
				})
			});

			expect(res.status).toBe(401);
		});

		it('should return 201 when creating indicator as admin', async () => {
			const res = await app.request('/layanan/kinerja', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					kode: 'tutupan-mangrove',
					judul: 'Luas Tutupan Hutan Mangrove',
					deskripsi: 'Monitoring area konservasi dan restorasi vegetasi mangrove pesisir Lembata.',
					nilai: '1,420 Ha',
					nilaiNumerik: '1420.00',
					satuan: 'Ha',
					statusLabel: 'Meningkat',
					statusColor: 'emerald',
					targetNilai: 'Target 2026: 1,500 Ha',
					periode: 'Tahun 2025',
					sumberData: 'Bidang Tata Lingkungan DLH',
					urutan: 5
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.kode).toBe('tutupan-mangrove');
			expect(data.nilai).toBe('1,420 Ha');
			expect(data.statusColor).toBe('emerald');

			createdKinerjaId = data.id;
		});

		it('should return 400 when creating with duplicate kode', async () => {
			const res = await app.request('/layanan/kinerja', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					kode: 'tutupan-mangrove',
					judul: 'Duplikasi Tutupan Mangrove',
					deskripsi: 'Deskripsi uji coba.',
					nilai: '1,420 Ha',
					satuan: 'Ha',
					statusLabel: 'Meningkat',
					periode: 'Tahun 2025'
				})
			});

			expect(res.status).toBe(400);
		});
	});

	describe('GET /layanan/kinerja/:id', () => {
		it('should return 200 with indicator detail', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdKinerjaId);
			expect(data.kode).toBe('tutupan-mangrove');
		});

		it('should return 404 when indicator not found', async () => {
			const nonExistentUuid = '018f0000-0000-7000-8000-000000000000';
			const res = await app.request(`/layanan/kinerja/${nonExistentUuid}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(404);
		});
	});

	describe('PATCH /layanan/kinerja/:id', () => {
		it('should return 401 when updating indicator without auth', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nilai: '1,450 Ha' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 when updating indicator as admin', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					nilai: '1,450 Ha',
					nilaiNumerik: '1450.00',
					targetNilai: 'Target 2026: 1,600 Ha',
					urutan: 6
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.nilai).toBe('1,450 Ha');
			expect(data.targetNilai).toBe('Target 2026: 1,600 Ha');
			expect(data.urutan).toBe(6);
		});

		it('should return 400 when updating indicator with duplicate kode', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ kode: 'iklh' })
			});

			expect(res.status).toBe(400);
		});

		it('should return 200 when updating indicator keeping its own kode', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ kode: 'tutupan-mangrove' })
			});

			expect(res.status).toBe(200);
		});

		it('should return 400 when updating indicator with mixed status and other fields', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ urutan: 7, status: STATUS.ACTIVE })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status tidak boleh digabung');
		});

		it('should return 422 when attempting to modify content of ACTIVE indicator', async () => {
			// Activate
			await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});

			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ urutan: 8 })
			});

			expect(res.status).toBe(422);
		});
	});

	describe('DELETE /layanan/kinerja/:id', () => {
		it('should return 401 when deleting indicator without auth', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(401);
		});

		it('should return 422 when attempting to delete ACTIVE indicator', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(422);

			// Revert to DRAFT
			await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.DRAFT })
			});
		});

		it('should return 200 with deleted: true when deleting indicator as admin', async () => {
			const res = await app.request(`/layanan/kinerja/${createdKinerjaId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			// Verify 404
			const getRes = await app.request(`/layanan/kinerja/${createdKinerjaId}`, { method: 'GET' });
			expect(getRes.status).toBe(404);
		});
	});
});
