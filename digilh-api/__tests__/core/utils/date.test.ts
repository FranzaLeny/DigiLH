import { describe, expect, it } from 'bun:test';

import { formatDate, getCurrentYear } from '@core/utils/date';

describe('date utils', () => {
	it('getCurrentYear should return current year as a number', () => {
		const year = getCurrentYear();
		expect(typeof year).toBe('number');
		expect(year).toBeGreaterThanOrEqual(2024);
		expect(year).toBeLessThanOrEqual(2100);
	});

	it('formatDate should format valid date or return empty string for invalid date', () => {
		expect(formatDate('2026-06-05')).toContain('2026');
		expect(formatDate('invalid-date')).toBe('');
	});
});
