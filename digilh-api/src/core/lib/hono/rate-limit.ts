import type { Context } from 'hono';
import { rateLimiter } from 'hono-rate-limiter';

import { isTestEnv } from '@core/utils/env';

export const getRateLimit = (c: Context) => {
	if (isTestEnv()) return 1000;
	const path = c.req.path;
	const method = c.req.method;

	const publicSubmissionRoutes = ['/layanan/pengaduan'];
	if (method === 'POST' && publicSubmissionRoutes.some((route) => path.startsWith(route))) {
		return 5;
	}

	if (path.includes('/docs')) {
		return 100;
	}
	if (path.includes('/sipd-sync')) {
		return 4000;
	}

	return 120;
};

export const getRateLimitKey = (c: Context) => {
	const forwarded = c.req.header('x-forwarded-for');
	const ip =
		(forwarded ? forwarded.split(',')[0].trim() : null) ??
		c.req.header('x-real-ip') ??
		c.req.header('cf-connecting-ip') ??
		'anon';
	const path = c.req.path;
	return `${ip}-${path}`;
};

export const getRateLimitMessage = () => {
	return {
		error: 'TOO_MANY_REQUESTS',
		errorCode: 'TOO_MANY_REQUESTS',
		message: 'Terlalu banyak permintaan. Silahkan coba lagi dalam beberapa menit.'
	};
};

export const globalRateLimiter = rateLimiter({
	windowMs: 60_000,
	limit: getRateLimit,
	keyGenerator: getRateLimitKey,
	standardHeaders: true,
	message: getRateLimitMessage
});
