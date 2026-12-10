import { serve } from 'bun';

import { Scalar } from '@scalar/hono-api-reference';
import { Hono } from 'hono';

import openApiDoc from '../docs/openapi.json';
import routes from './server';

const envPort = Number(process.env.PORT || process.env.port);
const envHostname = '0.0.0.0';

const app = new Hono();

app.get('/doc', (c) => c.json(openApiDoc));
app.get('/api/doc', (c) => c.json(openApiDoc));

app.get(
	'/',
	Scalar({ url: '/api/doc', pageTitle: 'DigiLH API', theme: 'bluePlanet', isEditable: true })
);

app.route('/', routes);

const server = serve({
	fetch: app.fetch,
	port: Number.isSafeInteger(envPort) ? envPort : 3001,
	hostname: envHostname,
	idleTimeout: 255
});

console.info(`Server running on ${server?.url.toString()}`);
