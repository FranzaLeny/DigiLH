import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { skpd } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const SKPD_ID = '01900000-0000-7000-8000-000000000101';

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_skpd_forbidden',
		password: 'password123',
		email: 'user_sync_skpd_forbidden@example.com',
		name: 'Forbidden User Sync SKPD',
		role: 'user'
	});
	forbiddenHeader = userHeader;
});

describe('PATCH /sipd-sync/umum/skpd', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/umum/skpd', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([{ id: SKPD_ID, kode: '1.01.0.00.0.00.01.0000', nama: 'Dinas Pendidikan' }])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/umum/skpd', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([{ id: SKPD_ID, kode: '1.01.0.00.0.00.01.0000', nama: 'Dinas Pendidikan' }])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/umum/skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should return 400 when sending invalid UUID', async () => {
		const res = await app.request('/sipd-sync/umum/skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ id: 'invalid-uuid', kode: '1.01', nama: 'Dinas Invalid' }])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync skpd data', async () => {
		const res = await app.request('/sipd-sync/umum/skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{
					id: SKPD_ID,
					kode: '1.01.0.00.0.00.01.0000',
					nama: 'Dinas Pendidikan Test Sync',
					singkatan: 'Disdik',
					isSkpd: 1,
					status: STATUS.ACTIVE,
					sipdBidurIds: [1, 2]
				}
			])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(SKPD_ID);

		// Verify database
		const saved = await db.query.skpd.findFirst({ where: eq(skpd.id, SKPD_ID) });
		expect(saved).toBeDefined();
		expect(saved?.nama).toBe('Dinas Pendidikan Test Sync');
		expect(saved?.kode).toBe('1.01.0.00.0.00.01.0000');
	});

	it('should successfully update existing skpd on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/umum/skpd', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{
					id: SKPD_ID,
					kode: '1.01.0.00.0.00.01.0000',
					nama: 'Dinas Pendidikan Test Sync Updated',
					singkatan: 'Disdik Updated',
					isSkpd: 1,
					status: STATUS.ACTIVE
				}
			])
		});
		expect(resUpdate.status).toBe(200);

		// Verify update in DB
		const updated = await db.query.skpd.findFirst({ where: eq(skpd.id, SKPD_ID) });
		expect(updated?.nama).toBe('Dinas Pendidikan Test Sync Updated');
	});
});
