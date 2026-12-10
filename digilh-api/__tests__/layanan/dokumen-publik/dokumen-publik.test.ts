import { beforeAll, describe, expect, it } from 'bun:test';

import { STATUS } from '@core/constants/status';
import app from '@/routes';

import { getAuthAdminHeader } from '../../helpers/auth-helper';

describe('Dokumen Publik Module', () => {
	let adminHeader: Record<string, string>;
	let createdKategoriId: string;
	let secondKategoriId: string;
	let createdDokumenId: string;
	let secondDokumenId: string;

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();
	});

	describe('GET /layanan/dokumen/kategori', () => {
		it('should return 200 with list of kategori without authentication', async () => {
			const res = await app.request('/layanan/dokumen/kategori', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(Array.isArray(data.items)).toBe(true);
		});
	});

	describe('POST /layanan/dokumen/kategori', () => {
		it('should return 401 when creating category without auth', async () => {
			const res = await app.request('/layanan/dokumen/kategori', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ nama: 'Formulir Uji Publik' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 201 when creating category as admin', async () => {
			const res = await app.request('/layanan/dokumen/kategori', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Regulasi Daerah Khusus', urutan: 1, status: STATUS.ACTIVE })
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.nama).toBe('Regulasi Daerah Khusus');
			createdKategoriId = data.id;
		});

		it('should return 201 when creating second category as admin', async () => {
			const res = await app.request('/layanan/dokumen/kategori', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Kategori Cadangan', urutan: 2, status: STATUS.ACTIVE })
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			secondKategoriId = data.id;
		});

		it('should auto-append suffix when creating category with duplicate name', async () => {
			const res = await app.request('/layanan/dokumen/kategori', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Regulasi Daerah Khusus' })
			});
			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data.slug).toContain('regulasi-daerah-khusus-');
			await app.request(`/layanan/dokumen/kategori/${data.id}`, {
				method: 'DELETE',
				headers: adminHeader
			});
		});

		it('should filter kategori by search keyword', async () => {
			const res = await app.request('/layanan/dokumen/kategori?search=Regulasi', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
			expect(data.items[0].nama).toContain('Regulasi');
		});
	});

	describe('GET /layanan/dokumen/kategori/:id', () => {
		it('should return 200 with kategori detail by id', async () => {
			const res = await app.request(`/layanan/dokumen/kategori/${createdKategoriId}`, {
				method: 'GET'
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdKategoriId);
		});

		it('should return 404 when kategori id does not exist', async () => {
			const nonExistentUuid = '018f0000-0000-7000-8000-000000000000';
			const res = await app.request(`/layanan/dokumen/kategori/${nonExistentUuid}`, { method: 'GET' });
			expect(res.status).toBe(404);
		});
	});

	describe('PATCH /layanan/dokumen/kategori/:id', () => {
		it('should return 401 when updating category without auth', async () => {
			const res = await app.request(`/layanan/dokumen/kategori/${createdKategoriId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ deskripsi: 'Deskripsi diperbarui' })
			});
			expect(res.status).toBe(401);
		});

		it('should return 200 when updating category as admin', async () => {
			const res = await app.request(`/layanan/dokumen/kategori/${createdKategoriId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ deskripsi: 'Deskripsi berhasil diperbarui' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.deskripsi).toBe('Deskripsi berhasil diperbarui');
		});

		it('should return 200 when updating category name and auto generating slug', async () => {
			const res = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Kategori Cadangan Revisi' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.slug).toBe('kategori-cadangan-revisi');
		});

		it('should return 400 when updating category combining status with other fields', async () => {
			const res = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE, nama: 'Nama Baru' })
			});
			expect(res.status).toBe(400);
		});

		it('should return 422 when attempting to edit content of a LOCKED category', async () => {
			// Lock the category
			const lockRes = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.LOCKED })
			});
			expect(lockRes.status).toBe(200);

			// Attempt content edit
			const res = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ nama: 'Percobaan Edit Terkunci' })
			});
			expect(res.status).toBe(422);

			// Revert back to ACTIVE for subsequent tests
			const unlockRes = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
			expect(unlockRes.status).toBe(200);
		});
	});

	describe('POST /layanan/dokumen', () => {
		it('should return 401 when creating document without auth', async () => {
			const res = await app.request('/layanan/dokumen', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					kategoriId: createdKategoriId,
					judul: 'Perda No 1 2025',
					tahun: '2025',
					fileUrl: 'https://example.com/doc.pdf',
					fileUkuran: '1.2 MB'
				})
			});

			expect(res.status).toBe(401);
		});

		it('should return 404 when creating document with non-existent kategoriId', async () => {
			const nonExistentUuid = '018f0000-0000-7000-8000-000000000000';
			const res = await app.request('/layanan/dokumen', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					kategoriId: nonExistentUuid,
					judul: 'Dokumen Tak Bernaung',
					tahun: '2025',
					fileUrl: 'https://example.com/doc.pdf',
					fileUkuran: '1.0 MB'
				})
			});
			expect(res.status).toBe(404);
		});

		it('should return 201 with status DRAFT when creating document as admin', async () => {
			const res = await app.request('/layanan/dokumen', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					kategoriId: createdKategoriId,
					judul: 'Laporan Kinerja Instansi Pemerintah (LAKIP) 2025',
					nomorDokumen: 'LAKIP-DLH-2025',
					tahun: '2025',
					deskripsi: 'Laporan akuntabilitas kinerja DLH Lembata Tahun Anggaran 2025.',
					fileUrl: 'https://storage.lembata.go.id/dokumen-publik/lakip-2025.pdf',
					fileTipe: 'pdf',
					fileUkuran: '3.2 MB',
					fileSizeBytes: 3355443,
					apakahUnggulan: true
				})
			});

			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('id');
			expect(data.judul).toBe('Laporan Kinerja Instansi Pemerintah (LAKIP) 2025');
			expect(data.apakahUnggulan).toBe(true);
			expect(data.status).toBe(STATUS.DRAFT);

			createdDokumenId = data.id;
		});

		it('should create second document for testing duplicate slug and multi-doc filters', async () => {
			const res = await app.request('/layanan/dokumen', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					kategoriId: createdKategoriId,
					judul: 'Dokumen Pembanding 2025',
					nomorDokumen: 'COMP-2025',
					tahun: '2025',
					deskripsi: 'Dokumen pembanding pengujian.',
					fileUrl: 'https://storage.lembata.go.id/dokumen-publik/pembanding-2025.pdf',
					fileUkuran: '1.5 MB'
				})
			});
			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			secondDokumenId = data.id;
		});

		it('should append unique suffix when creating document with duplicate slug', async () => {
			const res = await app.request('/layanan/dokumen', {
				method: 'POST',
				headers: adminHeader,
				body: JSON.stringify({
					kategoriId: createdKategoriId,
					judul: 'Laporan Kinerja Instansi Pemerintah (LAKIP) 2025',
					nomorDokumen: 'LAKIP-DLH-2025-DUP',
					tahun: '2025',
					fileUrl: 'https://storage.lembata.go.id/dokumen-publik/lakip-2025-dup.pdf',
					fileUkuran: '2.5 MB'
				})
			});
			expect(res.status).toBe(201);
			const data = (await res.json()) as any;
			expect(data.slug).toContain('laporan-kinerja-instansi-pemerintah-lakip-2025-');
			await app.request(`/layanan/dokumen/${data.id}`, { method: 'DELETE', headers: adminHeader });
		});
	});

	describe('Access Control on DRAFT Document', () => {
		it('should return 404 for unauthenticated user trying to view draft detail', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, { method: 'GET' });
			expect(res.status).toBe(404);
		});

		it('should allow authenticated admin to view draft detail', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'GET',
				headers: adminHeader
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdDokumenId);
		});
	});

	describe('PATCH /layanan/dokumen/:id (Editing & Status Updates)', () => {
		it('should return 401 when updating document without auth', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ judul: 'LAKIP 2025 (Updated)' })
			});

			expect(res.status).toBe(401);
		});

		it('should return 200 when updating document fields while status is DRAFT', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({
					judul: 'Laporan Kinerja Instansi Pemerintah (LAKIP) 2025 Final',
					tahun: '2025'
				})
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.judul).toBe('Laporan Kinerja Instansi Pemerintah (LAKIP) 2025 Final');
		});

		it('should return 200 when updating document with another kategoriId', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ kategoriId: secondKategoriId })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.kategoriId).toBe(secondKategoriId);
		});

		it('should append unique suffix when updating document to a slug used by another document', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ judul: 'Dokumen Pembanding 2025' })
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.slug).toContain('dokumen-pembanding-2025-');
		});

		it('should return 400 when combining status update with other fields', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.PUBLISHED, judul: 'Judul Baru' })
			});
			expect(res.status).toBe(400);
		});

		it('should return 200 when updating status only to PUBLISHED', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.PUBLISHED })
			});

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.status).toBe(STATUS.PUBLISHED);
		});

		it('should return 422 when attempting to edit fields of a non-draft (PUBLISHED) document', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ judul: 'Perubahan Terlarang Karena Sudah Publish' })
			});
			expect(res.status).toBe(422);
		});
	});

	describe('Access Control on PUBLISHED Document', () => {
		it('should return 200 with document detail without authentication', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.id).toBe(createdDokumenId);
			expect(data.fileUrl).toBe('https://storage.lembata.go.id/dokumen-publik/lakip-2025.pdf');
		});

		it('should return 200 with paginated documents without authentication', async () => {
			const res = await app.request('/layanan/dokumen', { method: 'GET' });

			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data).toHaveProperty('items');
			expect(Array.isArray(data.items)).toBe(true);
			expect(data.items.length).toBeGreaterThan(0);
			expect(data).toHaveProperty('meta');
			expect(data.meta).toHaveProperty('total');
		});

		it('should filter documents by search keyword', async () => {
			const res = await app.request('/layanan/dokumen?search=Pembanding', { method: 'GET' });
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should filter documents by kategoriId', async () => {
			const res = await app.request(`/layanan/dokumen?kategoriId=${secondKategoriId}`, {
				method: 'GET'
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should filter documents by tahun', async () => {
			const res = await app.request('/layanan/dokumen?tahun=2025', { method: 'GET' });
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should filter documents by apakahUnggulan', async () => {
			const res = await app.request('/layanan/dokumen?apakahUnggulan=true', { method: 'GET' });
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should return all documents for authenticated admin without status filter', async () => {
			const res = await app.request('/layanan/dokumen', { method: 'GET', headers: adminHeader });
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
		});

		it('should return documents filtered by status for authenticated admin', async () => {
			const res = await app.request(`/layanan/dokumen?status=${STATUS.PUBLISHED}`, {
				method: 'GET',
				headers: adminHeader
			});
			expect(res.status).toBe(200);
			const data = (await res.json()) as any;
			expect(data.items.length).toBeGreaterThan(0);
		});
	});

	describe('DELETE /layanan/dokumen/:id', () => {
		it('should return 401 when deleting document without auth', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, { method: 'DELETE' });

			expect(res.status).toBe(401);
		});

		it('should return 422 when attempting to delete a PUBLISHED document', async () => {
			const res = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'DELETE',
				headers: adminHeader
			});

			expect(res.status).toBe(422);
		});

		it('should allow status update back to DRAFT and then delete', async () => {
			const revertRes = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.DRAFT })
			});
			expect(revertRes.status).toBe(200);

			const delRes = await app.request(`/layanan/dokumen/${createdDokumenId}`, {
				method: 'DELETE',
				headers: adminHeader
			});
			expect(delRes.status).toBe(200);
			const data = (await delRes.json()) as any;
			expect(data).toEqual({ deleted: true });

			// Verify 404 on get
			const getRes = await app.request(`/layanan/dokumen/${createdDokumenId}`, { method: 'GET' });
			expect(getRes.status).toBe(404);
		});

		it('should delete second document', async () => {
			const delRes = await app.request(`/layanan/dokumen/${secondDokumenId}`, {
				method: 'DELETE',
				headers: adminHeader
			});
			expect(delRes.status).toBe(200);
		});
	});

	describe('DELETE /layanan/dokumen/kategori/:id', () => {
		it('should return 422 when attempting to delete a LOCKED category', async () => {
			// Lock the category
			const lockRes = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.LOCKED })
			});
			expect(lockRes.status).toBe(200);

			// Attempt deletion
			const res = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'DELETE',
				headers: adminHeader
			});
			expect(res.status).toBe(422);

			// Revert to ACTIVE before successful deletion
			const unlockRes = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'PATCH',
				headers: adminHeader,
				body: JSON.stringify({ status: STATUS.ACTIVE })
			});
			expect(unlockRes.status).toBe(200);
		});

		it('should return 200 with deleted: true when deleting categories as admin', async () => {
			const res1 = await app.request(`/layanan/dokumen/kategori/${createdKategoriId}`, {
				method: 'DELETE',
				headers: adminHeader
			});
			expect(res1.status).toBe(200);
			const data1 = (await res1.json()) as any;
			expect(data1).toEqual({ deleted: true });

			const res2 = await app.request(`/layanan/dokumen/kategori/${secondKategoriId}`, {
				method: 'DELETE',
				headers: adminHeader
			});
			expect(res2.status).toBe(200);
			const data2 = (await res2.json()) as any;
			expect(data2).toEqual({ deleted: true });
		});
	});
});
