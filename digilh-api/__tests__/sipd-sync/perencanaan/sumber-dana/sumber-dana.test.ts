import { beforeAll, describe, expect, it } from 'bun:test';

import { and, eq } from 'drizzle-orm';

import { db } from '@core/lib/db';
import { mapSumberDanaTahun, sumberDana } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_SUMBER_DANA } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const SUMBER_DANA_ID = '01900000-0000-7000-8000-000000000a01';

const validDanaPayload = {
	id: SUMBER_DANA_ID,
	kodeDana: '4.1.01',
	namaDana: 'Pendapatan Asli Daerah Test',
	level: 2,
	status: 1,
	sipdId: 0
};

const validMapPayload = { tahun: TAHUN_SYNC_SUMBER_DANA, sumberDanaId: SUMBER_DANA_ID, sipdId: 0 };

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_dana_forbidden',
		password: 'password123',
		email: 'user_sync_dana_forbidden@example.com',
		name: 'Forbidden User Sync Sumber Dana',
		role: 'user'
	});
	forbiddenHeader = userHeader;
});

describe('PATCH /sipd-sync/perencanaan/sumber-dana', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validDanaPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validDanaPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync sumber dana data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validDanaPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(SUMBER_DANA_ID);

		const saved = await db.query.sumberDana.findFirst({ where: eq(sumberDana.id, SUMBER_DANA_ID) });
		expect(saved).toBeDefined();
		expect(saved?.namaDana).toBe('Pendapatan Asli Daerah Test');
	});

	it('should successfully update existing sumber dana on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/sumber-dana', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validDanaPayload, namaDana: 'Pendapatan Asli Daerah Test Updated' }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.sumberDana.findFirst({ where: eq(sumberDana.id, SUMBER_DANA_ID) });
		expect(updated?.namaDana).toBe('Pendapatan Asli Daerah Test Updated');
	});
});

describe('PATCH /sipd-sync/perencanaan/sumber-dana/tahun', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana/tahun', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana/tahun', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana/tahun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync mapping sumber dana tahun', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana/tahun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validMapPayload])
		});
		const result = (await res.json()) as any;
		expect(res.status).toBe(200);
		expect(result).toBeArray();

		const saved = await db.query.mapSumberDanaTahun.findFirst({
			where: and(
				eq(mapSumberDanaTahun.sumberDanaId, SUMBER_DANA_ID),
				eq(mapSumberDanaTahun.tahun, TAHUN_SYNC_SUMBER_DANA)
			)
		});
		expect(saved).toBeDefined();
	});

	it('should handle on conflict do nothing idempotently', async () => {
		const res = await app.request('/sipd-sync/perencanaan/sumber-dana/tahun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(200);
	});
});
