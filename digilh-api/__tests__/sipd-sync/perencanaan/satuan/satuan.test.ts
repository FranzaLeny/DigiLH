import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { satuan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const SATUAN_ID = '01900000-0000-7000-8000-000000000901';

const validPayload = {
	id: SATUAN_ID,
	namaSatuan: 'Paket / Bulan Test',
	sipdId: 101,
	status: STATUS.ACTIVE
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_satuan_forbidden',
		password: 'password123',
		email: 'user_sync_satuan_forbidden@example.com',
		name: 'Forbidden User Sync Satuan',
		role: 'user'
	});
	forbiddenHeader = userHeader;
});

describe('PATCH /sipd-sync/perencanaan/satuan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/satuan', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/satuan', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/satuan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should return 400 when sending invalid payload', async () => {
		const res = await app.request('/sipd-sync/perencanaan/satuan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ id: 'invalid-uuid', namaSatuan: '' }])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync satuan data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/satuan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(SATUAN_ID);

		const saved = await db.query.satuan.findFirst({ where: eq(satuan.id, SATUAN_ID) });
		expect(saved).toBeDefined();
		expect(saved?.namaSatuan).toBe('Paket / Bulan Test');
	});

	it('should successfully update existing satuan on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/satuan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, namaSatuan: 'Paket / Bulan Test Updated' }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.satuan.findFirst({ where: eq(satuan.id, SATUAN_ID) });
		expect(updated?.namaSatuan).toBe('Paket / Bulan Test Updated');
	});
});
