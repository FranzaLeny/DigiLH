import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { db } from '@core/lib/db';
import { getCurrentYear } from '@core/utils/date';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { jenisNaskah, penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';
import app from '@/routes';

import { getAuthAdminHeader, getAuthUserHeaderByUsername } from '../../helpers/auth-helper';

let authHeader: Record<string, string>;
let userHeader: Record<string, string>;
let skpdId: string;
let penomoranId: string;
let penomoranNoTemplateId: string;
let jenisNaskahId: string;
let jenisNaskahNoTemplateId: string;
let klasifikasiId: string;
let klasifikasiId2: string;
let suratId: string;
let suratId2: string;
let testRegisteredSuratKeluarId = '';
let testSuratKeluarToDraftId = '';
const currentYear = getCurrentYear();

beforeAll(async () => {
	authHeader = await getAuthAdminHeader();
	userHeader = await getAuthUserHeaderByUsername({
		username: 'testuser_forbidden_sk',
		password: 'password123',
		email: 'testuser_forbidden_sk@example.com',
		name: 'Test User Forbidden SK',
		role: 'user'
	});
	const loggedInUser = await db.query.user.findFirst({
		where: eq(user.email, 'admin_counter_test@example.com')
	});
	const adminId = loggedInUser!.id;

	// 1. Create SKPD
	const [newSkpd] = await db
		.insert(skpd)
		.values({
			kode: 'SURAT-KELUAR-TEST-SKPD',
			nama: 'SKPD TEST SURAT KELUAR',
			isSkpd: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	skpdId = newSkpd.id;

	// 2. Create JenisNaskah
	const [newJn] = await db
		.insert(jenisNaskah)
		.values({
			nama: 'TEST_SURAT_KELUAR_DINAS',
			kode: 'SD',
			isTerpusat: false,
			deskripsi: 'Test Jenis Naskah Surat Keluar',
			status: STATUS.ACTIVE
		})
		.returning();
	jenisNaskahId = newJn.id;

	const [newJnNoTpl] = await db
		.insert(jenisNaskah)
		.values({
			nama: 'TEST_SURAT_KELUAR_NO_TPL',
			kode: 'SDNT',
			isTerpusat: false,
			status: STATUS.ACTIVE
		})
		.returning();
	jenisNaskahNoTemplateId = newJnNoTpl.id;

	// 3. Create 2 SuratKlasifikasi
	const [newKlasifikasi] = await db
		.insert(suratKlasifikasi)
		.values({
			kode: '001',
			nama: 'Klasifikasi Test',
			createdBy: adminId,
			updatedBy: adminId,
			status: STATUS.ACTIVE
		})
		.returning();
	klasifikasiId = newKlasifikasi.id;

	const [newKlasifikasi2] = await db
		.insert(suratKlasifikasi)
		.values({
			kode: '005',
			nama: 'Klasifikasi Test 2',
			createdBy: adminId,
			updatedBy: adminId,
			status: STATUS.ACTIVE
		})
		.returning();
	klasifikasiId2 = newKlasifikasi2.id;

	// 4. Create Penomoran for currentYear (with template) and empty-template counter
	const [newPenomoran] = await db
		.insert(penomoran)
		.values({
			nama: 'Penomoran Test Surat Keluar',
			jenisNaskahId,
			skpdId,
			tahun: currentYear,
			template: '{klasifikasi}/{nomor}/{kodeSkpd}/{bulanRomawi}/{tahun}',
			kodeSkpd: 'DLH',
			nomorUrut: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	penomoranId = newPenomoran.id;

	const [newPenomoranNoTpl] = await db
		.insert(penomoran)
		.values({
			nama: 'Penomoran Test Surat Keluar Tanpa Template',
			jenisNaskahId: jenisNaskahNoTemplateId,
			skpdId,
			tahun: currentYear,
			template: null,
			nomorUrut: 0,
			status: STATUS.ACTIVE,
			createdBy: adminId,
			updatedBy: adminId
		})
		.returning();
	penomoranNoTemplateId = newPenomoranNoTpl.id;

	// 5. Seed Registered Surat Keluar (remains registered)
	const [reg] = await db
		.insert(suratKeluar)
		.values({
			tahun: 2024,
			tanggal: '2024-01-01',
			tujuan: ['Penerima Reg'],
			perihal: 'Perihal Registered Lock',
			sifat: 'Biasa',
			isiRingkas: 'Isi ringkas reg lock',
			namaSkpd: 'SKPD TEST SURAT KELUAR',
			noTemplate: '{nomor}/DLH/2024',
			tembusan: [],
			skpdId,
			klasifikasiId,
			penomoranId,
			createdBy: adminId,
			updatedBy: adminId,
			status: STATUS.REGISTERED
		})
		.returning();
	testRegisteredSuratKeluarId = reg.id;

	// 6. Seed Registered Surat Keluar for demote testing
	const [reg2] = await db
		.insert(suratKeluar)
		.values({
			tahun: 2024,
			tanggal: '2024-01-01',
			tujuan: ['Penerima Reg Demote'],
			perihal: 'Perihal Registered Demote',
			sifat: 'Biasa',
			isiRingkas: 'Isi ringkas reg demote',
			namaSkpd: 'SKPD TEST SURAT KELUAR',
			noTemplate: '{nomor}/DLH/2024',
			tembusan: [],
			skpdId,
			klasifikasiId,
			penomoranId,
			createdBy: adminId,
			updatedBy: adminId,
			status: STATUS.REGISTERED
		})
		.returning();
	testSuratKeluarToDraftId = reg2.id;
});

describe('POST /umum/surat/keluar', () => {
	it('should fail creating without auth', async () => {
		const res = await app.request('/umum/surat/keluar', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ perihal: 'Test' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request('/umum/surat/keluar', {
			method: 'POST',
			headers: userHeader,
			body: JSON.stringify({ perihal: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should successfully create a draft surat keluar with custom noTemplate', async () => {
		const payload = {
			skpdId,
			penomoranId,
			klasifikasiId,
			namaSkpd: 'SKPD TEST SURAT KELUAR',
			tanggal: `${currentYear}-04-09`,
			noTemplate: `{nomor}/DLH/${currentYear}`,
			tujuan: ['Dinas A', 'Dinas B'],
			tembusan: ['Sekda'],
			perihal: 'Rapat Koordinasi Test',
			isiRingkas: 'Isi ringkas surat test',
			sifat: 'Biasa'
		};

		const res = await app.request('/umum/surat/keluar', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});

		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.perihal).toBe(payload.perihal);
		expect(data.status).toBe(STATUS.DRAFT);
		expect(data.noUrut).toBe(0);
		expect(data.penomoranId).toBe(penomoranId);
		suratId = data.id;
	});

	it('should create another draft without noTemplate and with different klasifikasiId', async () => {
		const res = await app.request('/umum/surat/keluar', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				skpdId,
				penomoranId,
				klasifikasiId: klasifikasiId2,
				namaSkpd: 'SKPD TEST SURAT KELUAR',
				tanggal: `${currentYear}-04-09`,
				tujuan: ['Penerima X'],
				tembusan: [],
				perihal: 'Second Surat Test',
				isiRingkas: 'Isi ringkas 2',
				sifat: 'Penting'
			})
		});
		expect(res.status).toBe(201);
		const data = (await res.json()) as any;
		expect(data.noTemplate).toBeNull();
		suratId2 = data.id;
	});
});

describe('GET /umum/surat/keluar', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/keluar', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully list surat keluar', async () => {
		const res = await app.request('/umum/surat/keluar?page=1&limit=10', {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items).toBeArray();
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.meta.currentPage).toBe(1);
	});

	it('should list with search parameter', async () => {
		const res = await app.request('/umum/surat/keluar?search=Koordinasi Test', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.length).toBeGreaterThan(0);
		expect(data.items[0].perihal).toContain('Koordinasi Test');
	});

	it('should list with sort parameter', async () => {
		const res = await app.request('/umum/surat/keluar?sort=-perihal', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should list with status filter', async () => {
		const res = await app.request(`/umum/surat/keluar?status=${STATUS.DRAFT}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.items.every((item: any) => item.status === STATUS.DRAFT)).toBe(true);
	});

	it('should list with multiple array filters', async () => {
		const res = await app.request(
			`/umum/surat/keluar?status=${STATUS.DRAFT}&status=${STATUS.ACTIVE}&skpdId=${skpdId}&skpdId=${skpdId}&penomoranId=${penomoranId}&penomoranId=${penomoranId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should list with single array filters', async () => {
		const res = await app.request(`/umum/surat/keluar?skpdId=${skpdId}&penomoranId=${penomoranId}`, {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/surat/keluar/count', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request('/umum/surat/keluar/count', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should successfully count surat keluar', async () => {
		const res = await app.request('/umum/surat/keluar/count', { method: 'GET', headers: authHeader });

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('count');
		expect(typeof data.count).toBe('number');
	});

	it('should allow count for user role (list permission)', async () => {
		const res = await app.request('/umum/surat/keluar/count', { method: 'GET', headers: userHeader });
		expect(res.status).toBe(200);
	});

	it('should count with multiple array filters', async () => {
		const res = await app.request(
			`/umum/surat/keluar/count?status=${STATUS.DRAFT}&status=${STATUS.ACTIVE}&skpdId=${skpdId}&skpdId=${skpdId}&penomoranId=${penomoranId}&penomoranId=${penomoranId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});

	it('should count with single array filters', async () => {
		const res = await app.request(
			`/umum/surat/keluar/count?skpdId=${skpdId}&penomoranId=${penomoranId}`,
			{ method: 'GET', headers: authHeader }
		);
		expect(res.status).toBe(200);
	});
});

describe('GET /umum/surat/keluar/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'GET',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/umum/surat/keluar/01900000-0000-7000-8000-000000000000', {
			method: 'GET',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should return surat detail with relations', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'GET',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.id).toBe(suratId);
		expect(data).toHaveProperty('skpd');
		expect(data).toHaveProperty('penomoran');
		expect(data.penomoran).toHaveProperty('jenisNaskah');
		expect(data).toHaveProperty('klasifikasi');
		expect(data).toHaveProperty('createdByUser');
	});
});

describe('PATCH /umum/surat/keluar/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'PATCH',
			body: JSON.stringify({ perihal: 'Updated' })
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'PATCH',
			headers: userHeader,
			body: JSON.stringify({ perihal: 'Forbidden' })
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id', async () => {
		const res = await app.request('/umum/surat/keluar/01900000-0000-7000-8000-000000000000', {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ perihal: 'Updated' })
		});
		expect(res.status).toBe(404);
	});

	it('should update perihal and sifat', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ perihal: 'Updated Perihal Test', sifat: 'Segera' })
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.perihal).toBe('Updated Perihal Test');
		expect(data.sifat).toBe('Segera');
	});

	it('should update tanggal and auto-set tahun', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ tanggal: '2025-03-15' })
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.tanggal).toBe('2025-03-15');
		expect(data.tahun).toBe(2025);

		// Kembalikan ke tahun berjalan untuk skenario register berikutnya
		const resetRes = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ tanggal: `${currentYear}-04-09` })
		});
		expect(resetRes.status).toBe(200);
	});

	it('should fail when updating status together with other fields', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: 10, perihal: 'Updated' })
		});
		expect(res.status).toBe(400);
		const data = (await res.json()) as any;
		expect(data.formErrors[0]).toContain('status');
	});

	it('should fail updating data field on registered record', async () => {
		const res = await app.request(`/umum/surat/keluar/${testRegisteredSuratKeluarId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ perihal: 'Updated Perihal' })
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});

	it('should succeed updating status field on registered record (Unregister)', async () => {
		const res = await app.request(`/umum/surat/keluar/${testSuratKeluarToDraftId}`, {
			method: 'PATCH',
			headers: authHeader,
			body: JSON.stringify({ status: STATUS.DRAFT })
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.status).toBe(STATUS.DRAFT);
	});
});

describe('Registration Process', () => {
	it('should return 401 without auth for registration', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'POST'
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role for registration', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'POST',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id on registration', async () => {
		const res = await app.request(
			'/umum/surat/keluar/01900000-0000-7000-8000-000000000000/register-number',
			{ method: 'POST', headers: authHeader }
		);
		expect(res.status).toBe(404);
	});

	it('should assign a registration number to the first surat (custom noTemplate)', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'POST',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.noUrut).toBe(1);
		expect(data.penomoranId).toBe(penomoranId);
		expect(data.noTemplate).toBe(`{nomor}/DLH/${currentYear}`);
		expect(data.status).toBe(STATUS.REGISTERED);

		const [p] = await db.select().from(penomoran).where(eq(penomoran.id, penomoranId));
		expect(p.nomorUrut).toBe(1);
	});

	it('should fail when re-registering an already registered surat (not idempotent)', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'POST',
			headers: authHeader
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.message).toBeString();

		const [p] = await db.select().from(penomoran).where(eq(penomoran.id, penomoranId));
		expect(p.nomorUrut).toBe(1);
	});

	it('should assign consecutive number and render fallback penomoran.template for different klasifikasiId', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId2}/register-number`, {
			method: 'POST',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.noUrut).toBe(2);
		expect(data.penomoranId).toBe(penomoranId);
		expect(data.noTemplate).toBe(`005/{nomor}/DLH/IV/${currentYear}`);

		const [p] = await db.select().from(penomoran).where(eq(penomoran.id, penomoranId));
		expect(p.nomorUrut).toBe(2);
	});

	it('should fail 422 TEMPLATE_NOT_FOUND when both document noTemplate and penomoran.template are null', async () => {
		const createRes = await app.request('/umum/surat/keluar', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify({
				skpdId,
				penomoranId: penomoranNoTemplateId,
				klasifikasiId,
				namaSkpd: 'SKPD TEST SURAT KELUAR',
				tanggal: `${currentYear}-04-10`,
				tujuan: ['Dinas Z'],
				tembusan: [],
				perihal: 'Surat Tanpa Template',
				isiRingkas: 'Test',
				sifat: 'Biasa'
			})
		});
		expect(createRes.status).toBe(201);
		const noTplId = ((await createRes.json()) as any).id;

		const res = await app.request(`/umum/surat/keluar/${noTplId}/register-number`, {
			method: 'POST',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('TEMPLATE_NOT_FOUND');
	});

	it('should fail registering a surat with backdated date', async () => {
		const payload = {
			skpdId,
			penomoranId,
			klasifikasiId,
			namaSkpd: 'SKPD TEST SURAT KELUAR',
			tanggal: `${currentYear}-04-08`,
			noTemplate: `{nomor}/DLH/${currentYear}`,
			tujuan: ['Dinas C'],
			tembusan: [],
			perihal: 'Surat Backdate',
			isiRingkas: 'Test backdate',
			sifat: 'Biasa'
		};

		const createRes = await app.request('/umum/surat/keluar', {
			method: 'POST',
			headers: authHeader,
			body: JSON.stringify(payload)
		});
		const backdatedSuratId = ((await createRes.json()) as any).id;

		const res = await app.request(`/umum/surat/keluar/${backdatedSuratId}/register-number`, {
			method: 'POST',
			headers: authHeader
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.message).toBeString();
	});

	it('should return 401 without auth for revoke', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'DELETE'
		});
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role for revoke', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should return 404 for non-existent id on revoke', async () => {
		const res = await app.request(
			'/umum/surat/keluar/01900000-0000-7000-8000-000000000000/register-number',
			{ method: 'DELETE', headers: authHeader }
		);
		expect(res.status).toBe(404);
	});

	it('should fail revoking number if not the latest (revoke surat 1 while surat 2 exists)', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.message).toBeString();
	});

	it('should successfully revoke registration for the latest surat (surat 2) and keep penomoranId', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId2}/register-number`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.noUrut).toBe(0);
		expect(data.penomoranId).toBe(penomoranId);
		expect(data.status).toBe(STATUS.DRAFT);

		const [p] = await db.select().from(penomoran).where(eq(penomoran.id, penomoranId));
		expect(p.nomorUrut).toBe(1);
	});

	it('should now be able to revoke registration for the first surat', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.noUrut).toBe(0);
		expect(data.penomoranId).toBe(penomoranId);

		const [p] = await db.select().from(penomoran).where(eq(penomoran.id, penomoranId));
		expect(p.nomorUrut).toBe(0);
	});

	it('should return 422 when revoking an unregistered surat', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}/register-number`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.message).toBeString();
	});
});

describe('DELETE /umum/surat/keluar/:id', () => {
	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, { method: 'DELETE' });
		expect(res.status).toBe(401);
	});

	it('should return 403 for unauthorized role', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'DELETE',
			headers: userHeader
		});
		expect(res.status).toBe(403);
	});

	it('should delete draft surat keluar', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'DELETE',
			headers: authHeader
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.deleted).toBe(true);
	});

	it('should delete second draft', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId2}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(200);
	});

	it('should return 404 when deleting already deleted surat', async () => {
		const res = await app.request(`/umum/surat/keluar/${suratId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(404);
	});

	it('should fail deleting registered record', async () => {
		const res = await app.request(`/umum/surat/keluar/${testRegisteredSuratKeluarId}`, {
			method: 'DELETE',
			headers: authHeader
		});
		expect(res.status).toBe(422);
		const data = (await res.json()) as any;
		expect(data.errorCode).toBe('DATA_LOCKED');
	});
});

describe('GET /umum/surat/keluar/agenda', () => {
	let agendaSkpdId: string;
	let agendaPenomoranId1: string;
	let agendaPenomoranId2: string;

	beforeAll(async () => {
		const loggedInUser = await db.query.user.findFirst({
			where: eq(user.email, 'admin_counter_test@example.com')
		});
		const adminId = loggedInUser!.id;

		const [newAgendaSkpd] = await db
			.insert(skpd)
			.values({
				kode: 'AGENDA-TEST-SKPD',
				nama: 'SKPD TEST AGENDA SURAT KELUAR',
				isSkpd: 0,
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			})
			.returning();
		agendaSkpdId = newAgendaSkpd.id;

		const [p1] = await db
			.insert(penomoran)
			.values({
				nama: 'Buku Agenda Surat Dinas',
				jenisNaskahId,
				skpdId: agendaSkpdId,
				tahun: currentYear,
				template: '{klasifikasi}/{nomor}/{kodeSkpd}/{bulanRomawi}/{tahun}',
				kodeSkpd: 'DLH',
				nomorUrut: 12,
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			})
			.returning();
		agendaPenomoranId1 = p1.id;

		const [p2] = await db
			.insert(penomoran)
			.values({
				nama: 'Buku Agenda Tanpa Template',
				jenisNaskahId: jenisNaskahNoTemplateId,
				skpdId: agendaSkpdId,
				tahun: currentYear,
				template: null,
				kodeSkpd: 'DLH',
				nomorUrut: 5,
				status: STATUS.ACTIVE,
				createdBy: adminId,
				updatedBy: adminId
			})
			.returning();
		agendaPenomoranId2 = p2.id;

		await db.insert(suratKeluar).values([
			{
				skpdId: agendaSkpdId,
				penomoranId: agendaPenomoranId1,
				klasifikasiId: klasifikasiId2,
				namaSkpd: 'SKPD TEST AGENDA SURAT KELUAR',
				tanggal: `${currentYear}-03-10`,
				noTemplate: `005/{nomor}/DLH/III/${currentYear}`,
				noUrut: 12,
				tujuan: ['Kepala Bapperida Kabupaten Lembata'],
				tembusan: ['Arsip'],
				perihal: 'Undangan Rapat Koordinasi',
				isiRingkas: 'Undangan rapat koordinasi',
				sifat: 'Penting',
				tahun: currentYear,
				keterangan: 'Arsip Umum',
				status: STATUS.REGISTERED,
				createdBy: adminId,
				updatedBy: adminId
			},
			{
				skpdId: agendaSkpdId,
				penomoranId: agendaPenomoranId2,
				klasifikasiId,
				namaSkpd: 'SKPD TEST AGENDA SURAT KELUAR',
				tanggal: `${currentYear}-03-05`,
				noTemplate: null,
				noUrut: 5,
				tujuan: ['Sekretaris Daerah'],
				tembusan: [],
				perihal: 'Laporan Berkala',
				isiRingkas: 'Laporan berkala triwulan',
				sifat: 'Biasa',
				tahun: currentYear,
				keterangan: null,
				status: STATUS.REGISTERED,
				createdBy: adminId,
				updatedBy: adminId
			},
			{
				skpdId: agendaSkpdId,
				penomoranId: agendaPenomoranId1,
				klasifikasiId,
				namaSkpd: 'SKPD TEST AGENDA SURAT KELUAR',
				tanggal: `${currentYear}-03-01`,
				noTemplate: null,
				noUrut: 0,
				tujuan: ['Draft Tujuan'],
				tembusan: [],
				perihal: 'Surat Draft Tidak Muncul',
				isiRingkas: 'Draft',
				sifat: 'Biasa',
				tahun: currentYear,
				keterangan: null,
				status: STATUS.DRAFT,
				createdBy: adminId,
				updatedBy: adminId
			}
		]);
	});

	it('should return 401 without auth', async () => {
		const res = await app.request(`/umum/surat/keluar/agenda?skpdId=${agendaSkpdId}`);
		expect(res.status).toBe(401);
	});

	it('should allow agenda for user role (list permission)', async () => {
		const res = await app.request(`/umum/surat/keluar/agenda?skpdId=${agendaSkpdId}`, {
			headers: userHeader
		});
		expect(res.status).toBe(200);
	});

	it('should return 400 when skpdId is missing or invalid', async () => {
		const resMissing = await app.request('/umum/surat/keluar/agenda', { headers: authHeader });
		expect(resMissing.status).toBe(400);

		const resInvalid = await app.request('/umum/surat/keluar/agenda?skpdId=not-a-uuid', {
			headers: authHeader
		});
		expect(resInvalid.status).toBe(400);
	});

	it('should return 400 when penomoranId is invalid', async () => {
		const res = await app.request(
			`/umum/surat/keluar/agenda?skpdId=${agendaSkpdId}&penomoranId=invalid-uuid`,
			{ headers: authHeader }
		);
		expect(res.status).toBe(400);
	});

	it('should return 400 when unknown query parameter is provided', async () => {
		const res = await app.request(
			`/umum/surat/keluar/agenda?skpdId=${agendaSkpdId}&tanggalMulai=${currentYear}-03-01`,
			{ headers: authHeader }
		);
		expect(res.status).toBe(400);
	});

	it('should return registered agenda items sorted chronologically without draft items', async () => {
		const res = await app.request(
			`/umum/surat/keluar/agenda?skpdId=${agendaSkpdId}&tahun=${currentYear}`,
			{ headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as { items: any[] };
		expect(data.items).toHaveLength(2);

		expect(data.items[0]).toMatchObject({
			nomorUrut: 5,
			nomorBerkas: 1,
			alamatPenerima: ['Sekretaris Daerah'],
			tanggal: `${currentYear}-03-05`,
			perihal: 'Laporan Berkala',
			nomorPetunjuk: null,
			nomor: '5',
			noUrut: 5,
			penomoranId: agendaPenomoranId2,
			namaPenomoran: 'Buku Agenda Tanpa Template',
			namaJenisNaskah: 'TEST_SURAT_KELUAR_NO_TPL'
		});

		expect(data.items[1]).toMatchObject({
			nomorUrut: 12,
			nomorBerkas: 2,
			alamatPenerima: ['Kepala Bapperida Kabupaten Lembata'],
			tanggal: `${currentYear}-03-10`,
			perihal: 'Undangan Rapat Koordinasi',
			nomorPetunjuk: 'Arsip Umum',
			nomor: `005/12/DLH/III/${currentYear}`,
			noUrut: 12,
			penomoranId: agendaPenomoranId1,
			namaPenomoran: 'Buku Agenda Surat Dinas',
			namaJenisNaskah: 'TEST_SURAT_KELUAR_DINAS'
		});
		expect(data.items[1].nomor).not.toContain('{nomor}');
	});

	it('should filter by single penomoranId', async () => {
		const res = await app.request(
			`/umum/surat/keluar/agenda?skpdId=${agendaSkpdId}&tahun=${currentYear}&penomoranId=${agendaPenomoranId1}`,
			{ headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as { items: any[] };
		expect(data.items).toHaveLength(1);
		expect(data.items[0].penomoranId).toBe(agendaPenomoranId1);
		expect(data.items[0].nomorUrut).toBe(12);
		expect(data.items[0].nomorBerkas).toBe(1);
	});

	it('should filter by array penomoranId', async () => {
		const res = await app.request(
			`/umum/surat/keluar/agenda?skpdId=${agendaSkpdId}&tahun=${currentYear}&penomoranId=${agendaPenomoranId1}&penomoranId=${agendaPenomoranId2}`,
			{ headers: authHeader }
		);
		expect(res.status).toBe(200);
		const data = (await res.json()) as { items: any[] };
		expect(data.items).toHaveLength(2);
	});

	it('should return empty array when no registered agenda matches', async () => {
		const resEmpty = await app.request(
			`/umum/surat/keluar/agenda?skpdId=${agendaSkpdId}&tahun=${currentYear - 1}`,
			{ headers: authHeader }
		);
		expect(resEmpty.status).toBe(200);
		const emptyData = (await resEmpty.json()) as { items: any[] };
		expect(emptyData.items).toEqual([]);
	});
});
