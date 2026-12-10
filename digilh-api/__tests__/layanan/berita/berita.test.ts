import { afterAll, beforeAll, describe, expect, it } from 'bun:test';

import { eq, inArray } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { berita, kategoriBerita } from '@modules/layanan/berita/berita.schema';
import { STORAGE_ENTITIES } from '@modules/sistem/storage/storage.model';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let adminHeader: Record<string, string>;
let userHeader: Record<string, string>;
let editorHeader: Record<string, string>;
let testKategoriId: string;
let testKategoriSlug: string;
let testKategoriEmptyId: string;
let testBeritaId: string;
let testBeritaSlug: string;
let testDraftBeritaId: string;
let testDraftBeritaSlug: string;

const sampleKontenAst = {
	type: 'doc',
	content: [
		{
			type: 'paragraph',
			content: [{ type: 'text', text: 'DLH resmi mengoperasikan sistem bank sampah terintegrasi.' }]
		}
	]
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'test_user_publik_berita',
		password: 'password123',
		email: 'test_user_publik_berita@example.com',
		name: 'User Publik Uji',
		role: 'user'
	});
	editorHeader = await getAuthUserHeaderByUsername({
		username: 'test_editor_berita_role',
		password: 'password123',
		email: 'test_editor_berita_role@example.com',
		name: 'Editor Berita Role Uji',
		role: 'editor_web'
	});

	// 1. Seed Kategori Uji dengan berita
	testKategoriSlug = `kat-sampah-3r-${Date.now()}`;
	const [kat] = await db
		.insert(kategoriBerita)
		.values({
			nama: 'Pengelolaan Sampah & 3R',
			slug: testKategoriSlug,
			deskripsi: 'Berita seputar program bank sampah dan pengurangan plastik',
			urutan: 1,
			status: STATUS.ACTIVE
		})
		.returning();
	testKategoriId = kat.id;

	// 2. Seed Kategori Uji kosong (untuk test delete kategori)
	const [katEmpty] = await db
		.insert(kategoriBerita)
		.values({
			nama: 'Kategori Hapus Uji',
			slug: `kat-hapus-uji-${Date.now()}`,
			deskripsi: 'Kategori yang akan dihapus pada test',
			urutan: 2,
			status: STATUS.ACTIVE
		})
		.returning();
	testKategoriEmptyId = katEmpty.id;

	// 3. Seed Berita Uji (Published)
	testBeritaSlug = `dlh-luncurkan-program-bank-sampah-digital-${Date.now()}`;
	const [bPublished] = await db
		.insert(berita)
		.values({
			kategoriId: testKategoriId,
			judul: 'DLH Luncurkan Program Bank Sampah Digital',
			slug: testBeritaSlug,
			ringkasan: 'Inovasi penimbangan sampah anorganik berbasis aplikasi mobile.',
			konten: sampleKontenAst,
			tags: ['sampah', 'inovasi', '3r'],
			apakahHeadline: true,
			views: 10,
			status: STATUS.PUBLISHED,
			publishedAt: new Date()
		})
		.returning();
	testBeritaId = bPublished.id;

	// 4. Seed Berita Uji (Draft)
	testDraftBeritaSlug = `draf-evaluasi-amdal-${Date.now()}`;
	const [bDraft] = await db
		.insert(berita)
		.values({
			kategoriId: testKategoriId,
			judul: 'Draf Evaluasi AMDAL Kawasan Industri',
			slug: testDraftBeritaSlug,
			ringkasan: 'Laporan draf internal pemantauan baku mutu air limbah.',
			konten: sampleKontenAst,
			apakahHeadline: false,
			views: 0,
			status: STATUS.DRAFT
		})
		.returning();
	testDraftBeritaId = bDraft.id;
});

afterAll(async () => {
	// Cleanup test data
	try {
		// await db.delete(berita).where(eq(berita.kategoriId, testKategoriId));
		// await db.delete(kategoriBerita).where(eq(kategoriBerita.id, testKategoriId));
	} catch {
		// Ignore cleanup errors
	}
});

describe('Fitur Berita - Endpoint Kategori', () => {
	it('POST /layanan/berita/kategori ditolak (401) jika tanpa auth header', async () => {
		const res = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: 'Kategori Tanpa Auth' })
		});
		expect(res.status).toBe(401);
	});

	it('POST /layanan/berita/kategori ditolak (403) jika role user publik', async () => {
		const res = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ nama: 'Kategori User Biasa' })
		});
		expect(res.status).toBe(403);
	});

	it('POST /layanan/berita/kategori gagal (400) jika payload nama kosong', async () => {
		const res = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ nama: '' })
		});
		expect(res.status).toBe(400);
	});

	it('POST /layanan/berita/kategori berhasil (201) dibuat oleh Admin', async () => {
		const res = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				nama: 'Konservasi Keanekaragaman Hayati',
				deskripsi: 'Artikel konservasi flora dan fauna lokal',
				urutan: 3
			})
		});
		expect(res.status).toBe(201);
		const body = (await res.json()) as any;
		expect(body).toHaveProperty('id');
		expect(body.slug).toBe('konservasi-keanekaragaman-hayati');
	});

	it('POST /layanan/berita/kategori auto-append suffix jika nama duplikat', async () => {
		const res = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				nama: 'Konservasi Keanekaragaman Hayati',
				deskripsi: 'Duplikat konservasi'
			})
		});
		expect(res.status).toBe(201);
		const body = (await res.json()) as any;
		expect(body.slug).toContain('konservasi-keanekaragaman-hayati-');
		await db.delete(kategoriBerita).where(eq(kategoriBerita.id, body.id));
	});

	it('GET /layanan/berita/kategori berhasil (200) publik tanpa auth', async () => {
		const res = await app.request('/layanan/berita/kategori', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body).toHaveProperty('items');
		expect(Array.isArray(body.items)).toBe(true);
		expect(body.items.length).toBeGreaterThan(0);
	});

	it('GET /layanan/berita/kategori/:id berhasil (200) mengambil detail kategori', async () => {
		const res = await app.request(`/layanan/berita/kategori/${testKategoriId}`, { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.id).toBe(testKategoriId);
		expect(body.nama).toBe('Pengelolaan Sampah & 3R');
	});

	it('PATCH /layanan/berita/kategori/:id berhasil (200) diupdate oleh Admin', async () => {
		const res = await app.request(`/layanan/berita/kategori/${testKategoriEmptyId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Kategori Hapus Diperbarui' })
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.nama).toBe('Kategori Hapus Diperbarui');
	});

	it('DELETE /layanan/berita/kategori/:id gagal (400) jika masih memiliki berita terkait', async () => {
		const res = await app.request(`/layanan/berita/kategori/${testKategoriId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(400);
	});

	it('DELETE /layanan/berita/kategori/:id berhasil (200) jika tidak memiliki berita terkait', async () => {
		const res = await app.request(`/layanan/berita/kategori/${testKategoriEmptyId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body).toEqual({ deleted: true });
	});
});

describe('Fitur Berita - Endpoint Publik', () => {
	it('GET /layanan/berita mengembalikan hanya berita berstatus PUBLISHED untuk publik', async () => {
		const res = await app.request('/layanan/berita', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body).toHaveProperty('items');
		expect(body).toHaveProperty('meta');
		expect(Array.isArray(body.items)).toBe(true);

		// Pastikan tidak ada berita DRAFT yang bocor ke publik
		const hasDraft = body.items.some((item: any) => item.status === STATUS.DRAFT);
		expect(hasDraft).toBe(false);

		// Meta paginasi terisi
		expect(body.meta.currentPage).toBe(1);
		expect(body.meta.limit).toBe(10);
	});

	it('GET /layanan/berita filter kategoriId mengembalikan berita kategori terkait', async () => {
		const res = await app.request(`/layanan/berita?kategoriId=${testKategoriId}`, { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.items.length).toBeGreaterThan(0);
		expect(body.items.every((i: any) => i.kategoriId === testKategoriId)).toBe(true);
	});

	it('GET /layanan/berita filter search mencari judul atau ringkasan', async () => {
		const res = await app.request('/layanan/berita?search=Digital', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.items.length).toBeGreaterThan(0);
	});

	it('GET /layanan/berita filter search mencari kecocokan pada tags', async () => {
		const res = await app.request('/layanan/berita?search=inovasi', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.items.length).toBeGreaterThan(0);
		expect(body.items.some((i: any) => i.tags?.includes('inovasi'))).toBe(true);
	});

	it('GET /layanan/berita filter tag mengembalikan berita yang memiliki tag terkait', async () => {
		const res = await app.request('/layanan/berita?tag=inovasi', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.items.length).toBeGreaterThan(0);
		expect(body.items.every((i: any) => i.tags?.includes('inovasi'))).toBe(true);
	});

	it('GET /layanan/berita/headline mengembalikan berita sorotan', async () => {
		const res = await app.request('/layanan/berita/headline', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body).toHaveProperty('items');
		expect(body.items.length).toBeGreaterThan(0);
		expect(body.items[0].apakahHeadline).toBe(true);
	});

	it('GET /layanan/berita/popular mengembalikan berita terurut views terbanyak', async () => {
		const res = await app.request('/layanan/berita/popular', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body).toHaveProperty('items');
		expect(body.items.length).toBeGreaterThan(0);
	});

	it('GET /layanan/berita/slug/:slug mengembalikan detail berita dan menambah view counter', async () => {
		const resBefore = await app.request(`/layanan/berita/slug/${testBeritaSlug}`, { method: 'GET' });
		expect(resBefore.status).toBe(200);
		const bodyBefore = (await resBefore.json()) as any;
		expect(bodyBefore.slug).toBe(testBeritaSlug);
		const initialViews = bodyBefore.views;

		const resAfter = await app.request(`/layanan/berita/slug/${testBeritaSlug}`, { method: 'GET' });
		expect(resAfter.status).toBe(200);
		const bodyAfter = (await resAfter.json()) as any;
		expect(bodyAfter.views).toBe(initialViews + 1);
		expect(bodyAfter).toHaveProperty('saranBerita');
		expect(Array.isArray(bodyAfter.saranBerita)).toBe(true);
		expect(bodyAfter.saranBerita.every((s: any) => s.id !== bodyAfter.id)).toBe(true);
	});

	it('GET /layanan/berita/slug/:slug mengembalikan 404 jika berita berstatus DRAFT bagi publik', async () => {
		const res = await app.request(`/layanan/berita/slug/${testDraftBeritaSlug}`, { method: 'GET' });
		expect(res.status).toBe(404);
	});

	it('GET /layanan/berita/:id mengembalikan 404 jika berita berstatus DRAFT bagi publik', async () => {
		const res = await app.request(`/layanan/berita/${testDraftBeritaId}`, { method: 'GET' });
		expect(res.status).toBe(404);
	});

	it('GET /layanan/berita/:id mengembalikan detail berita', async () => {
		const res = await app.request(`/layanan/berita/${testBeritaId}`, { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.id).toBe(testBeritaId);
		expect(body.judul).toBe('DLH Luncurkan Program Bank Sampah Digital');
	});

	it('GET /layanan/berita/slug/:slug mengembalikan maksimal 5 saran berita terbit dengan prioritas kategori yang sama', async () => {
		// Buat kategori sekunder
		const [katLain] = await db
			.insert(kategoriBerita)
			.values({
				nama: 'Kategori Saran Uji',
				slug: `kat-saran-uji-${Date.now()}`,
				status: STATUS.ACTIVE
			})
			.returning();

		// Seed 4 artikel kategori sama dan 3 artikel kategori lain
		const seededArticles = await db
			.insert(berita)
			.values([
				{
					kategoriId: testKategoriId,
					judul: `Saran Kat Sama 1 ${Date.now()}`,
					slug: `saran-kat-sama-1-${Date.now()}`,
					ringkasan: 'Ringkasan 1',
					konten: sampleKontenAst,
					status: STATUS.PUBLISHED
				},
				{
					kategoriId: testKategoriId,
					judul: `Saran Kat Sama 2 ${Date.now()}`,
					slug: `saran-kat-sama-2-${Date.now()}`,
					ringkasan: 'Ringkasan 2',
					konten: sampleKontenAst,
					status: STATUS.PUBLISHED
				},
				{
					kategoriId: testKategoriId,
					judul: `Saran Kat Sama 3 ${Date.now()}`,
					slug: `saran-kat-sama-3-${Date.now()}`,
					ringkasan: 'Ringkasan 3',
					konten: sampleKontenAst,
					status: STATUS.PUBLISHED
				},
				{
					kategoriId: katLain.id,
					judul: `Saran Kat Lain 1 ${Date.now()}`,
					slug: `saran-kat-lain-1-${Date.now()}`,
					ringkasan: 'Ringkasan lain 1',
					konten: sampleKontenAst,
					status: STATUS.PUBLISHED
				},
				{
					kategoriId: katLain.id,
					judul: `Saran Kat Lain 2 ${Date.now()}`,
					slug: `saran-kat-lain-2-${Date.now()}`,
					ringkasan: 'Ringkasan lain 2',
					konten: sampleKontenAst,
					status: STATUS.PUBLISHED
				}
			])
			.returning();

		const res = await app.request(`/layanan/berita/slug/${testBeritaSlug}`, { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body).toHaveProperty('saranBerita');
		expect(Array.isArray(body.saranBerita)).toBe(true);
		expect(body.saranBerita.length).toBeLessThanOrEqual(5);
		expect(body.saranBerita.length).toBeGreaterThanOrEqual(1);

		// Tidak boleh memuat artikel yang sedang dibuka
		expect(body.saranBerita.every((s: any) => s.id !== body.id)).toBe(true);

		// Prioritas kategori yang sama harus berada di urutan teratas
		if (body.saranBerita.length > 1) {
			const firstItem = body.saranBerita[0];
			expect(firstItem.kategoriId).toBe(testKategoriId);
		}

		// Cleanup seeded saran articles
		for (const art of seededArticles) {
			await db.delete(berita).where(eq(berita.id, art.id));
		}
		await db.delete(kategoriBerita).where(eq(kategoriBerita.id, katLain.id));
	});
});

describe('Fitur Berita - Autentikasi & RBAC Mutasi Berita', () => {
	let createdBeritaId: string;

	it('POST /layanan/berita ditolak (401) jika tanpa auth header', async () => {
		const res = await app.request('/layanan/berita', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ judul: 'Tanpa Login', konten: sampleKontenAst })
		});
		expect(res.status).toBe(401);
	});

	it('POST /layanan/berita ditolak (403) jika role user publik', async () => {
		const res = await app.request('/layanan/berita', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({
				kategoriId: testKategoriId,
				judul: 'Artikel Ditolak',
				slug: `artikel-ditolak-${Date.now()}`,
				ringkasan: 'Test forbidden',
				konten: sampleKontenAst
			})
		});
		expect(res.status).toBe(403);
	});

	it('POST /layanan/berita gagal (400) jika kategoriId tidak valid/tidak ada', async () => {
		const res = await app.request('/layanan/berita', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				kategoriId: '0191e48f-3760-7000-8000-000000000000',
				judul: 'Artikel Kategori Invalid',
				ringkasan: 'Ringkasan artikel',
				konten: sampleKontenAst
			})
		});
		expect(res.status).toBe(400);
	});

	it('POST /layanan/berita berhasil (201) dibuat oleh Admin dan diterbitkan', async () => {
		const res = await app.request('/layanan/berita', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				kategoriId: testKategoriId,
				judul: 'Sosialisasi Program Adiwiyata Tingkat Sekolah Dasar',
				ringkasan: 'Edukasi pemilahan sampah sejak dini di lingkungan sekolah.',
				konten: sampleKontenAst,
				tags: ['adiwiyata', 'edukasi'],
				apakahHeadline: false
			})
		});
		expect(res.status).toBe(201);
		const body = (await res.json()) as any;
		expect(body).toHaveProperty('id');
		expect(body.slug).toBe('sosialisasi-program-adiwiyata-tingkat-sekolah-dasar');
		expect(body.tags).toEqual(['adiwiyata', 'edukasi']);
		expect(body.status).toBe(STATUS.DRAFT);
		createdBeritaId = body.id;

		const publishRes = await app.request(`/layanan/berita/${createdBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.PUBLISHED })
		});
		expect(publishRes.status).toBe(200);
		const publishedBody = (await publishRes.json()) as any;
		expect(publishedBody.status).toBe(STATUS.PUBLISHED);
		expect(publishedBody.publishedAt).not.toBeNull();
	});

	it('POST /layanan/berita mendukung konten TipTap/Novel JSON AST kompleks dan ringkasan teks panjang (>500 karakter)', async () => {
		const longRingkasan =
			'Cuplikan ringkasan artikel ini diambil secara otomatis menggunakan editor.getText() dari komponen TipTap/Novel editor pada web client frontend. '
				.repeat(5)
				.trim();
		expect(longRingkasan.length).toBeGreaterThan(500);

		const complexAst = {
			type: 'doc',
			content: [
				{
					type: 'heading',
					attrs: { level: 2 },
					content: [{ type: 'text', text: 'Subjudul Artikel Lingkungan' }]
				},
				{
					type: 'paragraph',
					content: [
						{ type: 'text', text: 'Teks artikel dengan format ' },
						{ type: 'text', marks: [{ type: 'bold' }], text: 'tebal' },
						{ type: 'text', text: ' dan ' },
						{ type: 'text', marks: [{ type: 'italic' }], text: 'miring' },
						{ type: 'text', text: '.' }
					]
				},
				{
					type: 'bulletList',
					content: [
						{
							type: 'listItem',
							content: [
								{ type: 'paragraph', content: [{ type: 'text', text: 'Poin pertama edukasi 3R' }] }
							]
						},
						{
							type: 'listItem',
							content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Poin kedua bank sampah' }] }]
						}
					]
				}
			]
		};

		const res = await app.request('/layanan/berita', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				kategoriId: testKategoriId,
				judul: `Berita TipTap Novel Kompleks ${Date.now()}`,
				ringkasan: longRingkasan,
				konten: complexAst
			})
		});

		expect(res.status).toBe(201);
		const created = (await res.json()) as any;
		expect(created.ringkasan).toBe(longRingkasan);
		expect(created.konten).toEqual(complexAst);

		// Verifikasi pembacaan detail via ID (dengan auth admin karena masih draft)
		const resDetail = await app.request(`/layanan/berita/${created.id}`, {
			method: 'GET',
			headers: adminHeader
		});
		expect(resDetail.status).toBe(200);
		const detail = (await resDetail.json()) as any;
		expect(detail.konten).toEqual(complexAst);
		expect(detail.ringkasan).toBe(longRingkasan);

		// Cleanup
		await db.delete(berita).where(eq(berita.id, created.id));
	});

	it('PATCH /layanan/berita/:id ditolak (403) jika user biasa', async () => {
		const res = await app.request(`/layanan/berita/${createdBeritaId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ judul: 'Ubah Judul Unauthorized' })
		});
		expect(res.status).toBe(403);
	});

	it('PATCH /layanan/berita/:id berhasil (200) memperbarui tags dan menerbitkan draf', async () => {
		const resTags = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ tags: ['draf-update', 'amdal'] })
		});
		expect(resTags.status).toBe(200);

		const res = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.PUBLISHED })
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.status).toBe(STATUS.PUBLISHED);
		expect(body.tags).toEqual(['draf-update', 'amdal']);
		expect(body.publishedAt).not.toBeNull();
	});

	it('DELETE /layanan/berita/:id ditolak (403) jika user tanpa izin', async () => {
		const res = await app.request(`/layanan/berita/${createdBeritaId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('DELETE /layanan/berita/:id ditolak (422) saat PUBLISHED dan berhasil dihapus setelah kembali ke DRAFT', async () => {
		const resLocked = await app.request(`/layanan/berita/${createdBeritaId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(resLocked.status).toBe(422);

		const revertRes = await app.request(`/layanan/berita/${createdBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(revertRes.status).toBe(200);

		const res = await app.request(`/layanan/berita/${createdBeritaId}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body).toEqual({ deleted: true });
	});

	it('GET /layanan/berita/count berhasil mengembalikan total berita', async () => {
		const res = await app.request('/layanan/berita/count', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(typeof body.count).toBe('number');
		expect(body.count).toBeGreaterThanOrEqual(1);
	});

	it('GET /layanan/berita/count dengan filter search, status, dan headline', async () => {
		const res = await app.request(
			'/layanan/berita/count?search=Digital&status=2&apakahHeadline=true',
			{ method: 'GET', headers: adminHeader }
		);
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(typeof body.count).toBe('number');
	});

	it('POST /layanan/berita auto-append suffix jika judul bentrok dengan slug yang sudah ada', async () => {
		const res1 = await app.request('/layanan/berita', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				kategoriId: testKategoriId,
				judul: 'Berita Duplikasi Auto Collision',
				ringkasan: 'Test duplikasi slug berita 1',
				konten: sampleKontenAst
			})
		});
		expect(res1.status).toBe(201);
		const body1 = (await res1.json()) as any;

		const res2 = await app.request('/layanan/berita', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({
				kategoriId: testKategoriId,
				judul: 'Berita Duplikasi Auto Collision',
				ringkasan: 'Test duplikasi slug berita 2',
				konten: sampleKontenAst
			})
		});
		expect(res2.status).toBe(201);
		const body2 = (await res2.json()) as any;
		expect(body2.slug).toBe(`${body1.slug}-1`);

		await db.delete(berita).where(inArray(berita.id, [body1.id, body2.id]));
	});

	it('PATCH /layanan/berita/:id gagal (400) jika kategoriId tidak valid', async () => {
		await app.request(`/layanan/berita/${testBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});

		const res = await app.request(`/layanan/berita/${testBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ kategoriId: '0191e48f-3760-7000-8000-000000000000' })
		});
		expect(res.status).toBe(400);
		const body = (await res.json()) as any;
		expect(body.errorCode).toBe('INVALID_VALUE');
	});

	it('PATCH /layanan/berita/:id berhasil (200) dengan kategoriId valid dan judul baru', async () => {
		await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});

		const res = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ kategoriId: testKategoriId, judul: 'Judul Update Valid' })
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.kategoriId).toBe(testKategoriId);
		expect(body.slug).toBe('judul-update-valid');
	});

	it('PATCH /layanan/berita/:id ditolak (400) jika menggabungkan status dengan bidang lain', async () => {
		const res = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.PUBLISHED, judul: 'Judul Campur Terlarang' })
		});
		expect(res.status).toBe(400);
	});

	it('PATCH /layanan/berita/:id memperbarui publishedAt ISO string dan null', async () => {
		const resIso = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ publishedAt: '2026-06-01T12:00:00.000Z' })
		});
		expect(resIso.status).toBe(200);

		const resNull = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ publishedAt: null })
		});
		expect(resNull.status).toBe(200);
	});

	it('PATCH /layanan/berita/:id ditolak (422) jika mengedit konten berita yang sudah PUBLISHED', async () => {
		// Terbitkan berita
		const pubRes = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.PUBLISHED })
		});
		expect(pubRes.status).toBe(200);

		// Coba ubah judul saat PUBLISHED
		const res = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ judul: 'Ubah Konten Terlarang Saat Terbit' })
		});
		expect(res.status).toBe(422);

		// Kembalikan ke DRAFT
		const draftRes = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(draftRes.status).toBe(200);
	});

	it('PATCH /layanan/berita/:id ditolak (403) jika role editor_web mencoba mengubah status menjadi PUBLISHED', async () => {
		const res = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: editorHeader,
			body: JSON.stringify({ status: STATUS.PUBLISHED })
		});
		expect(res.status).toBe(403);
		const body = (await res.json()) as any;
		expect(body.errorCode).toBe('FORBIDDEN');
		expect(body.message).toBe(
			'Anda tidak memiliki hak akses untuk mengubah status berita menjadi publish.'
		);
	});

	it('PATCH /layanan/berita/:id berhasil (200) jika role editor_web mengubah status menjadi PENDING', async () => {
		const res = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: editorHeader,
			body: JSON.stringify({ status: STATUS.PENDING })
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.status).toBe(STATUS.PENDING);

		// Kembalikan ke DRAFT
		const resetRes = await app.request(`/layanan/berita/${testDraftBeritaId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(resetRes.status).toBe(200);
	});

	it('POST /layanan/berita/kategori auto-append suffix jika nama kategori bentrok', async () => {
		const res1 = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Kategori Uji Collision Unik' })
		});
		expect(res1.status).toBe(201);
		const body1 = (await res1.json()) as any;

		const res2 = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Kategori Uji Collision Unik' })
		});
		expect(res2.status).toBe(201);
		const body2 = (await res2.json()) as any;
		expect(body2.slug).toBe(`${body1.slug}-1`);

		await db.delete(kategoriBerita).where(inArray(kategoriBerita.id, [body1.id, body2.id]));
	});

	it('PATCH /layanan/berita/kategori/:id auto-append suffix jika nama kategori bentrok', async () => {
		const [kat1] = await db
			.insert(kategoriBerita)
			.values({
				nama: 'Kategori Bentrok Master',
				slug: 'kategori-bentrok-master',
				status: STATUS.ACTIVE
			})
			.returning();

		const [katBaru] = await db
			.insert(kategoriBerita)
			.values({ nama: 'Kategori Uji Slug', slug: `kat-uji-slug-${Date.now()}`, status: STATUS.ACTIVE })
			.returning();

		const res = await app.request(`/layanan/berita/kategori/${katBaru.id}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Kategori Bentrok Master' })
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.slug).toBe('kategori-bentrok-master-1');

		await db.delete(kategoriBerita).where(inArray(kategoriBerita.id, [kat1.id, katBaru.id]));
	});

	it('PATCH /layanan/berita/kategori/:id berhasil (200) dengan nama baru', async () => {
		const res = await app.request(`/layanan/berita/kategori/${testKategoriId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Kategori Update Valid' })
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(body.slug).toBe('kategori-update-valid');
	});

	it('PATCH /layanan/berita/kategori/:id ditolak (400) jika menggabungkan status dengan bidang lain', async () => {
		const res = await app.request(`/layanan/berita/kategori/${testKategoriId}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE, nama: 'Nama Kategori Campur' })
		});
		expect(res.status).toBe(400);
	});

	it('PATCH dan DELETE /layanan/berita/kategori/:id ditolak (422) jika kategori berstatus LOCKED', async () => {
		// Buat kategori terpisah untuk pengujian lock
		const katRes = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: adminHeader,
			body: JSON.stringify({ nama: `Kategori Lock Test ${Date.now()}` })
		});
		expect(katRes.status).toBe(201);
		const katData = (await katRes.json()) as any;

		// Kunci kategori
		const lockRes = await app.request(`/layanan/berita/kategori/${katData.id}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.LOCKED })
		});
		expect(lockRes.status).toBe(200);

		// Coba edit nama saat terkunci -> 422
		const editRes = await app.request(`/layanan/berita/kategori/${katData.id}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ nama: 'Percobaan Ubah Kategori Terkunci' })
		});
		expect(editRes.status).toBe(422);

		// Coba hapus saat terkunci -> 422
		const delRes = await app.request(`/layanan/berita/kategori/${katData.id}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(delRes.status).toBe(422);

		// Buka kunci (kembalikan ke ACTIVE) lalu hapus
		const unlockRes = await app.request(`/layanan/berita/kategori/${katData.id}`, {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify({ status: STATUS.ACTIVE })
		});
		expect(unlockRes.status).toBe(200);

		const delSuccessRes = await app.request(`/layanan/berita/kategori/${katData.id}`, {
			method: 'DELETE',
			headers: adminHeader
		});
		expect(delSuccessRes.status).toBe(200);
	});

	it('GET /layanan/berita, /count, dan /kategori oleh admin tanpa parameter status', async () => {
		const resBerita = await app.request('/layanan/berita', { method: 'GET', headers: adminHeader });
		expect(resBerita.status).toBe(200);

		const resCount = await app.request('/layanan/berita/count', {
			method: 'GET',
			headers: adminHeader
		});
		expect(resCount.status).toBe(200);

		const resKat = await app.request('/layanan/berita/kategori', {
			method: 'GET',
			headers: adminHeader
		});
		expect(resKat.status).toBe(200);

		const resKatMultiStatus = await app.request('/layanan/berita/kategori?status=0&status=1', {
			method: 'GET',
			headers: adminHeader
		});
		expect(resKatMultiStatus.status).toBe(200);
	});

	it('GET /layanan/berita/kategori dengan parameter search, status, dan sort', async () => {
		const res = await app.request('/layanan/berita/kategori?search=Sampah&sort=urutan&status=1', {
			method: 'GET',
			headers: adminHeader
		});
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(Array.isArray(body.items)).toBe(true);
	});

	it('GET /layanan/berita dengan parameter search dan sort', async () => {
		const res = await app.request('/layanan/berita?search=Digital&sort=-views', { method: 'GET' });
		expect(res.status).toBe(200);
		const body = (await res.json()) as any;
		expect(Array.isArray(body.items)).toBe(true);
	});

	it('GET /layanan/berita dengan status dan sort langsung tanpa search', async () => {
		const resDesc = await app.request('/layanan/berita?sort=-views&status=2', {
			method: 'GET',
			headers: adminHeader
		});
		expect(resDesc.status).toBe(200);

		const resAsc = await app.request('/layanan/berita?sort=views', { method: 'GET' });
		expect(resAsc.status).toBe(200);
	});

	describe('POST /layanan/berita/generate-ai', () => {
		it('harus menolak request tanpa token otentikasi (401)', async () => {
			const res = await app.request('/layanan/berita/generate-ai', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ namaKegiatan: 'Bimtek Pengelolaan Sampah' })
			});
			expect(res.status).toBe(401);
		});

		it('harus menolak request dari pengguna tanpa izin berita:create (403)', async () => {
			const res = await app.request('/layanan/berita/generate-ai', {
				method: 'POST',
				headers: { ...userHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ namaKegiatan: 'Bimtek Pengelolaan Sampah' })
			});
			expect(res.status).toBe(403);
		});

		it('harus validasi input namaKegiatan minimal 3 karakter (400)', async () => {
			const res = await app.request('/layanan/berita/generate-ai', {
				method: 'POST',
				headers: { ...adminHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ namaKegiatan: 'ab' })
			});
			expect(res.status).toBe(400);
		});

		it('harus mengembalikan error 500 AI_CONFIG_ERROR jika GEMINI_API_KEY tidak disetel', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			delete process.env.GEMINI_API_KEY;

			try {
				const res = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ namaKegiatan: 'Bimbingan Teknis Pengelolaan Sampah' })
				});
				expect(res.status).toBe(500);
				const body = (await res.json()) as { errorCode: string };
				expect(body.errorCode).toBe('AI_CONFIG_ERROR');
			} finally {
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				}
			}
		});

		it('harus berhasil generate berita dengan AI dan mengonversi ke TipTap JSON AST', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			process.env.GEMINI_API_KEY = 'test-gemini-key';

			const originalFetch = globalThis.fetch;
			const mockAiResponse = {
				judul: 'Tingkatkan Kapasitas Pengurus, DLH Gelar Bimtek Pengelolaan Sampah',
				waktuBaca: '3 menit baca',
				ringkasan: 'DLH menggelar bimbingan teknis pengelolaan bank sampah di Aula DLH.',
				captionGambar: 'Suasana pembukaan Bimbingan Teknis Pengelolaan Sampah di Aula DLH.',
				tags: ['Pengelolaan-Sampah', 'Bank Sampah', 'DLH', 'Lingkungan Hidup'],
				isiBerita: [
					{
						tipe: 'paragraph',
						teks: 'Dinas Lingkungan Hidup menyelenggarakan Bimbingan Teknis Pengelolaan Sampah.'
					},
					{ tipe: 'heading', teks: 'Urgensi Peningkatan Kapasitas Pengurus' },
					{
						tipe: 'paragraph',
						teks: 'Kegiatan ini untuk meningkatkan kapasitas pengurus bank sampah unit desa.'
					},
					{ tipe: 'heading', teks: 'Arahan Kepala Dinas' },
					{
						tipe: 'blockquote',
						teks: '"Pengelolaan sampah merupakan gerakan kebudayaan bersama," tegas Kadis.'
					},
					{
						tipe: 'paragraph',
						teks:
							'Pemberian stimulan alat timbang digital bagi unit percontohan direncanakan pekan depan.'
					}
				]
			};

			globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
				const url =
					typeof input === 'string'
						? input
						: input instanceof URL
							? input.toString()
							: (input as Request).url;
				if (url.includes('generativelanguage.googleapis.com')) {
					return new Response(
						JSON.stringify({
							candidates: [{ content: { parts: [{ text: JSON.stringify(mockAiResponse) }] } }]
						}),
						{ status: 200, headers: { 'Content-Type': 'application/json' } }
					);
				}
				return originalFetch(input, init);
			}) as unknown as typeof fetch;

			try {
				const res = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({
						namaKegiatan: 'Bimbingan Teknis Pengelolaan Sampah dan Bank Sampah',
						waktuTempat: 'Kamis, 16 Oktober 2026 di Aula DLH',
						penyelenggara: 'Bidang PSLB3',
						pejabatTokoh: 'Kadis Lingkungan Hidup',
						tujuanAcara: 'Meningkatkan kapasitas pengurus bank sampah',
						peserta: '60 pengurus bank sampah',
						kutipanPimpinan: 'Pengelolaan sampah gerakan kebudayaan',
						tindakLanjut: 'Pemberian stimulan alat timbang',
						catatanTambahan: 'Gunakan sudut pandang optimis'
					})
				});

				expect(res.status).toBe(200);
				const body = (await res.json()) as any;
				expect(body.judul).toBe('Tingkatkan Kapasitas Pengurus, DLH Gelar Bimtek Pengelolaan Sampah');
				expect(body.waktuBaca).toBe('3 menit baca');
				expect(body.ringkasan).toBe(
					'DLH menggelar bimbingan teknis pengelolaan bank sampah di Aula DLH.'
				);
				expect(body.captionGambar).toBe(
					'Suasana pembukaan Bimbingan Teknis Pengelolaan Sampah di Aula DLH.'
				);
				expect(Array.isArray(body.tags)).toBe(true);
				expect(body.tags).toContain('pengelolaan-sampah');
				expect(body.konten.type).toBe('doc');
				expect(Array.isArray(body.konten.content)).toBe(true);

				// Pastikan input parameter pengguna tidak dikembalikan ke output
				expect(body.namaKegiatan).toBeUndefined();
				expect(body.waktuTempat).toBeUndefined();
				expect(body.penyelenggara).toBeUndefined();
				expect(body.pejabatTokoh).toBeUndefined();
				expect(body.tujuanAcara).toBeUndefined();

				// Cek bahwa elemen heading, paragraph, blockquote terkonversi
				const types = body.konten.content.map((n: any) => n.type);
				expect(types).toContain('paragraph');
				expect(types).toContain('heading');
				expect(types).toContain('blockquote');
			} finally {
				globalThis.fetch = originalFetch;
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				} else {
					delete process.env.GEMINI_API_KEY;
				}
			}
		});

		it('harus berhasil generate berita meskipun field-field opsional dikosongkan atau null', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			process.env.GEMINI_API_KEY = 'test-gemini-key';

			const originalFetch = globalThis.fetch;
			const mockAiResponse = {
				judul: 'Sosialisasi Program Lingkungan DLH',
				waktuBaca: '1 menit baca',
				ringkasan: 'DLH mengadakan program sosialisasi.',
				captionGambar: 'Dokumentasi acara sosialisasi lingkungan.',
				tags: ['sosialisasi', 'lingkungan'],
				isiBerita: [
					{ tipe: 'paragraph', teks: 'DLH menggelar sosialisasi program lingkungan hidup terpadu.' }
				]
			};

			globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
				const url =
					typeof input === 'string'
						? input
						: input instanceof URL
							? input.toString()
							: (input as Request).url;
				if (url.includes('generativelanguage.googleapis.com')) {
					return new Response(
						JSON.stringify({
							candidates: [{ content: { parts: [{ text: JSON.stringify(mockAiResponse) }] } }]
						}),
						{ status: 200, headers: { 'Content-Type': 'application/json' } }
					);
				}
				return originalFetch(input, init);
			}) as unknown as typeof fetch;

			try {
				const res = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({
						namaKegiatan: 'Sosialisasi Lingkungan DLH',
						waktuTempat: null,
						penyelenggara: '',
						pejabatTokoh: undefined
					})
				});

				expect(res.status).toBe(200);
				const body = (await res.json()) as any;
				expect(body.judul).toBe('Sosialisasi Program Lingkungan DLH');
				expect(body.waktuBaca).toBe('1 menit baca');
				expect(body.konten.type).toBe('doc');
				expect(body.konten.content.length).toBeGreaterThan(0);
			} finally {
				globalThis.fetch = originalFetch;
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				} else {
					delete process.env.GEMINI_API_KEY;
				}
			}
		});

		it('harus menangani respon flat object dari AI dan tag bukan array', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			process.env.GEMINI_API_KEY = 'test-gemini-key';

			const originalFetch = globalThis.fetch;
			const mockFlatAiResponse = {
				judul: 'Sosialisasi Berita Format Flat Object',
				waktuBaca: '2 menit baca',
				ringkasan: 'Ringkasan berita flat object.',
				captionGambar: 'Dokumentasi flat object.',
				tags: null, // trigger non-array tags branch
				lead: 'Lead paragraf pertama artikel.',
				tujuanDanLatarBelakang: 'Latar belakang urgensi kegiatan.',
				pesertaKegiatan: 'Dihadiri oleh 50 peserta undangan.',
				arahanPimpinan: 'Kutipan penting pimpinan instansi.',
				tindakLanjutDanHasil: 'Rencana aksi tindak lanjut terukur.',
				penutup: 'Kalimat penutup berita.'
			};

			globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
				const url =
					typeof input === 'string'
						? input
						: input instanceof URL
							? input.toString()
							: (input as Request).url;
				if (url.includes('generativelanguage.googleapis.com')) {
					return new Response(
						JSON.stringify({
							candidates: [{ content: { parts: [{ text: JSON.stringify(mockFlatAiResponse) }] } }]
						}),
						{ status: 200, headers: { 'Content-Type': 'application/json' } }
					);
				}
				return originalFetch(input, init);
			}) as unknown as typeof fetch;

			try {
				const res = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ namaKegiatan: 'Pengujian Respon AI Format Flat' })
				});

				expect(res.status).toBe(200);
				const body = (await res.json()) as any;
				expect(body.judul).toBe('Sosialisasi Berita Format Flat Object');
				expect(body.tags).toEqual([]);
				expect(body.konten.type).toBe('doc');
				const types = body.konten.content.map((n: any) => n.type);
				expect(types).toContain('heading');
				expect(types).toContain('blockquote');
				expect(types).toContain('paragraph');
			} finally {
				globalThis.fetch = originalFetch;
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				} else {
					delete process.env.GEMINI_API_KEY;
				}
			}
		});

		it('harus menangani respon AI dengan isiBerita kosong sehingga menghasilkan paragraph kosong fallback', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			process.env.GEMINI_API_KEY = 'test-gemini-key';
			const originalFetch = globalThis.fetch;

			const mockEmptyContentAiResponse = {
				judul: 'Berita Konten Kosong Fallback',
				waktuBaca: '1 menit baca',
				ringkasan: 'Ringkasan berita kosong.',
				captionGambar: 'Caption.',
				tags: ['test'],
				isiBerita: [] // empty array triggers line 129 fallback
			};

			globalThis.fetch = (async () => {
				return new Response(
					JSON.stringify({
						candidates: [{ content: { parts: [{ text: JSON.stringify(mockEmptyContentAiResponse) }] } }]
					}),
					{ status: 200, headers: { 'Content-Type': 'application/json' } }
				);
			}) as unknown as typeof fetch;

			try {
				const res = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ namaKegiatan: 'Pengujian Fallback Konten Kosong' })
				});

				expect(res.status).toBe(200);
				const body = (await res.json()) as any;
				expect(body.konten.content[0]).toEqual({
					type: 'paragraph',
					content: [{ type: 'text', text: '' }]
				});
			} finally {
				globalThis.fetch = originalFetch;
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				} else {
					delete process.env.GEMINI_API_KEY;
				}
			}
		});

		it('harus menangani berbagai skenario error dari pemanggilan Gemini AI', async () => {
			const originalKey = process.env.GEMINI_API_KEY;
			process.env.GEMINI_API_KEY = 'test-gemini-key';
			const originalFetch = globalThis.fetch;

			try {
				// 1. HTTP Error dari Gemini
				globalThis.fetch = (async () => {
					return new Response('Internal AI Failure', { status: 503, statusText: 'Service Unavailable' });
				}) as unknown as typeof fetch;

				const resError503 = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ namaKegiatan: 'Uji Error 503 AI' })
				});
				expect(resError503.status).toBe(500);
				const body503 = (await resError503.json()) as any;
				expect(body503.errorCode).toBe('AI_SERVICE_ERROR');

				// 2. Kandidat kosong dari Gemini
				globalThis.fetch = (async () => {
					return new Response(JSON.stringify({ candidates: [] }), {
						status: 200,
						headers: { 'Content-Type': 'application/json' }
					});
				}) as unknown as typeof fetch;

				const resEmptyCandidate = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ namaKegiatan: 'Uji Empty Candidate' })
				});
				expect(resEmptyCandidate.status).toBe(500);
				const bodyEmpty = (await resEmptyCandidate.json()) as any;
				expect(bodyEmpty.errorCode).toBe('AI_INVALID_RESPONSE');

				// 3. Respon bukan JSON valid
				globalThis.fetch = (async () => {
					return new Response(
						JSON.stringify({
							candidates: [{ content: { parts: [{ text: 'Bukan format JSON yang valid' }] } }]
						}),
						{ status: 200, headers: { 'Content-Type': 'application/json' } }
					);
				}) as unknown as typeof fetch;

				const resParseError = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ namaKegiatan: 'Uji Parse Error' })
				});
				expect(resParseError.status).toBe(500);
				const bodyParse = (await resParseError.json()) as any;
				expect(bodyParse.errorCode).toBe('AI_PARSE_ERROR');

				// 4. JSON valid tetapi tidak memuat judul/ringkasan lengkap
				globalThis.fetch = (async () => {
					return new Response(
						JSON.stringify({
							candidates: [{ content: { parts: [{ text: JSON.stringify({ tidakLengkap: true }) }] } }]
						}),
						{ status: 200, headers: { 'Content-Type': 'application/json' } }
					);
				}) as unknown as typeof fetch;

				const resIncomplete = await app.request('/layanan/berita/generate-ai', {
					method: 'POST',
					headers: { ...adminHeader, 'Content-Type': 'application/json' },
					body: JSON.stringify({ namaKegiatan: 'Uji Incomplete AI Data' })
				});
				expect(resIncomplete.status).toBe(500);
				const bodyIncomplete = (await resIncomplete.json()) as any;
				expect(bodyIncomplete.errorCode).toBe('AI_EMPTY_RESPONSE');
			} finally {
				globalThis.fetch = originalFetch;
				if (originalKey !== undefined) {
					process.env.GEMINI_API_KEY = originalKey;
				} else {
					delete process.env.GEMINI_API_KEY;
				}
			}
		});
	});

	it('Integration Edge Cases (filter, sort, invalid slug, draft publishedAt)', async () => {
		// GET /layanan/berita with status, apakahHeadline, sort, and kategoriId
		const resBeritaFilter = await app.request(
			`/layanan/berita?status=${STATUS.PUBLISHED}&apakahHeadline=true&sort=views&kategoriId=${testKategoriId}`,
			{ method: 'GET', headers: adminHeader }
		);
		expect(resBeritaFilter.status).toBe(200);
		const jsonBeritaFilter = (await resBeritaFilter.json()) as any;
		expect(Array.isArray(jsonBeritaFilter.items)).toBe(true);

		// GET /layanan/berita/kategori with sort and status
		const resKatFilter = await app.request(
			`/layanan/berita/kategori?sort=-nama&status=${STATUS.ACTIVE}`,
			{ method: 'GET', headers: adminHeader }
		);
		expect(resKatFilter.status).toBe(200);
		const jsonKatFilter = (await resKatFilter.json()) as any;
		expect(Array.isArray(jsonKatFilter.items)).toBe(true);

		// POST /layanan/berita with invalid slug -> 400
		const resInvalidSlug = await app.request('/layanan/berita', {
			method: 'POST',
			headers: { ...adminHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				kategoriId: testKategoriId,
				judul: '!!! @@@ ### $$$',
				ringkasan: 'Test invalid slug',
				konten: sampleKontenAst
			})
		});
		expect(resInvalidSlug.status).toBe(400);

		// POST /layanan/berita draft with publishedAt -> 201
		const resDraftPub = await app.request('/layanan/berita', {
			method: 'POST',
			headers: { ...adminHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				kategoriId: testKategoriId,
				judul: `Draft Berita Date ${Date.now()}`,
				ringkasan: 'Test draft date',
				konten: sampleKontenAst,
				publishedAt: '2026-05-01T00:00:00.000Z'
			})
		});
		expect(resDraftPub.status).toBe(201);
		const draftWithPub = (await resDraftPub.json()) as any;
		expect(draftWithPub.status).toBe(STATUS.DRAFT);
		expect(draftWithPub.publishedAt).not.toBeNull();
		await db.delete(berita).where(eq(berita.id, draftWithPub.id));

		// POST /layanan/berita/kategori with invalid slug -> 400
		const resInvalidKatSlug = await app.request('/layanan/berita/kategori', {
			method: 'POST',
			headers: { ...adminHeader, 'Content-Type': 'application/json' },
			body: JSON.stringify({ nama: '### @@@ !!!' })
		});
		expect(resInvalidKatSlug.status).toBe(400);

		// storage model berita buildKey coverage
		const storageKey = STORAGE_ENTITIES.berita.buildKey({
			tipe: 'sampul',
			id: testBeritaId,
			fileName: 'gambar.jpg'
		});
		expect(storageKey).toBe(`berita/sampul/${testBeritaId}/gambar.jpg`);
	});
});
