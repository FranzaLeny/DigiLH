import { describe, expect, it } from 'bun:test';

import app from '@/routes';
import server from '@/server';

describe('GET /server-time', () => {
	it('should return server time', async () => {
		const res = await app.request('/server-time', { method: 'GET' });
		expect(res.status).toBe(200);
		const now = new Date();
		const data: any = await res.json();
		expect(data).toHaveProperty('time');
		const diff = now.getTime() - new Date(data.time).getTime();
		expect(diff).toBeLessThan(10000);
	});

	it('should serve routes through src/server entry', async () => {
		const res = await server.request('/server-time', { method: 'GET' });
		expect(res.status).toBe(200);
		const data: any = await res.json();
		expect(data).toHaveProperty('time');
	});
});

describe('Global Routing & CORS', () => {
	it('should allow CORS for configured TRUSTED_ORIGINS', async () => {
		const trusted = (process.env.TRUSTED_ORIGINS?.split(',') ?? [])
			.map((v) => v.trim())
			.filter(Boolean);
		if (trusted.length > 0) {
			const res = await app.request('/server-time', {
				method: 'GET',
				headers: { Origin: trusted[0] }
			});
			expect(res.status).toBe(200);
			expect(res.headers.get('Access-Control-Allow-Origin')).toBe(trusted[0]);
		}
	});

	it('should allow localhost and 127.0.0.1 origins in non-production', async () => {
		for (const origin of ['http://localhost:3000', 'http://127.0.0.1:3000']) {
			const res = await app.request('/server-time', { method: 'GET', headers: { Origin: origin } });
			expect(res.status).toBe(200);
			expect(res.headers.get('Access-Control-Allow-Origin')).toBe(origin);
		}
	});

	it('should reject invalid or untrusted origins in CORS', async () => {
		for (const origin of ['not-a-valid-url', 'https://untrusted.example.com']) {
			const res = await app.request('/server-time', { method: 'GET', headers: { Origin: origin } });
			expect(res.status).toBe(200);
			expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
		}
	});

	it('should reject localhost origin when NODE_ENV is production', async () => {
		const prevEnv = process.env.NODE_ENV;
		process.env.NODE_ENV = 'production';
		try {
			const res = await app.request('/server-time', {
				method: 'GET',
				headers: { Origin: 'http://localhost:9999' }
			});
			expect(res.status).toBe(200);
			expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
		} finally {
			process.env.NODE_ENV = prevEnv;
		}
	});

	it('should return 404 NOT_FOUND for unknown routes', async () => {
		const res = await app.request('/rute-tidak-ditemukan-sama-sekali', { method: 'GET' });
		expect(res.status).toBe(404);
		const data: any = await res.json();
		expect(data.error).toBe('NOT_FOUND');
		expect(data.message).toBeDefined();
	});
});
