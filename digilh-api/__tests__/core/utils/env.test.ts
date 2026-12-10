import { afterEach, describe, expect, it } from 'bun:test';

import { isDevelopmentEnv, isTestEnv } from '@core/utils/env';

describe('env utils', () => {
	const originalEnv = process.env.NODE_ENV;

	afterEach(() => {
		process.env.NODE_ENV = originalEnv;
	});

	it('isTestEnv should return true when NODE_ENV is test', () => {
		process.env.NODE_ENV = 'test';
		expect(isTestEnv()).toBe(true);
	});

	it('isTestEnv should return false when NODE_ENV is not test', () => {
		process.env.NODE_ENV = 'development';
		expect(isTestEnv()).toBe(false);
	});

	it('isDevelopmentEnv should return true when NODE_ENV is development', () => {
		process.env.NODE_ENV = 'development';
		expect(isDevelopmentEnv()).toBe(true);
	});

	it('isDevelopmentEnv should return false when NODE_ENV is not development', () => {
		process.env.NODE_ENV = 'production';
		expect(isDevelopmentEnv()).toBe(false);
	});
});
