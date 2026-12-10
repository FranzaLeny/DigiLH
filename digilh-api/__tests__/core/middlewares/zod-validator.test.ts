import { describe, expect, it } from 'bun:test';

import { Hono } from 'hono';
import { array, config, minLength, number, strictObject, string, union } from 'zod/mini';
import { id } from 'zod/v4/locales';

config(id());

import { zValidator } from '@core/middlewares/zod-validator';

const app = new Hono();

app.onError((e: any, c) => {
	if (e?.error) {
		return c.json(e.error, e.error.statusCode);
	}
	return c.json({ error: 'INTERNAL_SERVER_ERROR', message: e.message }, 500);
});

// JSON Target
app.post('/json', zValidator('json', strictObject({ coba: string().check(minLength(1)) })), (c) =>
	c.json({ message: 'oke', data: c.req.valid('json') })
);

app.post(
	'/json-action',
	zValidator('json', strictObject({ coba: string().check(minLength(1)) }), 'Memproses Data'),
	(c) => c.json({ message: 'oke' })
);

// Query Target
app.post(
	'/query',
	zValidator(
		'query',
		union([strictObject({ coba: array(string()) }), strictObject({ coba: array(number()) })])
	),
	(c) => c.json({ message: 'oke' })
);

app.get(
	'/query-success',
	zValidator('query', strictObject({ filter: string().check(minLength(3)) })),
	(c) => c.json({ message: 'oke', data: c.req.valid('query') })
);

// Param Target
app.get(
	'/param/:id',
	zValidator('param', strictObject({ id: string().check(minLength(3)) })),
	(c) => c.json({ message: 'oke', data: c.req.valid('param') })
);

// Header Target
app.get(
	'/header',
	zValidator('header', strictObject({ 'x-custom-header': string().check(minLength(3)) })),
	(c) => c.json({ message: 'oke', data: c.req.valid('header') })
);

// Cookie Target
app.get(
	'/cookie',
	zValidator('cookie', strictObject({ 'session-token': string().check(minLength(3)) })),
	(c) => c.json({ message: 'oke', data: c.req.valid('cookie') })
);

// Form Target
app.post(
	'/form',
	zValidator('form', strictObject({ username: string().check(minLength(3)) })),
	(c) => c.json({ message: 'oke', data: c.req.valid('form') })
);

describe('zodValidator', () => {
	describe('JSON target', () => {
		it('should validate json body successfully', async () => {
			const res = await app.request('/json', {
				method: 'POST',
				body: JSON.stringify({ coba: 'test' }),
				headers: { 'Content-Type': 'application/json' }
			});
			expect(res.status).toBe(200);
			const data = await res.json();
			expect(data).toEqual({ message: 'oke', data: { coba: 'test' } });
		});

		it('should fail with INVALID_JSON_DATA when body has validation errors', async () => {
			const res = await app.request('/json', {
				method: 'POST',
				body: JSON.stringify({ coba: '' }),
				headers: { 'Content-Type': 'application/json' }
			});
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.statusCode).toBe(400);
			expect(data.errorCode).toBe('INVALID_JSON_DATA');
			expect(data.message).toBe('Data tidak valid; Pastikan Data yang Anda kirim sudah benar');
			expect(data.formErrors).toBeArrayOfSize(0);
			expect(data.fieldErrors.coba).toBeArrayOfSize(1);
			expect(data.fieldErrors.coba[0]).toBeString();
		});

		it('should handle root-level errors (non-object type error)', async () => {
			const res = await app.request('/json', {
				method: 'POST',
				body: JSON.stringify('not-an-object'),
				headers: { 'Content-Type': 'application/json' }
			});
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.statusCode).toBe(400);
			expect(data.errorCode).toBe('INVALID_JSON_DATA');
			expect(data.formErrors[0]).toContain('string');
		});

		it('should format message with custom action title when provided', async () => {
			const res = await app.request('/json-action', {
				method: 'POST',
				body: JSON.stringify({ coba: '' }),
				headers: { 'Content-Type': 'application/json' }
			});
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.message).toBe('Gagal Memproses Data; Pastikan Data yang Anda kirim sudah benar');
		});
	});

	describe('Query target', () => {
		it('should validate query parameters successfully', async () => {
			const res = await app.request('/query-success?filter=search-query');
			expect(res.status).toBe(200);
			const data = await res.json();
			expect(data).toEqual({ message: 'oke', data: { filter: 'search-query' } });
		});

		it('should validate query parameter with zod union schema', async () => {
			const res = await app.request('/query', {
				method: 'POST',
				body: JSON.stringify({}),
				headers: { 'Content-Type': 'application/json' }
			});
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.status).toBeUndefined(); // ResultError doesn't wrap standard fields unless explicitly provided
			expect(data.errorCode).toBe('INVALID_QUERY_PARAM');
			expect(data.statusCode).toBe(400);
			expect(data.formErrors).toBeArrayOfSize(1);
			expect(data.formErrors[0]).toBeString();
			expect(data.fieldErrors.coba).toBeArrayOfSize(1);
			expect(data.fieldErrors.coba[0]).toBeString();
		});

		it('should fail with INVALID_QUERY_PARAM when query parameter is too short', async () => {
			const res = await app.request('/query-success?filter=ab');
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.statusCode).toBe(400);
			expect(data.errorCode).toBe('INVALID_QUERY_PARAM');
			expect(data.fieldErrors.filter).toBeArrayOfSize(1);
		});
	});

	describe('Param target', () => {
		it('should validate path parameter successfully', async () => {
			const res = await app.request('/param/123');
			expect(res.status).toBe(200);
			const data = await res.json();
			expect(data).toEqual({ message: 'oke', data: { id: '123' } });
		});

		it('should fail with INVALID_PATH_PARAM when path parameter is invalid', async () => {
			const res = await app.request('/param/12');
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.statusCode).toBe(400);
			expect(data.errorCode).toBe('INVALID_PATH_PARAM');
			expect(data.message).toBe(
				'Data tidak valid; Pastikan Path Parameter yang Anda kirim sudah benar'
			);
			expect(data.fieldErrors.id).toBeArrayOfSize(1);
		});
	});

	describe('Header target', () => {
		it('should validate headers successfully', async () => {
			const res = await app.request('/header', { headers: { 'x-custom-header': 'abcdef' } });
			expect(res.status).toBe(200);
			const data = await res.json();
			expect(data).toEqual({ message: 'oke', data: { 'x-custom-header': 'abcdef' } });
		});

		it('should fail with INVALID_HEADER when headers are invalid or missing', async () => {
			const res = await app.request('/header', { headers: { 'x-custom-header': 'ab' } });
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.statusCode).toBe(400);
			expect(data.errorCode).toBe('INVALID_HEADER');
			expect(data.message).toBe('Data tidak valid; Pastikan Header yang Anda kirim sudah benar');
			expect(data.fieldErrors['x-custom-header']).toBeArrayOfSize(1);
		});
	});

	describe('Cookie target', () => {
		it('should validate cookies successfully', async () => {
			const res = await app.request('/cookie', { headers: { Cookie: 'session-token=secret-token' } });
			expect(res.status).toBe(200);
			const data = await res.json();
			expect(data).toEqual({ message: 'oke', data: { 'session-token': 'secret-token' } });
		});

		it('should fail with INVALID_COOKIE when cookie is invalid or missing', async () => {
			const res = await app.request('/cookie', { headers: { Cookie: 'session-token=se' } });
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.statusCode).toBe(400);
			expect(data.errorCode).toBe('INVALID_COOKIE');
			expect(data.message).toBe('Data tidak valid; Pastikan Cookie yang Anda kirim sudah benar');
			expect(data.fieldErrors['session-token']).toBeArrayOfSize(1);
		});
	});

	describe('Form target', () => {
		it('should validate urlencoded form data successfully', async () => {
			const res = await app.request('/form', {
				method: 'POST',
				body: new URLSearchParams({ username: 'testing' }),
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
			});
			expect(res.status).toBe(200);
			const data = await res.json();
			expect(data).toEqual({ message: 'oke', data: { username: 'testing' } });
		});

		it('should fail with INVALID_FORM_DATA when form data is invalid or missing', async () => {
			const res = await app.request('/form', {
				method: 'POST',
				body: new URLSearchParams({ username: 'te' }),
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
			});
			expect(res.status).toBe(400);
			const data: any = await res.json();
			expect(data.statusCode).toBe(400);
			expect(data.errorCode).toBe('INVALID_FORM_DATA');
			expect(data.message).toBe('Data tidak valid; Pastikan Form yang Anda kirim sudah benar');
			expect(data.fieldErrors.username).toBeArrayOfSize(1);
		});
	});
});
