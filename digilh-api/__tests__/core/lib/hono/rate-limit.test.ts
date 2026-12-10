import { afterEach, describe, expect, it, spyOn } from 'bun:test';

import { getRateLimit, getRateLimitKey, getRateLimitMessage } from '@core/lib/hono/rate-limit';
import * as envUtils from '@core/utils/env';

describe('rate-limit utils', () => {
	afterEach(() => {
		// @ts-ignore
		envUtils.isTestEnv.mockRestore?.();
	});

	describe('getRateLimit', () => {
		it('should return 1000 if isTestEnv is true', () => {
			spyOn(envUtils, 'isTestEnv').mockReturnValue(true);
			const mockContext = { req: { path: '/', method: 'GET' } } as any;
			expect(getRateLimit(mockContext)).toBe(1000);
		});

		// it('should return 5 for auth strict routes', () => {
		// 	spyOn(envUtils, 'isTestEnv').mockReturnValue(false);
		// 	const mockContext = { req: { path: '/auth/sign-in', method: 'POST' } } as any;
		// 	expect(getRateLimit(mockContext)).toBe(5);
		// });

		it('should return 5 for public submission POST routes', () => {
			spyOn(envUtils, 'isTestEnv').mockReturnValue(false);
			const mockContext = { req: { path: '/layanan/pengaduan', method: 'POST' } } as any;
			expect(getRateLimit(mockContext)).toBe(5);
		});

		it('should NOT return 5 for public submission GET routes', () => {
			spyOn(envUtils, 'isTestEnv').mockReturnValue(false);
			const mockContext = { req: { path: '/layanan/pengaduan', method: 'GET' } } as any;
			expect(getRateLimit(mockContext)).toBe(120);
		});

		it('should return 100 for docs routes', () => {
			spyOn(envUtils, 'isTestEnv').mockReturnValue(false);
			const mockContext = { req: { path: '/docs/api', method: 'GET' } } as any;
			expect(getRateLimit(mockContext)).toBe(100);
		});

		it('should return 4000 for sipd-sync routes', () => {
			spyOn(envUtils, 'isTestEnv').mockReturnValue(false);
			const mockContext = { req: { path: '/sipd-sync/status', method: 'GET' } } as any;
			expect(getRateLimit(mockContext)).toBe(4000);
		});

		it('should return 120 as default', () => {
			spyOn(envUtils, 'isTestEnv').mockReturnValue(false);
			const mockContext = { req: { path: '/other', method: 'GET' } } as any;
			expect(getRateLimit(mockContext)).toBe(120);
		});
	});

	describe('getRateLimitKey', () => {
		it('should generate key using ip and path', () => {
			const mockContext = {
				req: {
					path: '/api/test',
					header: (name: string) => (name === 'x-forwarded-for' ? '1.2.3.4' : undefined)
				}
			} as any;
			expect(getRateLimitKey(mockContext)).toBe('1.2.3.4-/api/test');
		});

		it('should fallback to anon if x-forwarded-for is missing', () => {
			const mockContext = { req: { path: '/api/test', header: () => undefined } } as any;
			expect(getRateLimitKey(mockContext)).toBe('anon-/api/test');
		});
	});

	describe('getRateLimitMessage', () => {
		it('should return standard error response', () => {
			const result = getRateLimitMessage();
			expect(result).toHaveProperty('errorCode', 'TOO_MANY_REQUESTS');
			expect(result).toHaveProperty('message');
		});
	});
});
