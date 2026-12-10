import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { db } from '@core/lib/db';
import { rkaSubGiatRinciKel } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const RINCI_KEL_ID = '01900000-0000-7000-8000-000000001001';
const RKA_SUB_GIAT_AKTIF_ID = '01900000-0000-7000-8000-000000001002';

const validPayload = {
	id: RINCI_KEL_ID,
	nama: 'Kelompok Rincian Sub Kegiatan Test',
	rkaSubGiatAktifId: RKA_SUB_GIAT_AKTIF_ID,
	isPaket: 1,
	sipdId: 2001
};

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_rincikel_forbidden',
		password: 'password123',
		email: 'user_sync_rincikel_forbidden@example.com',
		name: 'Forbidden User Sync Rinci Kel',
		role: 'user'
	});
	forbiddenHeader = userHeader;
});

describe('PATCH /sipd-sync/perencanaan/rka/sub-kegiatan/rinci-kel', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci-kel', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci-kel', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci-kel', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync rinci-kel data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci-kel', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(RINCI_KEL_ID);

		const saved = await db.query.rkaSubGiatRinciKel.findFirst({
			where: eq(rkaSubGiatRinciKel.id, RINCI_KEL_ID)
		});
		expect(saved).toBeDefined();
		expect(saved?.nama).toBe('Kelompok Rincian Sub Kegiatan Test');
	});

	it('should successfully update existing rinci-kel on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/rka/sub-kegiatan/rinci-kel', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([{ ...validPayload, nama: 'Kelompok Rincian Sub Kegiatan Test Updated' }])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.rkaSubGiatRinciKel.findFirst({
			where: eq(rkaSubGiatRinciKel.id, RINCI_KEL_ID)
		});
		expect(updated?.nama).toBe('Kelompok Rincian Sub Kegiatan Test Updated');
	});
});
