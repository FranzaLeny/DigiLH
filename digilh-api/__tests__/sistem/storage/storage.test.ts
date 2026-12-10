import { afterEach, beforeAll, describe, expect, it, mock } from 'bun:test';

import { eq } from 'drizzle-orm';

import { db } from '@core/lib/db';
import { user } from '@/modules/sistem/auth/auth.schema';
import { STORAGE_ENTITIES } from '@/modules/sistem/storage/storage.model';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

// Mock s3 functions
mock.module('@core/lib/s3', () => ({
	generatePresignedUrl: mock().mockResolvedValue({ url: 'https://mock-upload-url.com' }),
	getPublicUrl: mock().mockImplementation((key: string) => `https://mock-public-url.com/${key}`),
	checkFileExists: mock().mockImplementation(async ({ key }: { key: string }) => {
		if (key.includes('not-found')) return false;
		return true;
	}),
	deleteFile: mock().mockResolvedValue(undefined)
}));

describe('Storage Module', () => {
	let adminHeader: Record<string, string>;
	let pegawaiHeader: Record<string, string>;
	let pegawaiId: string;

	beforeAll(async () => {
		adminHeader = await getAuthAdminHeader();
		pegawaiHeader = await getAuthUserHeaderByUsername({
			username: 'pegawai_test_storage',
			password: 'password123',
			email: 'pegawai_test_storage@example.com',
			name: 'Pegawai Test Storage',
			role: 'pegawai'
		});
		const pUser = await db.query.user.findFirst({
			where: eq(user.email, 'pegawai_test_storage@example.com')
		});
		pegawaiId = pUser?.id as string;
	});

	afterEach(() => {
		mock.restore();
	});

	describe('POST /storage/:entity/presigned', () => {
		it('should return 201 with presigned POST data for valid presensi entity', async () => {
			const res = await app.request('/storage/presensi/presigned', {
				method: 'POST',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contentType: 'image/jpeg',
					fileSize: 1024,
					tanggal: '2026-07-12',
					tipePresensi: 'masuk'
				})
			});
			expect(res.status).toBe(201);
			const json: any = await res.json();
			expect(json.uploadUrl).toBeDefined();
			expect(json.publicUrl).toBeDefined();
			expect(json.key).toBeDefined();
		});
		it('should return 201 with presigned POST data for valid presensi entity absen', async () => {
			const res = await app.request('/storage/presensi/presigned', {
				method: 'POST',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contentType: 'image/jpeg',
					fileSize: 1024,
					tanggal: '2026-07-12',
					tipePresensi: 'absen'
				})
			});
			expect(res.status).toBe(201);
			const json: any = await res.json();
			expect(json.uploadUrl).toBeDefined();
			expect(json.publicUrl).toBeDefined();
			expect(json.key).toBeDefined();
		});

		it('should return 201 and key MUST contain session.userId', async () => {
			const res = await app.request('/storage/presensi/presigned', {
				method: 'POST',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contentType: 'image/jpeg',
					fileSize: 1024,
					tanggal: '2026-07-12',
					tipePresensi: 'masuk'
				})
			});
			expect(res.status).toBe(201);
			const json: any = await res.json();
			expect(json.key).toMatch(/^presensi\/logs\/[a-f0-9-]+\/2026-07-12\/masuk\/[a-f0-9-]+$/);
		});

		it('should return 201 with presigned POST data for valid profile entity', async () => {
			const res = await app.request('/storage/profile/presigned', {
				method: 'POST',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ contentType: 'image/jpeg', fileSize: 1024 })
			});
			expect(res.status).toBe(201);
			const json: any = await res.json();
			expect(json.key).toMatch(/^profile\/[a-f0-9-]+\/[a-f0-9-]+$/);
		});

		it('should return 201 with presigned POST data for valid berita entity', async () => {
			const res = await app.request('/storage/berita/presigned', {
				method: 'POST',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contentType: 'image/jpeg',
					fileSize: 1024,
					tipe: 'konten',
					id: 'berita-1'
				})
			});
			expect(res.status).toBe(201);
			const json: any = await res.json();
			expect(json.key).toMatch(/^berita\/konten\/berita-1\/[a-f0-9-]+$/);
		});

		it('should correctly format key for all entities via STORAGE_ENTITIES', () => {
			expect(
				STORAGE_ENTITIES.presensi.buildKey({
					userId: 'u1',
					tanggal: '2026-01-01',
					tipePresensi: 'absen',
					fileName: 'f1.jpg'
				})
			).toBe('presensi/u1/2026-01-01/absen/f1.jpg');
			expect(
				STORAGE_ENTITIES.presensi.buildKey({
					userId: 'u1',
					tanggal: '2026-01-01',
					tipePresensi: 'masuk',
					fileName: 'f1.jpg'
				})
			).toBe('presensi/logs/u1/2026-01-01/masuk/f1.jpg');
			expect(STORAGE_ENTITIES.profile.buildKey({ userId: 'u1', fileName: 'avatar.jpg' })).toBe(
				'profile/u1/avatar.jpg'
			);
			expect(
				STORAGE_ENTITIES.berita.buildKey({ tipe: 'sampul', id: '123', fileName: 'cover.jpg' })
			).toBe('berita/sampul/123/cover.jpg');
			expect(
				STORAGE_ENTITIES['dokumen-publik'].buildKey({
					tipe: 'lampiran',
					id: '456',
					fileName: 'doc.pdf'
				})
			).toBe('dokumen-publik/lampiran/456/doc.pdf');
			expect(
				STORAGE_ENTITIES.program.buildKey({ tipe: 'foto', id: '789', fileName: 'prog.jpg' })
			).toBe('program/foto/789/prog.jpg');
		});

		it('should return 400 for invalid entity', async () => {
			const res = await app.request('/storage/invalid-entity/presigned', {
				method: 'POST',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contentType: 'image/jpeg',
					fileSize: 1024,
					tanggal: '2026-07-12',
					tipePresensi: 'masuk'
				})
			});
			expect(res.status).toBe(400);
		});

		it('should return 400 for disallowed content type', async () => {
			const res = await app.request('/storage/presensi/presigned', {
				method: 'POST',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contentType: 'video/mp4',
					fileSize: 1024,
					tanggal: '2026-07-12',
					tipePresensi: 'masuk'
				})
			});
			expect(res.status).toBe(400);
			const json: any = await res.json();
			expect(json.errorCode).toBe('VALIDATION_ERROR');
		});

		it('should return 400 for file size exceeding limit', async () => {
			const res = await app.request('/storage/presensi/presigned', {
				method: 'POST',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contentType: 'image/jpeg',
					fileSize: 10 * 1024 * 1024,
					tanggal: '2026-07-12',
					tipePresensi: 'masuk'
				})
			});
			expect(res.status).toBe(400);
			const json: any = await res.json();
			expect(json.errorCode).toBe('VALIDATION_ERROR');
		});

		it('should return 401 if not authenticated', async () => {
			const res = await app.request('/storage/presensi/presigned', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contentType: 'image/jpeg',
					fileSize: 1024,
					tanggal: '2026-07-12',
					tipePresensi: 'masuk'
				})
			});
			expect(res.status).toBe(401);
		});
	});

	describe('GET /storage/:entity/preview', () => {
		it('should return 200 with public URL', async () => {
			const res = await app.request('/storage/presensi/preview?key=presensi/user/123/file.jpg', {
				headers: pegawaiHeader
			});
			expect(res.status).toBe(200);
			const json: any = await res.json();
			expect(json.publicUrl).toBeDefined();
		});

		it('should return 400 for missing key query param', async () => {
			const res = await app.request('/storage/presensi/preview', { headers: pegawaiHeader });
			expect(res.status).toBe(400);
		});

		it('should return 401 if not authenticated', async () => {
			const res = await app.request('/storage/presensi/preview?key=test');
			expect(res.status).toBe(401);
		});
	});

	describe('GET /storage/:entity/exists', () => {
		it('should return 200 with exists: true for existing file', async () => {
			const res = await app.request('/storage/presensi/exists?key=presensi/test/file.jpg', {
				headers: pegawaiHeader
			});
			expect(res.status).toBe(200);
			const json: any = await res.json();
			expect(json.exists).toBe(true);
		});

		it('should return 200 with exists: false for non-existing file', async () => {
			const res = await app.request('/storage/presensi/exists?key=presensi/test/not-found.jpg', {
				headers: pegawaiHeader
			});
			expect(res.status).toBe(200);
			const json: any = await res.json();
			expect(json.exists).toBe(false);
		});
	});

	describe('DELETE /storage/:entity', () => {
		it('should return 400 if key does not start with entity', async () => {
			const res = await app.request('/storage/presensi', {
				method: 'DELETE',
				headers: { ...adminHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ key: 'berita/some-id/file.jpg' })
			});
			expect(res.status).toBe(400);
			const json: any = await res.json();
			expect(json.error).toBe('BAD_REQUEST');
		});

		it('should return 200 with deleted: true (admin deletes any file)', async () => {
			const res = await app.request('/storage/presensi', {
				method: 'DELETE',
				headers: { ...adminHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ key: 'presensi/some-other-user/file.jpg' })
			});
			expect(res.status).toBe(200);
			const json: any = await res.json();
			expect(json.deleted).toBe(true);
		});

		it('should return 200 with deleted: true (pegawai deletes own file)', async () => {
			const res = await app.request('/storage/presensi', {
				method: 'DELETE',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ key: `presensi/${pegawaiId}/file.jpg` })
			});
			expect(res.status).toBe(200);
			const json: any = await res.json();
			expect(json.deleted).toBe(true);
		});

		it('should return 403 if pegawai tries to delete another user file', async () => {
			const res = await app.request('/storage/presensi', {
				method: 'DELETE',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ key: 'presensi/some-other-user/file.jpg' })
			});
			expect(res.status).toBe(403);
		});

		it('should return 200 when pegawai deletes own presensi/logs file', async () => {
			const res = await app.request('/storage/presensi', {
				method: 'DELETE',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ key: `presensi/logs/${pegawaiId}/2026-07-12/masuk/file.jpg` })
			});
			expect(res.status).toBe(200);
		});

		it('should return 403 when pegawai tries to delete another user presensi/logs file or malformed key', async () => {
			const resOther = await app.request('/storage/presensi', {
				method: 'DELETE',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ key: 'presensi/logs/other-user/2026-07-12/masuk/file.jpg' })
			});
			expect(resOther.status).toBe(403);

			const resMalformed = await app.request('/storage/presensi', {
				method: 'DELETE',
				headers: { ...pegawaiHeader, 'Content-Type': 'application/json' },
				body: JSON.stringify({ key: 'presensi/' })
			});
			expect(resMalformed.status).toBe(403);
		});

		// it('should return 404 if file not found', async () => {
		// 	const res = await app.request('/storage/presensi', {
		// 		method: 'DELETE',
		// 		headers: {
		// 			...adminHeader,
		// 			'Content-Type': 'application/json',
		// 		},
		// 		body: JSON.stringify({ key: `presensi/some-id/not-found.jpg` })
		// 	});
		// 	expect(res.status).toBe(404);
		// });
	});
});
