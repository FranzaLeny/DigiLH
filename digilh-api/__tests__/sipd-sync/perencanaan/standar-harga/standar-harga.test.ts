import { beforeAll, describe, expect, it } from 'bun:test';

import { and, eq } from 'drizzle-orm';

import { db } from '@core/lib/db';
import { akun, mapStandarHargaAkun, standarHarga } from '@/modules/schema';
import app from '@/routes';

import { getAuthAdminHeader, getSignedUserRole } from '../../../helpers/auth-helper';
import { TAHUN_SYNC_STANDAR_HARGA } from '../../../helpers/tahun';

let adminHeader: Record<string, string>;
let forbiddenHeader: Record<string, string>;

const STANDAR_HARGA_ID = '01900000-0000-7000-8000-000000000b01';
const AKUN_ID = '01900000-0000-7000-8000-000000000b02';

const validSshPayload = {
	id: STANDAR_HARGA_ID,
	harga: 150000,
	kelompok: 1,
	kodeKelStandarHarga: '1.1.1',
	kodeStandarHarga: '1.1.1.01.01.0001',
	namaKelStandarHarga: 'Kelompok SSH Test',
	namaStandarHarga: 'Kertas HVS A4 Test',
	satuan: 'Rim',
	tahun: TAHUN_SYNC_STANDAR_HARGA,
	tipeStandarHarga: 'SSH',
	sipdId: 0
};

const validMapPayload = { standarHargaId: STANDAR_HARGA_ID, akunId: AKUN_ID, sipdId: 0 };

beforeAll(async () => {
	adminHeader = await getAuthAdminHeader();
	const { header: userHeader } = await getSignedUserRole({
		username: 'user_sync_ssh_forbidden',
		password: 'password123',
		email: 'user_sync_ssh_forbidden@example.com',
		name: 'Forbidden User Sync Standar Harga',
		role: 'user'
	});
	forbiddenHeader = userHeader;

	// Seed akun for mapping FK
	await db
		.insert(akun)
		.values({
			id: AKUN_ID,
			kodeAkun: '5.1.02.01.01.0024',
			namaAkun: 'Belanja Alat Tulis Kantor Test',
			level: 6,
			createdBy: '00000000-0000-0000-0000-000000000000',
			updatedBy: '00000000-0000-0000-0000-000000000000'
		})
		.onConflictDoNothing();
});

describe('PATCH /sipd-sync/perencanaan/standar-harga', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validSshPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validSshPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync standar harga data', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validSshPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();
		expect(result[0].id).toBe(STANDAR_HARGA_ID);

		const saved = await db.query.standarHarga.findFirst({
			where: eq(standarHarga.id, STANDAR_HARGA_ID)
		});
		expect(saved).toBeDefined();
		expect(saved?.namaStandarHarga).toBe('Kertas HVS A4 Test');
		expect(saved?.harga).toBe(150000);
	});

	it('should successfully update existing standar harga on conflict (idempotent)', async () => {
		const resUpdate = await app.request('/sipd-sync/perencanaan/standar-harga', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([
				{ ...validSshPayload, harga: 160000, namaStandarHarga: 'Kertas HVS A4 Test Updated' }
			])
		});
		expect(resUpdate.status).toBe(200);

		const updated = await db.query.standarHarga.findFirst({
			where: eq(standarHarga.id, STANDAR_HARGA_ID)
		});
		expect(updated?.harga).toBe(160000);
		expect(updated?.namaStandarHarga).toBe('Kertas HVS A4 Test Updated');
	});
});

describe('PATCH /sipd-sync/perencanaan/standar-harga/akun', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga/akun', {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga/akun', {
			method: 'PATCH',
			headers: forbiddenHeader,
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(403);
	});

	it('should return 400 when sending empty array', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga/akun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([])
		});
		expect(res.status).toBe(400);
	});

	it('should successfully sync mapping standar harga akun', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga/akun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(200);
		const result = (await res.json()) as any;
		expect(result).toBeArray();

		const saved = await db.query.mapStandarHargaAkun.findFirst({
			where: and(
				eq(mapStandarHargaAkun.standarHargaId, STANDAR_HARGA_ID),
				eq(mapStandarHargaAkun.akunId, AKUN_ID)
			)
		});
		expect(saved).toBeDefined();
	});

	it('should handle on conflict do nothing idempotently', async () => {
		const res = await app.request('/sipd-sync/perencanaan/standar-harga/akun', {
			method: 'PATCH',
			headers: adminHeader,
			body: JSON.stringify([validMapPayload])
		});
		expect(res.status).toBe(200);
	});
});
