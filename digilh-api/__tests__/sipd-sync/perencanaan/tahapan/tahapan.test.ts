import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { tahapan } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const TAHAPAN_ID = '01900000-0000-7000-8000-000000000701';

const validPayload = {
	id: TAHAPAN_ID,
	namaTahap: 'Rancangan Awal Renja',
	statusTahap: 'murni',
	tipeTahap: 'renja',
	status: STATUS.ACTIVE
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_tahapan_forbidden',
		password: 'password123',
		email: 'user_sync_tahapan_forbidden@example.com',
		name: 'Forbidden User Sync Tahapan',
		role: 'user'
	});
	forbiddenHeader = userHeader;
});

describe('PATCH /sipd-sync/perencanaan/tahapan', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/tahapan', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/tahapan', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/tahapan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should return 400 when sending invalid UUID', async () => {
		const res = await app.request('/sipd-sync/perencanaan/tahapan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, id: 'invalid-uuid' }])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync tahapan data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/tahapan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(TAHAPAN_ID);

		const saved = await db.query.tahapan.findFirst({ where: eq(tahapan.id, TAHAPAN_ID) });
		expect(saved).toBeDefined();
		expect(saved?.namaTahap).toBe('Rancangan Awal Renja');
		expect(saved?.status).toBe(STATUS.ACTIVE);
	});

	it('should successfully update existing tahapan on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/tahapan', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, namaTahap: 'Rancangan Awal Renja Updated' }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.tahapan.findFirst({ where: eq(tahapan.id, TAHAPAN_ID) });
		expect(updated?.namaTahap).toBe('Rancangan Awal Renja Updated');
	});
});
