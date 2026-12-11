import { spawn, write } from 'bun';

import { betterAuth } from 'better-auth';
import { openAPI } from 'better-auth/plugins';

import { authOptions } from '../../src/core/lib/auth';
export const auth = betterAuth({ ...authOptions, plugins: [...authOptions.plugins, openAPI()] });

const openAPISchema = await auth.api.generateOpenAPISchema().catch((e) => {
	console.log('Error generating OpenAPI schema:', e);
	process.exit(1);
});

// Update Info
openAPISchema.info = {
	title: 'DigiLH Auth API',
	description: 'Authentication and user management API for DigiLH',
	version: '1.0.0'
};

const AUTH_DESCRIPTIONS: Record<string, { summary: string; description: string }> = {
	'/auth/sign-in/email': {
		summary: 'Sign In via Email',
		description: 'Authenticate using email and password to start a new session.'
	},
	'/auth/sign-in/username': {
		summary: 'Sign In via Username',
		description: 'Authenticate using username and password to start a new session.'
	},
	'/auth/sign-out': {
		summary: 'Sign Out',
		description: 'Terminate the current user session and invalidate the session token.'
	},
	'/auth/session': {
		summary: 'Get Active Session',
		description: 'Retrieve details of the currently active session and user profile.'
	},
	'/auth/admin/list-users': {
		summary: 'List Users',
		description: 'Retrieve a paginated list of all registered users (Admin only).'
	},
	'/auth/admin/ban-user': {
		summary: 'Ban User',
		description: 'Place a ban on a specific user to prevent them from logging in (Admin only).'
	},
	'/auth/admin/unban-user': {
		summary: 'Unban User',
		description: 'Remove a ban from a user, allowing them to log in again (Admin only).'
	},
	'/auth/admin/set-role': {
		summary: 'Set User Role',
		description: 'Update the administrative role of a specific user (Admin only).'
	},
	'/auth/admin/create-user': {
		summary: 'Create User',
		description: 'Create a new user account with specified details (Admin only).'
	},
	'/auth/admin/get-user': {
		summary: 'Get User',
		description: 'Retrieve detailed information about a specific user (Admin only).'
	},
	'/auth/admin/update-user': {
		summary: 'Update User',
		description: 'Modify information for a specific user account (Admin only).'
	},
	'/auth/admin/remove-user': {
		summary: 'Remove User',
		description: 'Permanently delete a user account and all associated data (Admin only).'
	},
	'/auth/admin/set-user-password': {
		summary: 'Set User Password',
		description: "Forcefully update a specific user's password (Admin only)."
	},
	'/auth/admin/has-permission': {
		summary: 'Check User Permission',
		description: 'Verify if a specific user has the required permissions for an action (Admin only).'
	},
	'/auth/admin/impersonate-user': {
		summary: 'Impersonate User',
		description: 'Start a session as a specific user for troubleshooting or support (Admin only).'
	},
	'/auth/admin/stop-impersonating': {
		summary: 'Stop Impersonating',
		description: 'End the current impersonation session and return to admin session (Admin only).'
	},
	'/auth/admin/list-user-sessions': {
		summary: 'List User Sessions',
		description: 'Retrieve all active sessions for a specific user (Admin only).'
	},
	'/auth/admin/revoke-user-session': {
		summary: 'Revoke User Session',
		description: 'Invalidate a specific session for a chosen user (Admin only).'
	},
	'/auth/admin/revoke-user-sessions': {
		summary: 'Revoke All User Sessions',
		description: 'Invalidate all active sessions for a specific user (Admin only).'
	},
	'/auth/change-password': {
		summary: 'Change Password',
		description: 'Update the password for the currently authenticated user.'
	},
	'/auth/update-user': {
		summary: 'Update User Data',
		description: 'Modify account information for the currently authenticated user.'
	},
	'/auth/delete-user': {
		summary: 'Delete Own Account',
		description: 'Permanently delete the currently authenticated user account.'
	},
	'/auth/get-session': {
		summary: 'Current Session',
		description: 'Retrieve details of the active session, including user data and session expiry.'
	},
	'/auth/is-username-available': {
		summary: 'Check Username',
		description: 'Verify if a specific username is available for a new account or update.'
	},
	'/auth/list-sessions': {
		summary: 'List Active Sessions',
		description: 'Retrieve all active sessions associated with the current user.'
	},
	'/auth/revoke-session': {
		summary: 'Revoke Specific Session',
		description: 'Invalidate a specific session token for the current user.'
	},
	'/auth/update-session': {
		summary: 'Update Session',
		description: 'Refresh or update metadata associated with the current session.'
	},
	'/auth/reset-password': {
		summary: 'Reset Password Request',
		description: 'Initiate a password reset flow by providing the user email.'
	},
	'/auth/reset-password/{token}': {
		summary: 'Confirm Password Reset',
		description: 'Set a new password using a valid reset token.'
	},
	'/auth/callback/{id}': {
		summary: 'Auth Provider Callback',
		description: 'Handle authentication callback from external OAuth providers.'
	}
};

// Add prefix and update tags in operations
const prefix = auth.options.basePath || '/auth';
const prefixedPaths: Record<string, any> = {};
const tags = new Map<string, string>();

if (openAPISchema.paths) {
	for (const [path, value] of Object.entries(openAPISchema.paths)) {
		const newPath = path.startsWith('/') ? `${prefix}${path}` : `${prefix}/${path}`;
		const isSign = path.includes('sign');

		// Map tags in each operation (get, post, etc.)
		const methods = ['get', 'post', 'put', 'delete', 'patch'];
		for (const method of methods) {
			if ((value as any)[method]) {
				const op = (value as any)[method];
				if (op.tags) {
					op.tags = op.tags.map((tag: string) => {
						if (tag === 'Admin') {
							const newTag = 'Auth (Admin)';
							tags.set(tag, newTag);
							return newTag;
						}
						if (isSign) {
							const newTag = 'Auth  (Sign)';
							tags.set('Sign', newTag);
							return newTag;
						}
						return 'Auth (Default)';
					});
				}

				// Apply predefined summary and description
				const predefined = AUTH_DESCRIPTIONS[newPath];
				if (predefined) {
					op.summary = predefined.summary;
					op.description = predefined.description;
				}
			}
		}

		prefixedPaths[newPath] = value;
	}
	openAPISchema.paths = prefixedPaths;
}

// Update global tags definition
if (tags.size > 0) {
	const existingTags: any[] = [];

	for (const [tag, newTag] of tags) {
		if (tag === 'Admin') {
			existingTags.push({
				name: newTag,
				description: 'Endpoints for managing authentication from Better Auth (Admin Plugin)'
			});
		}
		if (tag === 'Username') {
			existingTags.push({
				name: newTag,
				description: 'Endpoints for managing authentication from Better Auth (Username Plugin)'
			});
		}
		if (tag === 'Sign') {
			existingTags.push({
				name: newTag,
				description: 'Endpoints for sign-in and sign-out operations'
			});
		}
	}

	// Add Default tag if not present
	if (!existingTags.find((t) => t.name === 'Auth (Default)')) {
		existingTags.push({ name: 'Auth (Default)', description: 'Default authentication endpoints' });
	}

	openAPISchema.tags = existingTags.sort((a, b) => a.name.localeCompare(b.name));
}

// Add example for sign-in/email
const signInEmailPath = `${prefix}/sign-in/email`;
if (openAPISchema.paths[signInEmailPath]?.post?.requestBody?.content?.['application/json']) {
	// @ts-expect-error
	openAPISchema.paths[signInEmailPath].post.requestBody.content['application/json'].example = {
		email: 'fxil@dlh.com',
		password: 'password',
		callbackURL: '',
		rememberMe: true
	};
}

// Add example for sign-in/username
const signInUsernamePath = `${prefix}/sign-in/username`;
if (openAPISchema.paths[signInUsernamePath]?.post?.requestBody?.content?.['application/json']) {
	// @ts-expect-error
	openAPISchema.paths[signInUsernamePath].post.requestBody.content['application/json'].example = {
		username: 'fxil',
		password: 'password',
		callbackURL: '',
		rememberMe: true
	};
}

const jsonString = JSON.stringify(openAPISchema, null, 2);
const targetPath = './public/api-json/sistem/auth/better-auth.json';

await write(targetPath, jsonString);

const proc = spawn(['bunx', 'biome', 'format', '--write', targetPath], {
	stdout: 'inherit',
	stdin: 'inherit',
	stderr: 'inherit'
});

const exitCode = await proc.exited;

if (exitCode !== 0) {
	console.error(`❌ Command failed: bunx biome format --write ${targetPath}`);
	process.exit(exitCode);
}

console.info('OpenAPI schema generated successfully with prefix:', prefix);
