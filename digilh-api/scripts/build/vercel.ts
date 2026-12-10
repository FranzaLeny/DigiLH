import { build } from 'bun';

console.log('Building for Bun.js target...');

const entrypoints = ['./src/server.ts'];
const outdir = './dist';

const result = await build({
	entrypoints,
	outdir,
	// treeShaking: false,
	target: 'bun',
	minify: true,
	sourcemap: 'none',
	naming: '[name].[ext]',
	drop: ['debugger', 'console']
});

if (result.success) {
	console.log('✅ Bun.js build successful: ./dist/vercel.js');
} else {
	console.error('❌ Bun.js build failed');
	for (const message of result.logs) {
		console.error(message);
	}
}
