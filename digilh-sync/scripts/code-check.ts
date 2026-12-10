// @ts-nocheck
const runStep = async (name: string, command: string[]) => {
	console.log(`\n🚀 Pelaksanaan: ${name}...`);
	// @ts-expect-error
	const proc = Bun.spawn(command, { stderr: 'inherit', stdin: 'inherit', stdout: 'inherit' });

	const exitCode = await proc.exited;

	if (exitCode !== 0) {
		console.error(`❌ ${name} gagal dengan kode: ${exitCode}`);
	} else {
		console.log(`✅ ${name} berhasil!`);
	}
	return exitCode;
};

// 1. Lint & Format (Biome)
const [lintFormat, typeCheck] = await Promise.all([
	runStep('Lint & Format', ['bunx', 'biome', 'check', '--write']),
	runStep('Type Check', ['bun', 'tsc', '--noEmit'])
]);

if (lintFormat !== 0 || typeCheck !== 0) {
	if (lintFormat !== 0) console.error('\n❌ Lint & Format gagal!');
	if (typeCheck !== 0) console.error('\n❌ Type Check gagal!');
	process.exit(1);
}

console.log('\n✨ Semua pemeriksaan berhasil!');
process.exit(0);
