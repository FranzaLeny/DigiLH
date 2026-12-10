import { spawnSync } from 'bun';

console.log('Compiling to standalone executable (Bun)...');

const result = spawnSync(
	['bun', 'build', './src/server-bun.ts', '--compile', '--minify', '--outfile', './dist/server-app'],
	{ stdout: 'inherit', stderr: 'inherit' }
);

if (result.success) {
	console.log('✅ Compilation successful: ./dist/server-app');
} else {
	console.error('❌ Compilation failed');
}
