import { spawn } from 'bun';

const [_bun, _script, ...args] = process.argv;

const _showHelp = () => {
	console.info(`
📦 My Openapi Tool

Usage:
  bun openapi <command>

Commands:
  auth           Generate auth openapi
  generate       Generate auth openapi and merge openapi
  merge          Merge openapi

Examples:
  bun openapi auth
  bun openapi generate
  bun openapi merge
  bun openapi
`);
};

const run = async (...cmd: string[]) => {
	console.info(`   ▶ ${cmd.join(' ')}\n`);
	const proc = spawn(cmd, { stdout: 'inherit', stderr: 'inherit', stdin: 'inherit' });

	const exitCode = await proc.exited;

	if (exitCode !== 0) {
		console.error(`❌ Command failed: ${cmd.join(' ')}`);
		process.exit(exitCode);
	}
};
const [command] = args;

switch (command) {
	case 'auth':
		await run('bun', 'run', 'scripts/openapi/generate-auth.ts');

		break;
	case 'merge':
		await run('bun', 'run', 'scripts/openapi/merge.ts');
		break;
	case 'help':
	case '-h':
		_showHelp();
		break;
	default:
		await run('bun', 'run', 'scripts/openapi/generate-auth.ts');
		run('bun', 'run', 'scripts/openapi/merge.ts');
}
