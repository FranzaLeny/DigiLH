import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('Lab Titik Pantau Module', () => {
	let adminHeader: Record<string, string>;
	let createdId: string;
	const nonExistentId = '01900000-0000-7000-8000-000000000000';

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();
	});

	describe('POST /layanan/lab/titik-pantau', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request('/layanan/lab/titik-pantau', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nama: 'Sungai Wae Dingin', alamat: 'Kecamatan Nubatukan' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 400 when body is invalid', async () => {
			const res = await app.request('/layanan/lab/titik-pantau', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ nama: '', alamat: '' })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('message');
		});

		it('should return 201 when creating new titik pantau as admin', async () => {
			const res = await app.request('/layanan/lab/titik-pantau', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					nama: 'Sungai Wae Dingin Titik 1',
					alamat: 'Jembatan Wae Dingin, Lewoleba',
					latitude: '-8.37123400',
					longitude: '123.54123400'
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.nama).toBe('Sungai Wae Dingin Titik 1');
			expect(data.alamat).toBe('Jembatan Wae Dingin, Lewoleba');
			expect(data.status).toBe(STATUS.ACTIVE);

			createdId = data.id;
		});
	});

	describe('GET /layanan/lab/titik-pantau', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request('/layanan/lab/titik-pantau', { method: 'GET' });

			expect(res.status).toBe(401);
		});

		it('should return 200 with paginated items for authenticated user', async () => {
			const res = await app.request('/layanan/lab/titik-pantau', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(data).toHaveProperty('meta');
			expect(Array.isArray(data.items)).toBe(true);
			expect(data.meta).toHaveProperty('total');
			expect(data.meta).toHaveProperty('totalPages');
			expect(data.meta).toHaveProperty('currentPage');
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should filter list by search keyword', async () => {
			const res = await app.request('/layanan/lab/titik-pantau?search=Wae%20Dingin', {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].nama).toContain('Wae Dingin');
		});

		it('should filter list by status', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau?status=${STATUS.ACTIVE}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].status).toBe(STATUS.ACTIVE);
		});
	});

	describe('GET /layanan/lab/titik-pantau/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, { method: 'GET' });

			expect(res.status).toBe(401);
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${nonExistentId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(404);
		});

		it('should return 200 with detail of titik pantau', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'GET',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdId);
			expect(data.nama).toBe('Sungai Wae Dingin Titik 1');
		});
	});

	describe('PATCH /layanan/lab/titik-pantau/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nama: 'Updated Name' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 400 when body is empty', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({})
			});

			expect(res.status).toBe(400);
		});

		it('should return 400 when status update is mixed with other fields', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Nama Campur', status: STATUS.INACTIVE })
			});

			expect(res.status).toBe(400);
			const data = (await res.json()) as any;
			expect(data.message).toContain('Pembaruan status tidak boleh digabung');
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${nonExistentId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Titik Tidak Ada' })
			});

			expect(res.status).toBe(404);
		});

		it('should return 200 when updating details successfully', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					nama: 'Sungai Wae Dingin Titik 1 (Updated)',
					alamat: 'Jembatan Wae Dingin Hulu, Lewoleba'
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdId);
			expect(data.nama).toBe('Sungai Wae Dingin Titik 1 (Updated)');
			expect(data.alamat).toBe('Jembatan Wae Dingin Hulu, Lewoleba');
		});

		it('should return 400 when latitude or longitude format/range is invalid', async () => {
			const invalidLat = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ latitude: '95' })
			});
			expect(invalidLat.status).toBe(400);

			const emptyLon = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ longitude: '' })
			});
			expect(emptyLon.status).toBe(400);
		});

		it('should return 200 when updating status only', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.status).toBe(STATUS.ACTIVE);
		});

		it('should return 422 when attempting to modify content of a locked record', async () => {
			// Lock the record
			await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.LOCKED })
			});

			// Attempt content update
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Gagal Update Locked' })
			});

			expect(res.status).toBe(422);

			// Revert to ACTIVE
			await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
		});
	});

	describe('DELETE /layanan/lab/titik-pantau/:id', () => {
		it('should return 401 without authentication', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, { method: 'DELETE' });

			expect(res.status).toBe(401);
		});

		it('should return 404 for non-existent id', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${nonExistentId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(404);
		});

		it('should return 200 when deleting titik pantau', async () => {
			const res = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toEqual({ deleted: true });

			// Verify it is deleted
			const getRes = await app.request(`/layanan/lab/titik-pantau/${createdId}`, {
				method: 'GET',
				headers: adminHeader
			});
			expect(getRes.status).toBe(404);
		});

		it('should return 422 when attempting to delete a locked record', async () => {
			// Create a record, lock it, then try deleting
			const createRes = await app.request('/layanan/lab/titik-pantau', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Titik Terkunci', alamat: 'Lokasi Terkunci' })
			});
			const item = (await createRes.json()) as any;

			// Update to LOCKED status
			await app.request(`/layanan/lab/titik-pantau/${item.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.LOCKED })
			});

			// Attempt delete
			const delRes = await app.request(`/layanan/lab/titik-pantau/${item.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(delRes.status).toBe(422);
			const err = (await delRes.json()) as any;
			expect(err.errorCode).toBe('TITIK_PANTAU_LOCKED');

			// Cleanup: unlock and delete
			await app.request(`/layanan/lab/titik-pantau/${item.id}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
			await app.request(`/layanan/lab/titik-pantau/${item.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});
	});
});
