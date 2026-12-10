import { describe, expect, it } from 'bun:test';

import { STATUS, STATUS_BY_VALUE, STATUS_KEYS, STATUS_VALUES } from '@core/constants/status';

describe('status constants', () => {
	it('STATUS should have correct keys and values', () => {
		expect(STATUS.ACTIVE).toBe(10);
		expect(STATUS.DELETED).toBe(-100);
		expect(STATUS.LOCKED).toBe(200);
	});

	it('STATUS_BY_VALUE should correctly map values to keys', () => {
		expect(STATUS_BY_VALUE[10]).toBe('ACTIVE');
		expect(STATUS_BY_VALUE[-100]).toBe('DELETED');
		expect(STATUS_BY_VALUE[200]).toBe('LOCKED');
	});

	it('STATUS_KEYS should contain all status keys', () => {
		expect(STATUS_KEYS).toContain('ACTIVE');
		expect(STATUS_KEYS).toContain('DELETED');
		expect(STATUS_KEYS).toContain('LOCKED');
		expect(STATUS_KEYS.length).toBe(13);
	});

	it('STATUS_VALUES should contain all status values', () => {
		expect(STATUS_VALUES).toContain(10);
		expect(STATUS_VALUES).toContain(-100);
		expect(STATUS_VALUES).toContain(200);
		expect(STATUS_VALUES.length).toBe(13);
	});

	it('all STATUS values should be unique', () => {
		const values = Object.values(STATUS);
		const uniqueValues = new Set(values);
		expect(uniqueValues.size).toBe(values.length);
	});
});
