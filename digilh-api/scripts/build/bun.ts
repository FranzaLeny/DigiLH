import { build } from 'bun';

console.log('Building for Bun.js target...');

const result = await build({
	entrypoints: ['./src/server-bun.ts'],
	outdir: './dist/bun',
	target: 'bun',
	minify: false,
	sourcemap: 'none',
	naming: '[name].[ext]'
});

if (result.success) {
	console.log('✅ Bun.js build successful: ./dist/bun/server-bun.js');
} else {
	console.error('❌ Bun.js build failed');
	for (const message of result.logs) {
		console.error(message);
	}
}
