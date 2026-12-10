import { describe, expect, it } from 'bun:test';

import { parseUserAgent } from '@core/utils/ua-parser';

describe('ua-parser utils', () => {
	it('should parse Chrome on Windows', () => {
		const ua =
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
		expect(parseUserAgent(ua)).toEqual({ browser: 'Chrome', os: 'Windows', device: 'Desktop' });
	});

	it('should parse Safari on macOS', () => {
		const ua =
			'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15';
		expect(parseUserAgent(ua)).toEqual({ browser: 'Safari', os: 'macOS', device: 'Desktop' });
	});

	it('should parse Firefox on Linux', () => {
		const ua = 'Mozilla/5.0 (X11; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0';
		expect(parseUserAgent(ua)).toEqual({ browser: 'Firefox', os: 'Linux', device: 'Desktop' });
	});

	it('should parse Edge on Windows', () => {
		const ua =
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0';
		expect(parseUserAgent(ua)).toEqual({ browser: 'Edge', os: 'Windows', device: 'Desktop' });
	});

	it('should parse Opera on Windows', () => {
		const ua =
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 OPR/105.0.0.0';
		expect(parseUserAgent(ua)).toEqual({ browser: 'Opera', os: 'Windows', device: 'Desktop' });
	});

	it('should parse Brave browser', () => {
		const ua =
			'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Brave/120.0.0.0';
		expect(parseUserAgent(ua)).toEqual({ browser: 'Brave', os: 'Windows', device: 'Desktop' });
	});

	it('should parse Chrome on Android (Mobile)', () => {
		const ua =
			'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
		expect(parseUserAgent(ua)).toEqual({ browser: 'Chrome', os: 'Android', device: 'Mobile' });
	});

	it('should parse Safari on iPhone (Mobile)', () => {
		const ua =
			'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1';
		expect(parseUserAgent(ua)).toEqual({ browser: 'Safari', os: 'iOS', device: 'Mobile' });
	});

	it('should return unknown for empty or unknown input', () => {
		expect(parseUserAgent('')).toEqual({ browser: 'Unknown', os: 'Unknown', device: 'Unknown' });
		expect(parseUserAgent('unknown')).toEqual({
			browser: 'Unknown',
			os: 'Unknown',
			device: 'Unknown'
		});
	});
});
