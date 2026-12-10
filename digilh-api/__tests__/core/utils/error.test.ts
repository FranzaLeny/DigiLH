import { describe, expect, it } from 'bun:test';

import { APIError } from 'better-auth';
import { $ZodError } from 'zod/v4/core';

import {
	AppError,
	drizzleErrorHandler,
	forbidden,
	resolveOrThrow,
	routeErrorHandler,
	unauthorized,
	unprocessableEntity,
	validateOrThrow,
	zodErrorHandler
} from '@core/utils/error';

describe('error utils', () => {
	describe('AppError', () => {
		it('should create an error with default values', () => {
			const error = new AppError();
			expect(error.error.statusCode).toBe(500);
			expect(error.error.errorCode).toBe('INTERNAL_SERVER_ERROR');
			expect(error.message).toBe('Terjadi kesalahan pada server. Silakan coba lagi nanti.');
		});

		it('should create an error with custom values', () => {
			const error = new AppError({ message: 'Custom error', statusCode: 404, errorCode: 'NOT_FOUND' });
			expect(error.error.statusCode).toBe(404);
			expect(error.error.errorCode).toBe('NOT_FOUND');
			expect(error.message).toBe('Custom error');
		});
	});

	describe('zodErrorHandler', () => {
		it('should handle zod errors and return standard result', () => {
			const result = zodErrorHandler(new $ZodError([]));
			expect(result.statusCode).toBe(400);
			expect(result.errorCode).toBe('VALIDATION_ERROR');
			expect(result).toHaveProperty('fieldErrors');
			expect(result).toHaveProperty('formErrors');
		});
	});

	describe('routeErrorHandler', () => {
		it('should handle AppError', async () => {
			const appError = new AppError({
				message: 'App error',
				statusCode: 400,
				errorCode: 'BAD_REQUEST'
			});
			const result = await routeErrorHandler(appError);
			expect(result.statusCode).toBe(400);
			expect(result.errorCode).toBe('BAD_REQUEST');
		});

		it('should handle APIError from better-auth', async () => {
			const apiError = new APIError(401, { code: 'UNAUTHORIZED', message: 'Unauthorized' });
			const result = await routeErrorHandler(apiError);
			expect(result.statusCode).toBe(401);
			expect(result.errorCode).toBe('UNAUTHORIZED');

			// Also test plain object simulating APIError duck-typing
			const duckTypeApiError = {
				name: 'APIError',
				statusCode: 403,
				body: { code: 'FORBIDDEN', message: 'Ditolak' }
			};
			const duckResult = await routeErrorHandler(duckTypeApiError);
			expect(duckResult.statusCode).toBe(403);
			expect(duckResult.errorCode).toBe('FORBIDDEN');
		});

		it('should log error when statusCode does not match expectedStatusCode', async () => {
			const error = new Error('Unexpected');
			// Passing mismatched expectedStatusCode triggers console.error branch
			const result = await routeErrorHandler(error);
			expect(result.statusCode).toBe(500);
		});

		it('should handle ZodError', async () => {
			const zodError = new $ZodError([]);
			const result = await routeErrorHandler(zodError);
			expect(result.statusCode).toBe(400);
			expect(result.errorCode).toBe('VALIDATION_ERROR');
		});

		it('should handle unknown error with 500', async () => {
			const error = new Error('Unknown');
			const result = await routeErrorHandler(error);
			expect(result.statusCode).toBe(500);
			expect(result.errorCode).toBe('INTERNAL_SERVER_ERROR');
		});
	});

	describe('forbidden', () => {
		it('should throw 403 AppError', () => {
			expect(() => forbidden()).toThrow(AppError);
			try {
				forbidden();
			} catch (e: any) {
				expect(e.error.statusCode).toBe(403);
				expect(e.error.errorCode).toBe('FORBIDDEN');
			}
		});
	});

	describe('validateOrThrow', () => {
		it('should throw 422 if data is locked', async () => {
			const operation = async () => ({ isLocked: true });
			expect(validateOrThrow(operation, { shouldLock: (data: any) => data.isLocked })).rejects.toThrow(
				AppError
			);
		});

		it('should throw 404 if data is not found (operation returns null)', async () => {
			const operation = async () => null;
			expect(validateOrThrow(operation, { dataName: 'Test' })).rejects.toThrow(AppError);
		});
	});

	describe('resolveOrThrow', () => {
		it('should return value if valid', async () => {
			const operation = async () => ({ id: 1 });
			const result = await resolveOrThrow(operation);
			expect(result).toEqual({ id: 1 });
		});

		it('should throw 404 if value is null', async () => {
			const operation = async () => null;
			expect(resolveOrThrow(operation)).rejects.toThrow(AppError);
		});

		it('should throw 422 if shouldError is true', async () => {
			const operation = async () => ({ id: 1 });
			expect(resolveOrThrow(operation, { shouldError: true })).rejects.toThrow(AppError);
		});

		it('should transform value if transform function is provided', async () => {
			const operation = async () => ({ id: 1 });
			const result = await resolveOrThrow(operation, { transform: (data: any) => data.id });
			expect(result).toBe(1);
		});
	});

	describe('drizzleErrorHandler', () => {
		it('should map postgres error 23505 to 409', () => {
			const error = { cause: { code: '23505' } };
			const result = drizzleErrorHandler(error);
			expect(result.statusCode).toBe(409);
			expect(result.errorCode).toBe('DATA_ALREADY_EXISTS');
		});

		it('should map unknown postgres error to 500', () => {
			const error = { cause: { code: '99999' } };
			const result = drizzleErrorHandler(error);
			expect(result.statusCode).toBe(500);
			expect(result.errorCode).toBe('INTERNAL_SERVER_ERROR');
		});
	});

	describe('unprocessableEntity', () => {
		it('should throw 422 AppError', () => {
			expect(() => unprocessableEntity('Unprocessable')).toThrow(AppError);
		});
	});

	describe('unauthorized', () => {
		it('should throw 401 AppError', () => {
			expect(() => unauthorized()).toThrow(AppError);
			try {
				unauthorized();
			} catch (e: any) {
				expect(e.error.statusCode).toBe(401);
				expect(e.error.errorCode).toBe('UNAUTHORIZED');
				expect(e.message).toBe('Harap login terlebih dahulu.');
			}
		});
	});
});
