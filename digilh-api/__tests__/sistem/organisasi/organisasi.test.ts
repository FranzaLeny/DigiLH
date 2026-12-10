import { beforeAll, describe, expect, it } from 'bun:test';

import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('Organisasi & Sub-Organisasi Module', () => {
	let adminHeader: Record<string, string>;
	let createdSubOrganisasiId: string;

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();
	});

	describe('GET /sistem/organisasi', () => {
		it('should return 200 with active organisasi profile without auth', async () => {
			const res = await app.request('/sistem/organisasi', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data).toHaveProperty('nama');
			expect(data).toHaveProperty('visi');
			expect(data).toHaveProperty('misi');
			expect(Array.isArray(data.misi)).toBe(true);
			expect(data).toHaveProperty('alamatJalan');
			expect(data).toHaveProperty('subOrganisasi');
			expect(Array.isArray(data.subOrganisasi)).toBe(true);
		});
	});

	describe('PATCH /sistem/organisasi', () => {
		it('should return 401 when updating without auth', async () => {
			const res = await app.request('/sistem/organisasi', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nama: 'Dinas Lingkungan Hidup Kabupaten Lembata Update' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 and update profile when authenticated as admin', async () => {
			const res = await app.request('/sistem/organisasi', {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					nama: 'Dinas Lingkungan Hidup Kab. Lembata (Updated)',
					singkatan: 'DLH Lembata',
					deskripsi: 'Deskripsi profil organisasi terbaharui.',
					whatsapp: '6281234567890',
					pengumuman: 'Pengumuman resmi operasional portal DLH.',
					notelp: '(0383) 2343339'
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.nama).toBe('Dinas Lingkungan Hidup Kab. Lembata (Updated)');
			expect(data.singkatan).toBe('DLH Lembata');
			expect(data.deskripsi).toBe('Deskripsi profil organisasi terbaharui.');
			expect(data.whatsapp).toBe('6281234567890');
			expect(data.pengumuman).toBe('Pengumuman resmi operasional portal DLH.');
			expect(data.notelp).toBe('(0383) 2343339');

			// Check subsequent GET reflects changes
			const getRes = await app.request('/sistem/organisasi', { method: 'GET' });
			const getData = (await getRes.json()) as any;
			expect(getData.nama).toBe('Dinas Lingkungan Hidup Kab. Lembata (Updated)');
			expect(getData.singkatan).toBe('DLH Lembata');
			expect(getData.deskripsi).toBe('Deskripsi profil organisasi terbaharui.');
			expect(getData.whatsapp).toBe('6281234567890');
		});
	});

	describe('POST /sistem/organisasi/sub-organisasi', () => {
		it('should return 401 when creating sub-organisasi without auth', async () => {
			const res = await app.request('/sistem/organisasi/sub-organisasi', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nama: 'Bidang Tata Lingkungan dan Penegakan Hukum' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 201 when creating sub-organisasi as admin', async () => {
			const res = await app.request('/sistem/organisasi/sub-organisasi', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					nama: 'Bidang Pengendalian Pencemaran dan Kerusakan LH',
					tugas: 'Melakukan pemantauan mutu air, udara, dan pesisir.',
					fungsi: ['Pengambilan sampel berkala.', 'Pemeriksaan laboratorium.'],
					namaKepala: 'Drs. Yohanes Kopong',
					imageUrl: '/images/pejabat/bidang-ppklh.webp',
					urutan: 1
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.nama).toBe('Bidang Pengendalian Pencemaran dan Kerusakan LH');
			expect(data.namaKepala).toBe('Drs. Yohanes Kopong');
			expect(data.urutan).toBe(1);
			expect(Array.isArray(data.fungsi)).toBe(true);

			createdSubOrganisasiId = data.id;
		});
	});

	describe('GET /sistem/organisasi/sub-organisasi', () => {
		it('should return 200 with items array including the newly created sub-organisasi', async () => {
			const res = await app.request('/sistem/organisasi/sub-organisasi', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(Array.isArray(data.items)).toBe(true);
			const found = data.items.find((item: { id: string }) => item.id === createdSubOrganisasiId);
			expect(found).toBeDefined();
		});
	});

	describe('GET /sistem/organisasi/sub-organisasi/:id', () => {
		it('should return 200 with sub-organisasi detail', async () => {
			const res = await app.request(`/sistem/organisasi/sub-organisasi/${createdSubOrganisasiId}`, {
				method: 'GET'
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdSubOrganisasiId);
			expect(data.nama).toBe('Bidang Pengendalian Pencemaran dan Kerusakan LH');
		});

		it('should return 404 when sub-organisasi id not found', async () => {
			const nonExistentUuid = '018f0000-0000-7000-8000-000000000000';
			const res = await app.request(`/sistem/organisasi/sub-organisasi/${nonExistentUuid}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(404);
		});
	});

	describe('PATCH /sistem/organisasi/sub-organisasi/:id', () => {
		it('should return 401 when updating without auth', async () => {
			const res = await app.request(`/sistem/organisasi/sub-organisasi/${createdSubOrganisasiId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ namaKepala: 'Drs. Yohanes Kopong, M.Si.' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 and update sub-organisasi when authenticated as admin', async () => {
			const res = await app.request(`/sistem/organisasi/sub-organisasi/${createdSubOrganisasiId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ namaKepala: 'Drs. Yohanes Kopong, M.Si.', urutan: 2 })
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.namaKepala).toBe('Drs. Yohanes Kopong, M.Si.');
			expect(data.urutan).toBe(2);
		});
	});

	describe('DELETE /sistem/organisasi/sub-organisasi/:id', () => {
		it('should return 401 when deleting without auth', async () => {
			const res = await app.request(`/sistem/organisasi/sub-organisasi/${createdSubOrganisasiId}`, {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' }
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 with deleted: true when authenticated as admin', async () => {
			const res = await app.request(`/sistem/organisasi/sub-organisasi/${createdSubOrganisasiId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			// Verify subsequent GET returns 404
			const getRes = await app.request(`/sistem/organisasi/sub-organisasi/${createdSubOrganisasiId}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			expect(getRes.status).toBe(404);
		});

		it('should return 404 when deleting non-existent sub-organisasi', async () => {
			const res = await app.request(
				'/sistem/organisasi/sub-organisasi/01900000-0000-7000-8000-000000000000',
				{ method: 'DELETE', headers: adminHeader }
			);

			expect(res.status).toBe(404);
			const data = (await res.json()) as any;
			expect(data.errorCode).toBe('DATA_NOT_FOUND');
		});
	});
});
