export type LoginByUsernamePayload = { username: string; password: string; rememberMe?: boolean };
export type LoginByEmailPayload = { email: string; password: string; rememberMe?: boolean };
export type LoginResponse = { redirect: boolean; token: string; url: string; user: User };

export type ResponseGetSession = { session: Session; user: User };

interface User {
	name: string;
	email: string;
	emailVerified: boolean;
	image: string | null;
	createdAt: string;
	updatedAt: string;
	role: string;
	banned: boolean;
	banReason: string | null;
	banExpires: string | null;
	username: string;
	displayUsername: string | null;
	id: string;
}

interface Session {
	expiresAt: string;
	token: string;
	createdAt: string;
	updatedAt: string;
	ipAddress: string;
	userAgent: string;
	userId: string;
	impersonatedBy: null;
	id: string;
}

export type SignOutResponse = { success: boolean };
