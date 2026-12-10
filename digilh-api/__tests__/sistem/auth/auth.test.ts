import { beforeAll, describe, expect, it } from 'bun:test';

import { eq } from 'drizzle-orm';

import { STATUS } from '@core/constants/status';
import { auth } from '@core/lib/auth';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import app from '@/routes';

const TEST_EMAIL = 'test_user_auth@example.com';
const TEST_PASSWORD = 'password123';

const TEST_ME_NIP = '198505202010011099';
const TEST_ME_EMAIL = 'me_pegawai_test@example.com';
const TEST_ME_NAME = 'Me Pegawai Tester';

let authToken = '';
let authMeToken = '';
let userWithoutPegawaiToken = '';
let testSkpdId: string;

beforeAll(async () => {
	// Seed a test user
	await auth.api.signUpEmail({
		body: { email: TEST_EMAIL, password: TEST_PASSWORD, name: 'Test Auth User' },
		asResponse: false
	});

	// Seed a test user without linked pegawai
	await auth.api.signUpEmail({
		body: { email: 'no_pegawai@example.com', password: TEST_PASSWORD, name: 'No Pegawai User' },
		asResponse: false
	});

	// Sign in to get token for user without linked pegawai
	const resNoPegawai = await app.request('/auth/sign-in/email', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email: 'no_pegawai@example.com', password: TEST_PASSWORD })
	});
	const dataNoPegawai = (await resNoPegawai.json()) as any;
	userWithoutPegawaiToken = dataNoPegawai.token;

	// Fetch a user ID for createdBy/updatedBy fields in pegawai seeds (can be the no_pegawai user)
	const seedUser = await db.query.user.findFirst({
		where: eq(user.email, 'no_pegawai@example.com')
	});
	if (!seedUser) throw new Error('Seeded user not found');
	const adminUserId = seedUser.id;

	// Seed Pangkat Golongan
	await db
		.insert(pangkatGolongan)
		.values({
			kode: 'ME_PG_TEST',
			pangkat: 'Penata Muda',
			golongan: 'III/a',
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Seed SKPD
	const skpdResult = await db
		.insert(skpd)
		.values({
			kode: 'ME_SKPD_TEST',
			nama: 'Dinas LH Test Me',
			isSkpd: 1,
			status: STATUS.ACTIVE,
			createdBy: adminUserId,
			updatedBy: adminUserId
		})
		.returning();
	testSkpdId = skpdResult[0].id;

	// Seed Pegawai with the same NIP as the test user's username
	await db
		.insert(pegawai)
		.values({
			instansi: 'Pemerintah Kota Test',
			jenisPegawai: 'PNS',
			jenisKelamin: 'L',
			nama: 'Test Pegawai Me',
			namaTanpaGelar: 'Test Pegawai Me',
			nip: TEST_ME_NIP,
			tempatLahir: 'Jakarta',
			tanggalLahir: '1985-05-20',
			skpdId: testSkpdId,
			namaSkpd: 'Dinas LH Test Me',
			status: STATUS.ACTIVE,
			kodePangkatGolongan: 'ME_PG_TEST',
			jabatan: 'Pranata Komputer',
			isTtd: 0,
			createdBy: adminUserId,
			updatedBy: adminUserId
		});

	// Create user with username/NIP
	await auth.api.signUpEmail({
		body: {
			email: TEST_ME_EMAIL,
			password: TEST_PASSWORD,
			name: TEST_ME_NAME,
			username: TEST_ME_NIP
		},
		asResponse: false
	});

	// Sign in the pegawai user via username to get the token
	const resMe = await app.request('/auth/sign-in/username', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ username: TEST_ME_NIP, password: TEST_PASSWORD })
	});
	const dataMe = (await resMe.json()) as any;
	authMeToken = dataMe.token;
});

describe('POST /auth/sign-in/email', () => {
	it('should successfully sign in with correct credentials', async () => {
		const res = await app.request('/auth/sign-in/email', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD })
		});

		expect(res.status).toBe(200);

		const data = (await res.json()) as any;
		expect(data).toHaveProperty('user');
		expect(data.user.email).toBe(TEST_EMAIL);

		expect(data).toHaveProperty('token');
		authToken = data.token;
	});

	it('should fail sign in with wrong password', async () => {
		const res = await app.request('/auth/sign-in/email', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email: TEST_EMAIL, password: 'wrong_password' })
		});

		expect(res.status).toBe(401);
	});
});

describe('GET /auth/get-session', () => {
	it('should retrieve current session when authenticated', async () => {
		const res = await app.request('/auth/get-session', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` }
		});

		expect(res.status).toBe(200);

		const data = (await res.json()) as any;
		expect(data).toHaveProperty('session');
		expect(data).toHaveProperty('user');
		expect(data.user.email).toBe(TEST_EMAIL);
	});

	it('should fail retrieving session without valid token', async () => {
		const res = await app.request('/auth/get-session', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json', Authorization: 'Bearer invalid_token' }
		});

		if (res.status === 200) {
			const data = await res.json();
			expect(data).toBeNull();
		} else {
			expect(res.status).toBe(401);
		}
	});
});

describe('POST /auth/sign-out', () => {
	it('should successfully sign out', async () => {
		const res = await app.request('/auth/sign-out', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` }
		});

		expect(res.status).toBe(200);

		// Validate session is cleared by attempting to get it again
		const checkRes = await app.request('/auth/get-session', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` }
		});

		if (checkRes.status === 200) {
			const data = await checkRes.json();
			expect(data).toBeNull();
		} else {
			expect(checkRes.status).toBe(401);
		}
	});
});

describe('GET /auth/me/pegawai', () => {
	it('should fail without auth', async () => {
		const res = await app.request('/auth/me/pegawai', { method: 'GET' });
		expect(res.status).toBe(401);
	});

	it('should return pegawai data for authenticated user', async () => {
		const res = await app.request('/auth/me/pegawai', {
			method: 'GET',
			headers: { Authorization: `Bearer ${authMeToken}` }
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('id');
		expect(data.nip).toBe(TEST_ME_NIP);
		expect(data.nama).toBe('Test Pegawai Me');
		expect(data.status).toBe(STATUS.ACTIVE);
	});

	it('should include relations in response', async () => {
		const res = await app.request('/auth/me/pegawai', {
			method: 'GET',
			headers: { Authorization: `Bearer ${authMeToken}` }
		});

		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data).toHaveProperty('pangkatGolongan');
		expect(data).toHaveProperty('skpd');
		expect(data.pangkatGolongan).toHaveProperty('kode');
		expect(data.skpd).toHaveProperty('nama');
	});

	it('should return null for user without linked pegawai', async () => {
		const res = await app.request('/auth/me/pegawai', {
			method: 'GET',
			headers: { Authorization: `Bearer ${userWithoutPegawaiToken}` }
		});
		const data = (await res.json()) as any;
		expect(res.status).toBe(200);
		expect(data).toBeNull();
	});
});
