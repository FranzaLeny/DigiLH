import { describe, expect, it } from 'bun:test';

import { OffsetSchema } from '@/core/validators/zod';

describe('pagination validator', () => {
	it('should use default values for empty input', () => {
		const result = OffsetSchema.parse({});
		expect(result).toEqual({ page: 1, limit: 10 });
	});

	it('should accept valid page and limit', () => {
		const result = OffsetSchema.parse({ page: 2, limit: 50 });
		expect(result).toEqual({ page: 2, limit: 50 });
	});

	it('should coerce strings to numbers', () => {
		const result = OffsetSchema.parse({ page: '3', limit: '100' });
		expect(result).toEqual({ page: 3, limit: 100 });
	});

	it('should fail if limit exceeds 1000', () => {
		const result = OffsetSchema.safeParse({ limit: 1001 });
		expect(result.success).toBe(false);
	});

	it('should fail if page or limit is non-positive', () => {
		expect(OffsetSchema.safeParse({ page: 0 }).success).toBe(false);
		expect(OffsetSchema.safeParse({ limit: -1 }).success).toBe(false);
	});

	it('should accept valid search string', () => {
		const result = OffsetSchema.parse({ search: 'hello' });
		expect(result.search).toBe('hello');
	});

	it('should fail if search is empty after trim', () => {
		expect(OffsetSchema.safeParse({ search: '   ' }).success).toBe(false);
	});

	it('should accept valid sort string or array', () => {
		expect(OffsetSchema.parse({ sort: 'name' }).sort).toBe('name');
		expect(OffsetSchema.parse({ sort: ['name', 'asc'] }).sort).toEqual(['name', 'asc']);
	});

	it('should fail if sort array has less than 2 items', () => {
		expect(OffsetSchema.safeParse({ sort: ['name'] }).success).toBe(false);
	});

	it('should fail if extra fields are provided (strictObject)', () => {
		expect(OffsetSchema.safeParse({ extra: 'field' }).success).toBe(false);
	});
});
