import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { daerah } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const PROV_ID = '01900000-0000-7000-8000-000000000011';
const KAB_ID = '01900000-0000-7000-8000-000000000012';
const CAMAT_ID = '01900000-0000-7000-8000-000000000013';
const DESA_ID = '01900000-0000-7000-8000-000000000014';

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_daerah_forbidden',
		password: 'password123',
		email: 'user_sync_daerah_forbidden@example.com',
		name: 'Forbidden User Sync Daerah',
		role: 'user'
	});
	forbiddenHeader = userHeader;
});

describe('SIPD Sync Status Endpoint', () => {
	it('should list umum/daerah in modules', async () => {
		const res = await app.request('/sipd-sync/status', { method: 'GET', headers: adminHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe('ok');
		expect(data.modules).toBeArray();
		expect(data.modules).toContain('umum/daerah');
	});
});

describe('PATCH /sipd-sync/umum/daerah', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/umum/daerah', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([{ id: PROV_ID, namaDaerah: 'Provinsi Nusa Tenggara Timur', level: 2 }])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/umum/daerah', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([{ id: PROV_ID, namaDaerah: 'Provinsi Nusa Tenggara Timur', level: 2 }])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/umum/daerah', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should return 400 when sending invalid UUID', async () => {
		const res = await app.request('/sipd-sync/umum/daerah', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ id: 'invalid-uuid', namaDaerah: 'Provinsi Invalid', level: 2 }])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync hierarchical daerah data', async () => {
		// 1. Sync Provinsi (Level 2)
		const resProv = await app.request('/sipd-sync/umum/daerah', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{ id: PROV_ID, namaDaerah: 'Provinsi Test Sync', level: 2, sipdIdProp: 53, isDesa: 0 }
			])
		});
		expect(resProv.status).toBe(200);
		const provResult = (await resProv.json()) as any;
		expect(provResult).toBeArray();
		expect(provResult[0].id).toBe(PROV_ID);

		// 2. Sync Kab/Kota, Kecamatan, and Desa (Levels 3, 4, 5)
		const resSub = await app.request('/sipd-sync/umum/daerah', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{
					id: KAB_ID,
					namaDaerah: 'Kabupaten Test Sync',
					level: 3,
					propId: PROV_ID,
					sipdIdProp: 53,
					sipdIdKabKota: 5301,
					isDesa: 0
				},
				{
					id: CAMAT_ID,
					namaDaerah: 'Kecamatan Test Sync',
					level: 4,
					propId: PROV_ID,
					kabKotaId: KAB_ID,
					sipdIdProp: 53,
					sipdIdKabKota: 5301,
					sipdIdCamat: 530101,
					isDesa: 0
				},
				{
					id: DESA_ID,
					namaDaerah: 'Desa Test Sync',
					level: 5,
					propId: PROV_ID,
					kabKotaId: KAB_ID,
					camatId: CAMAT_ID,
					sipdIdProp: 53,
					sipdIdKabKota: 5301,
					sipdIdCamat: 530101,
					sipdIdLurah: 5301012,
					isDesa: 1
				}
			])
		});
		expect(resSub.status).toBe(200);
		const subResult = (await resSub.json()) as any;
		expect(subResult.length).toBe(3);

		// Verify database values
		const savedDesa = await db.query.daerah.findFirst({ where: eq(daerah.id, DESA_ID) });
		expect(savedDesa).toBeDefined();
		expect(savedDesa?.namaDaerah).toBe('Desa Test Sync');
		expect(savedDesa?.level).toBe(5);
		expect(savedDesa?.isDesa).toBe(1);
		expect(savedDesa?.propId).toBe(PROV_ID);
		expect(savedDesa?.kabKotaId).toBe(KAB_ID);
		expect(savedDesa?.camatId).toBe(CAMAT_ID);
		expect(savedDesa?.sipdIdLurah).toBe(5301012);
		expect(savedDesa?.status).toBe(STATUS.ACTIVE);
	});

	it('should successfully update existing daerah on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/umum/daerah', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{
					id: PROV_ID,
					namaDaerah: 'Provinsi Test Sync Updated',
					level: 2,
					sipdIdProp: 53,
					isDesa: 0,
					status: STATUS.ACTIVE
				}
			])
		});
		expect(resUpdate.status).toBe(200);

		// Check updated value in DB
		const updatedProv = await db.query.daerah.findFirst({ where: eq(daerah.id, PROV_ID) });
		expect(updatedProv?.namaDaerah).toBe('Provinsi Test Sync Updated');
	});
});
