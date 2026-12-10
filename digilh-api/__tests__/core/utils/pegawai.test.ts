import { describe, expect, test } from 'bun:test';

import { eselonToString, romanToInt, sortPangkat } from '@/core/utils/pegawai';

describe('Helper Functions Test Suite', () => {
	describe('romanToInt', () => {
		test('harus mengonversi angka romawi ke integer dengan benar', () => {
			expect(romanToInt('I')).toBe(1);
			expect(romanToInt('IV')).toBe(4);
			expect(romanToInt('IX')).toBe(9);
			expect(romanToInt('X')).toBe(10);
			expect(romanToInt('C')).toBe(100);
		});

		test('harus mengembalikan 0 jika input null atau empty string', () => {
			expect(romanToInt(null)).toBe(0);
			expect(romanToInt('')).toBe(0);
		});
	});

	describe('sortPangkat', () => {
		test('harus mengurutkan golongan dengan benar (abjad)', () => {
			const a = { golongan: 'III', ruang: 'a' };
			const b = { golongan: 'IV', ruang: 'a' };
			// Karena IV > III, sortPangkat harus mengembalikan nilai positif
			expect(sortPangkat(a, b)).toBeLessThan(0);
		});

		test('harus mengurutkan ruang jika golongan sama', () => {
			const a = { golongan: 'IV', ruang: 'a' };
			const b = { golongan: 'IV', ruang: 'b' };
			// a (1) - b (2) = -1 (negatif)
			expect(sortPangkat(a, b)).toBeLessThan(0);
		});

		test('harus menangani null golongan (Nulls Last)', () => {
			const a = { golongan: 'IV', ruang: 'a' };
			const b = { golongan: null, ruang: 'a' };
			// b dianggap '0', maka a > b (positif)
			expect(sortPangkat(a, b)).toBeGreaterThan(0);
		});
	});

	describe('eselonToString', () => {
		test('harus mengembalikan string yang tepat untuk angka 1-4', () => {
			expect(eselonToString(1)).toBe('Eselon I');
			expect(eselonToString(2)).toBe('Eselon II');
			expect(eselonToString(3)).toBe('Eselon III');
			expect(eselonToString(4)).toBe('Eselon IV');
		});

		test('harus mengembalikan string kosong untuk angka di luar 1-4 atau null', () => {
			expect(eselonToString(0)).toBe('');
			expect(eselonToString(null)).toBe('');
			expect(eselonToString(99)).toBe('');
		});
	});
});
