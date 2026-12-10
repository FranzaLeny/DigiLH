import { beforeAll, describe, expect, it } from 'bun:test';

import { and, eq } from 'drizzle-orm';

import { db } from '@core/lib/db';
import { akun, mapAkunTahun } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_AKUN } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const AKUN_ID = '01900000-0000-7000-8000-000000000801';

const validAkunPayload = {
	id: AKUN_ID,
	kodeAkun: '5.1.01.01.01.0001',
	namaAkun: 'Gaji Pokok ASN Test',
	level: 6,
	isGajiAsn: 1,
	sipdId: 0
};

const validMapPayload = { tahun: TAHUN_SYNC_AKUN, akunId: AKUN_ID };

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_akun_forbidden',
		password: 'password123',
		email: 'user_sync_akun_forbidden@example.com',
		name: 'Forbidden User Sync Akun',
		role: 'user'
	});
	forbiddenHeader = userHeader;
});

describe('PATCH /sipd-sync/perencanaan/akun', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validAkunPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validAkunPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should return 400 when sending invalid level (> 7)', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validAkunPayload, level: 8 }])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync akun data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validAkunPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(AKUN_ID);

		const saved = await db.query.akun.findFirst({ where: eq(akun.id, AKUN_ID) });
		expect(saved).toBeDefined();
		expect(saved?.namaAkun).toBe('Gaji Pokok ASN Test');
	});

	it('should successfully update existing akun on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/akun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validAkunPayload, namaAkun: 'Gaji Pokok ASN Test Updated' }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.akun.findFirst({ where: eq(akun.id, AKUN_ID) });
		expect(updated?.namaAkun).toBe('Gaji Pokok ASN Test Updated');
	});
});

describe('PATCH /sipd-sync/perencanaan/akun/tahun', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun/tahun', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun/tahun', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun/tahun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync mapping akun tahun', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun/tahun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();

		const saved = await db.query.mapAkunTahun.findFirst({
			where: and(eq(mapAkunTahun.akunId, AKUN_ID), eq(mapAkunTahun.tahun, TAHUN_SYNC_AKUN))
		});
		expect(saved).toBeDefined();
	});

	it('should handle on conflict do nothing idempotently', async () => {
		const res = await app.request('/sipd-sync/perencanaan/akun/tahun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(200);
	});
});
