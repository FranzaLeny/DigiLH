import { argv, spawn } from 'bun';

const entrypoints = 'src/server-dev.ts';

const [, , ...args] = argv;

const NODE_ENV = 'development';

const strartService = spawn(['bun', '--hot', ...args, entrypoints], {
	env: { NODE_ENV },
	stderr: 'inherit',
	stdin: 'inherit',
	stdout: 'inherit'
});

await strartService.exited;
