import { Hono } from 'hono';
import { logger } from 'hono/logger';

import server from '../dist/server.js';

const app = new Hono();

app.use(logger());
app.get('/:filename{favicon.(ico|png|svg)}', (c) => {
	return c.html(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
            <text 
                x="50" 
                y="50" 
                font-size="100" 
                fill="#34D59A" 
                font-family="sans-serif"
                font-weight="bold"
                text-anchor="middle" 
                dominant-baseline="central"
            >
                Fx
            </text>
        </svg>`,
		200,
		{ 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=604800' }
	);
});

app.get('/', async (c) => {
	const isBun = typeof Bun !== 'undefined';
	const isEdge = typeof EdgeRuntime !== 'undefined';
	const isDeno = typeof Deno !== 'undefined';
	return c.json({
		runtime: { isBun, isEdge, isDeno },
		nodeEnv: process.env.NODE_ENV,
		timezone: process.env.TZ,
		versions: {
			bun: isBun ? Bun.version : null,
			node: typeof process !== 'undefined' ? process.versions?.node : null,
			v8: typeof process !== 'undefined' ? process.versions?.v8 : null
		},
		vercelRegion: process.env.VERCEL_REGION || 'local',
		arch: typeof process !== 'undefined' ? process.arch : null,
		platform: typeof process !== 'undefined' ? process.platform : null
	});
});

app.route('/', server);

export default app;
