import { eq } from 'drizzle-orm';

import { auth } from '@core/lib/auth';
import { db } from '@core/lib/db';
import { user } from '@modules/sistem/auth/auth.schema';
import app from '@/routes';

const ADMIN_EMAIL = 'admin_counter_test@example.com';
const ADMIN_PASSWORD = 'password123';

interface AuthSignIned {
	redirect: boolean;
	token: string;
	url: string;
	user: User;
}

interface User {
	name: string;
	email: string;
	emailVerified: boolean;
	image: null;
	createdAt: string;
	updatedAt: string;
	role: string;
	banned: boolean;
	banReason: null;
	banExpires: null;
	username: string;
	displayUsername: string;
	id: string;
}

let adminSignIned: AuthSignIned;
const userSignIned: AuthSignIned[] = [];

export const getAuthAdminHeader = async () => {
	if (adminSignIned) {
		return { Authorization: `Bearer ${adminSignIned.token}`, 'Content-Type': 'application/json' };
	}

	// 1. Ensure test user exists (using programmatic API like auth.test.ts)
	try {
		await auth.api.signUpEmail({
			body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD, name: 'Counter Admin' },
			asResponse: false
		});
	} catch {
		// Ignore if already exists
	}

	// 2. Explicitly ensure role is 'admin' for Counter tests
	const existingUser = await db.query.user.findFirst({ where: eq(user.email, ADMIN_EMAIL) });
	if (existingUser && existingUser.role !== 'admin') {
		await db.update(user).set({ role: 'admin' }).where(eq(user.id, existingUser.id));
	}

	// 3. Sign in to get token
	const res = await app.request('/auth/sign-in/email', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
	});

	if (res.status !== 200) {
		const text = await res.text();
		throw new Error(`Auth sign-in failed: ${res.status} - ${text}`);
	}

	const data = (await res.json()) as any;
	if (!data.token) {
		throw new Error('Token not found in auth response');
	}
	adminSignIned = data;
	return { Authorization: `Bearer ${data.token}`, 'Content-Type': 'application/json' };
};

export const getSignedAdminUser = async () => {
	if (adminSignIned && adminSignIned.user.role === 'admin') {
		return {
			header: { Authorization: `Bearer ${adminSignIned.token}`, 'Content-Type': 'application/json' },
			user: adminSignIned.user
		};
	}

	// 1. Ensure test user exists (using programmatic API like auth.test.ts)
	try {
		await auth.api.signUpEmail({
			body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD, name: 'Counter Admin' },
			asResponse: false
		});
	} catch {
		// Ignore if already exists
	}

	// 2. Explicitly ensure role is 'admin' for Counter tests
	const existingUser = await db.query.user.findFirst({ where: eq(user.email, ADMIN_EMAIL) });
	if (existingUser && existingUser.role !== 'admin') {
		await db.update(user).set({ role: 'admin' }).where(eq(user.id, existingUser.id));
	}

	// 3. Sign in to get token
	const res = await app.request('/auth/sign-in/email', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD })
	});

	if (res.status !== 200) {
		const text = await res.text();
		throw new Error(`Auth sign-in failed: ${res.status} - ${text}`);
	}

	const data = (await res.json()) as any;
	if (!data.token) {
		throw new Error('Token not found in auth response');
	}
	adminSignIned = data;
	return {
		header: { Authorization: `Bearer ${data.token}`, 'Content-Type': 'application/json' },
		user: data.user as User
	};
};

export const getAuthUserHeaderByUsername = async (options: {
	username: string;
	password: string;
	email: string;
	name: string;
	role?: string;
}) => {
	const { username, password, email, name, role } = options;
	const userFinded = userSignIned.find(
		(user) => user.user.username === username || user.user.email === email
	);
	const hasRole = role ? userFinded?.user.role === role : true;
	if (userFinded && hasRole) {
		return { Authorization: `Bearer ${userFinded.token}`, 'Content-Type': 'application/json' };
	}

	// 1. Ensure user exists with username
	try {
		await auth.api.signUpEmail({ body: { email, password, name, username }, asResponse: false });
	} catch {
		// Ignore if already exists
	}

	// 2. Set role if specified
	if (role) {
		const existingUser = await db.query.user.findFirst({ where: eq(user.email, email) });
		if (existingUser && existingUser.role !== role) {
			await db.update(user).set({ role }).where(eq(user.id, existingUser.id));
		}
	}

	// 3. Sign in via username
	const res = await app.request('/auth/sign-in/username', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ username, password })
	});

	if (res.status !== 200) {
		const text = await res.text();
		throw new Error(`Auth sign-in via username failed: ${res.status} - ${text}`);
	}

	const data = (await res.json()) as any;
	if (!data.token) {
		throw new Error('Token not found in auth response');
	}
	userSignIned.push(data);
	return { Authorization: `Bearer ${data.token}`, 'Content-Type': 'application/json' };
};

export const getSignedUserRole = async (options: {
	username: string;
	password: string;
	email: string;
	name: string;
	role: string;
}) => {
	const { username, password, email, name, role } = options;
	const userFinded = userSignIned.find((user) =>
		user.user.role.split(',').some((r) => r.trim() === role)
	);
	if (userFinded) {
		return {
			header: { Authorization: `Bearer ${userFinded.token}`, 'Content-Type': 'application/json' },
			user: userFinded.user as User
		};
	}

	// 1. Ensure user exists with username
	try {
		await auth.api.signUpEmail({ body: { email, password, name, username }, asResponse: false });
	} catch {
		// Ignore if already exists
	}

	// 2. Set role if specified
	if (role) {
		const existingUser = await db.query.user.findFirst({ where: eq(user.email, email) });
		if (existingUser && existingUser.role !== role) {
			await db.update(user).set({ role }).where(eq(user.id, existingUser.id));
		}
	}

	// 3. Sign in via username
	const res = await app.request('/auth/sign-in/username', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ username, password })
	});

	if (res.status !== 200) {
		const text = await res.text();
		throw new Error(`Auth sign-in via username failed: ${res.status} - ${text}`);
	}

	const data = (await res.json()) as any;
	if (!data.token) {
		throw new Error('Token not found in auth response');
	}
	userSignIned.push(data);
	return {
		header: { Authorization: `Bearer ${data.token}`, 'Content-Type': 'application/json' },
		user: data.user as User
	};
};
