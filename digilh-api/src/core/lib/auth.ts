import { apiKey } from '@better-auth/api-key';
import { expo } from '@better-auth/expo';
import { type BetterAuthOptions, betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin as adminPlugin, bearer, emailOTP, username } from 'better-auth/plugins';

import * as schema from '@modules/schema';

import { ac, adminRoles, roles } from './auth-access';
import { db } from './db';
import { sendVerificationOTP } from './resend';

const disabledPaths = [
	'/change-email',
	'/verify-email',

	'/account-info',
	'/account/link',
	'/account/set-password',
	'/account/unlink',
	'/callback/{id}',
	'/delete-user/callback',
	'/delete-user',
	'/error',
	'/forget-password',
	'/get-access-token',
	'/link-social',
	'/list-accounts',
	'/ok',
	'/refresh-token',
	'/request-password-reset',
	'/reset-password/{token}',
	'/revoke-other-sessions',
	'/revoke-sessions',
	'/send-verification-email',
	'/sign-in/social',
	'/sign-up/email',
	'/unlink-account',
	'/verify-password'
];

const trustedOrigins = (process?.env?.TRUSTED_ORIGINS?.split(',') ?? [])
	.map((v) => v.trim())
	.filter(Boolean);

const options = {
	onAPIError: { throw: true },
	rateLimit: {
		window: 60,
		max: 120,
		storage: 'database',
		customRules: {
			'/revoke-session': false,
			'/admin/*': false,
			'/sign-in/*': { window: 60, max: 2 },
			'/sign-up/*': { window: 60 * 30, max: 5 },
			'/change-password': { window: 60 * 30, max: 5 },
			'/email-otp/*': { window: 60 * 30, max: 5 }
		}
	},
	basePath: '/auth',
	logger: { disabled: process.env.NODE_ENV !== 'development', disableColors: false },
	user: {
		changeEmail: { enabled: false },
		additionalFields: { searchName: { type: 'string', required: false, input: false } }
	},
	database: drizzleAdapter(db, { provider: 'pg', schema }),
	advanced: {
		database: { generateId: 'uuid', defaultFindManyLimit: 100 },
		defaultCookieAttributes: {
			secure: process.env.NODE_ENV === 'production',
			httpOnly: true,
			sameSite: 'lax',
			domain: process?.env?.BETTER_AUTH_DOMAIN
		},
		cookies: { session_token: { name: process?.env?.SESSION_TOKEN_NAME } },
		cookiePrefix: 'DigiLH'
	},
	disabledPaths,
	emailAndPassword: { enabled: true },

	session: {
		expiresIn: 60 * 60 * 4,
		updateAge: 60 * 60 * 1,
		cookieCache: { enabled: true, maxAge: 5 * 60 },
		preserveSessionInDatabase: true,
		storeSessionInDatabase: true,
		deferSessionRefresh: false
	},

	trustedOrigins: async (req) => {
		const origin = req?.headers?.get('origin');
		if (origin && process.env.NODE_ENV !== 'production' && !trustedOrigins.includes(origin)) {
			return [...trustedOrigins, origin];
		}
		return [...trustedOrigins];
	},

	plugins: [
		bearer(),

		adminPlugin({ ac, adminRoles, defaultRole: 'user', roles: roles }),
		username(),
		emailOTP({
			changeEmail: { enabled: true, verifyCurrentEmail: false },
			sendVerificationOTP: sendVerificationOTP,
			disableSignUp: true,
			overrideDefaultEmailVerification: true
		}),
		apiKey([
			// {
			// 	enableMetadata: true,
			// 	enableSessionForAPIKeys: true,
			// 	configId: 'digilh',
			// 	defaultPrefix: 'adm_',
			// 	rateLimit: { enabled: false }
			// 	// permissions: { defaultPermissions: apiKeyStatments }
			// },
			{
				enableMetadata: true,
				enableSessionForAPIKeys: true,
				defaultPrefix: 'usr_',
				configId: 'digilh',
				rateLimit: { enabled: true, maxRequests: 1000, timeWindow: 1000 * 60 * 60 }
			}
		]),
		// apiKey([
		// 	{
		// 		enableMetadata: true,
		// 		enableSessionForAPIKeys: true,
		// 		configId: 'digilh',
		// 		defaultPrefix: 'sipd_',
		// 		rateLimit: { enabled: false },
		// 		permissions: { defaultPermissions: apiKeyStatments }
		// 	}
		// ]),
		expo()
	]
} satisfies BetterAuthOptions;

export const authOptions = options;
export const auth = betterAuth({ ...options });
export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
