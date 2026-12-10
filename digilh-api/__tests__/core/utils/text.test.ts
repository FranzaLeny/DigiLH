import { describe, expect, it } from 'bun:test';

import {
	getInitials,
	snakeToTitleCase,
	toProperCase,
	toRoman,
	toSlug,
	toTitleCase
} from '@core/utils/text';

describe('text utils', () => {
	describe('toProperCase', () => {
		it('should capitalize first letter of each word', () => {
			expect(toProperCase('hello world')).toBe('Hello World');
			expect(toProperCase('hEllO wORlD')).toBe('HEllO WORlD'); // it doesn't force lower case by default
		});
		it('should force lowercase first when forceLowerCase=true', () => {
			expect(toProperCase('HELLO WORLD', true)).toBe('Hello World');
		});
		it('should return empty string for empty input', () => {
			expect(toProperCase('')).toBe('');
		});
	});

	describe('snakeToTitleCase', () => {
		it('should convert snake_case to Title Case', () => {
			expect(snakeToTitleCase('hello_world')).toBe('Hello World');
			expect(snakeToTitleCase('hello-world')).toBe('Hello World');
		});
		it('should return empty string for undefined or empty input', () => {
			expect(snakeToTitleCase(undefined)).toBe('');
			expect(snakeToTitleCase('')).toBe('');
		});
	});

	describe('toTitleCase', () => {
		it('should capitalize first letter of sentences', () => {
			expect(toTitleCase('hello world. how are you?')).toBe('Hello world. How are you?');
		});
		it('should force lowercase first when forceLowerCase=true', () => {
			expect(toTitleCase('HELLO WORLD. HOW ARE YOU?', true)).toBe('Hello world. How are you?');
		});
	});

	describe('toSlug', () => {
		it('should convert string to slug', () => {
			expect(toSlug('Hello World!')).toBe('hello-world');
			expect(toSlug('  Hello   World  ')).toBe('hello-world');
		});
	});

	describe('toRoman', () => {
		it('should return roman numeral for valid month', () => {
			expect(toRoman(1)).toBe('I');
			expect(toRoman(6)).toBe('VI');
			expect(toRoman(12)).toBe('XII');
		});
		it('should return empty string for invalid month', () => {
			expect(toRoman(0)).toBe('');
			expect(toRoman(13)).toBe('');
		});
	});

	describe('getInitials', () => {
		it('should return initials of a sentence', () => {
			expect(getInitials('Dinas Lingkungan Hidup')).toBe('DLH');
			expect(getInitials('Hello')).toBe('H');
			expect(getInitials('')).toBe('');
		});
	});
});
