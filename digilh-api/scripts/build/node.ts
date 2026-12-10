import { build } from 'bun';

console.log('Building for Node.js target...');

const packages = [
	'@hono/node-server',
	'better-auth',
	'dotenv',
	'drizzle-orm',
	'hono',
	'hono-rate-limiter',
	'postgres',
	'zod'
];

const result = await build({
	entrypoints: ['./src/server-node.ts'],
	outdir: './dist/node',
	target: 'node',
	minify: true,
	sourcemap: 'none',
	naming: '[name].[ext]',
	// external: packages,
	optimizeImports: packages
});

if (result.success) {
	console.log('✅ Node.js build successful: ./dist/node/server-node.js');
} else {
	console.error('❌ Node.js build failed');
	for (const message of result.logs) {
		console.error(message);
	}
}
