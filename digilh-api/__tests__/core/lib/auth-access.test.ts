import { describe, expect, it } from 'bun:test';

import { adminRoles, getRoleAccess, roles, statements } from '@core/lib/auth-access';

describe('auth-access lib', () => {
	describe('getRoleAccess', () => {
		it('should return false if no userRole', () => {
			expect(getRoleAccess(null)).toEqual({ hasPermission: false });
			expect(getRoleAccess('')).toEqual({ hasPermission: false });
		});

		it('should return true if no permission specified', () => {
			expect(getRoleAccess('user')).toEqual({ hasPermission: true });
		});

		it('should return true if admin has permission', () => {
			const result = getRoleAccess('admin', { skpd: ['create'] });
			expect(result.hasPermission).toBe(true);
		});

		it('should return false if user lacks permission', () => {
			const result = getRoleAccess('user', { skpd: ['create'] });
			expect(result.hasPermission).toBe(false);
		});

		it('should return true if user has list permission', () => {
			const result = getRoleAccess('user', { skpd: ['list'] });
			expect(result.hasPermission).toBe(true);
		});

		it('should handle multi-role strings with or without spaces', () => {
			// Assuming admin_pengaduan can update pengaduan
			expect(getRoleAccess('user,admin_pengaduan', { pengaduan: ['update'] }).hasPermission).toBe(
				true
			);
			expect(getRoleAccess('user, admin_pengaduan', { pengaduan: ['update'] }).hasPermission).toBe(
				true
			);
		});

		it('should return false for unknown roles', () => {
			expect(getRoleAccess('ghost', { skpd: ['list'] }).hasPermission).toBe(false);
		});
	});

	it('adminRoles should be "admin"', () => {
		expect(adminRoles).toBe('admin');
	});

	it('statements should have required resource keys', () => {
		expect(statements).toHaveProperty('skpd');
		expect(statements).toHaveProperty('pegawai');
		expect(statements).toHaveProperty('pengaduan');
	});

	it('roles should contain predefined roles', () => {
		expect(roles).toHaveProperty('admin');
		expect(roles).toHaveProperty('user');
		expect(roles).toHaveProperty('pegawai');
	});
});
