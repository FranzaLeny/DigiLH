import { describe, expect, it } from 'bun:test';

import { UUID_REGEX, UUID_V4_REGEX, UUID_V7_REGEX } from '@core/constants/uuid';

describe('uuid constants', () => {
	const v4 = '550e8400-e29b-41d4-a716-446655440000';
	const v7 = '018f3a3d-4a1d-7a3a-a1a1-a1a1a1a1a1a1';

	it('UUID_V4_REGEX should match valid UUID v4', () => {
		const regex = new RegExp(`^${UUID_V4_REGEX}$`);
		expect(regex.test(v4)).toBe(true);
		expect(regex.test(v7)).toBe(false);
	});

	it('UUID_V7_REGEX should match valid UUID v7', () => {
		const regex = new RegExp(`^${UUID_V7_REGEX}$`);
		expect(regex.test(v7)).toBe(true);
		expect(regex.test(v4)).toBe(false);
	});

	it('UUID_REGEX should match both v4 and v7', () => {
		const regex = new RegExp(`^${UUID_REGEX}$`);
		expect(regex.test(v4)).toBe(true);
		expect(regex.test(v7)).toBe(true);
	});

	it('UUID_REGEX should not match invalid strings', () => {
		const regex = new RegExp(`^${UUID_REGEX}$`);
		expect(regex.test('not-a-uuid')).toBe(false);
		expect(regex.test('12345')).toBe(false);
	});
});
