import { spawn } from 'bun';

const entrypoints = 'src/index.js';

const strartService = spawn(['bun', entrypoints], {
	env: { PORT: '5000', NODE_ENV: 'production' },
	stderr: 'inherit',
	stdin: 'inherit',
	stdout: 'inherit'
});

await strartService.exited;
