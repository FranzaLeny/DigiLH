import { describe, expect, it } from 'bun:test';

import { numberToLocaleString, parseNumberFormat, parseRange } from '@core/utils/number';

describe('number utils', () => {
	describe('numberToLocaleString', () => {
		it('should format integer and decimal numbers using id-ID locale', () => {
			expect(numberToLocaleString(1000)).toBe('1.000');
			expect(numberToLocaleString(10.5)).toBe('10,5');
		});
	});

	describe('parseNumberFormat', () => {
		it('should return null for empty, nullish, or invalid inputs', () => {
			expect(parseNumberFormat(null)).toBeNull();
			expect(parseNumberFormat(undefined)).toBeNull();
			expect(parseNumberFormat('')).toBeNull();
			expect(parseNumberFormat('abc')).toBeNull();
			expect(parseNumberFormat('12-3')).toBeNull();
			expect(parseNumberFormat('-')).toBeNull();
			expect(parseNumberFormat('--10')).toBeNull();
			expect(parseNumberFormat('10-')).toBeNull();
		});

		it('should parse Indonesian and US mixed formats correctly', () => {
			expect(parseNumberFormat('10.000,5')).toEqual({
				value: 10000.5,
				valueString: '10.000,5',
				decimalSeparator: 'comma',
				decimalPlaces: 1
			});
			expect(parseNumberFormat('10,000.5')).toEqual({
				value: 10000.5,
				valueString: '10.000,5',
				decimalSeparator: 'dot',
				decimalPlaces: 1
			});
		});

		it('should parse comma-only formats', () => {
			expect(parseNumberFormat('10,50')).toEqual({
				value: 10.5,
				valueString: '10,50',
				decimalSeparator: 'comma',
				decimalPlaces: 2
			});
			expect(parseNumberFormat('1,000,000')).toEqual({
				value: 1000000,
				valueString: '1.000.000',
				decimalSeparator: null,
				decimalPlaces: 0
			});
		});

		it('should distinguish dot thousands separators from leading-zero 3-digit decimals', () => {
			expect(parseNumberFormat('0.125')).toEqual({
				value: 0.125,
				valueString: '0,125',
				decimalSeparator: 'dot',
				decimalPlaces: 3
			});
			expect(parseNumberFormat('-0.005')).toEqual({
				value: -0.005,
				valueString: '-0,005',
				decimalSeparator: 'dot',
				decimalPlaces: 3
			});
			expect(parseNumberFormat('10.000')).toEqual({
				value: 10000,
				valueString: '10.000',
				decimalSeparator: null,
				decimalPlaces: 0
			});
			expect(parseNumberFormat('1.000.000')).toEqual({
				value: 1000000,
				valueString: '1.000.000',
				decimalSeparator: null,
				decimalPlaces: 0
			});
			expect(parseNumberFormat('10.25')).toEqual({
				value: 10.25,
				valueString: '10,25',
				decimalSeparator: 'dot',
				decimalPlaces: 2
			});
		});

		it('should clamp decimalPlaces to 20 without throwing RangeError', () => {
			const result = parseNumberFormat('0.12345678901234567890123');
			expect(result).not.toBeNull();
			expect(result?.decimalPlaces).toBe(20);
		});
	});

	describe('parseRange', () => {
		it('should parse valid numeric ranges and reject invalid ones', () => {
			expect(parseRange('1,5 - 3,25')).toEqual({
				min: '1,5',
				max: '3,25',
				minValue: 1.5,
				maxValue: 3.25,
				range: '1,5 - 3,25',
				decimalPlaces: 2
			});
			expect(parseRange(null)).toBeNull();
			expect(parseRange('')).toBeNull();
			expect(parseRange('10')).toBeNull();
			expect(parseRange('10 - 5')).toBeNull();
			expect(parseRange('a - b')).toBeNull();
		});
	});
});
