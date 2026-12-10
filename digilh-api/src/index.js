import { Hono } from 'hono';
import { logger } from 'hono/logger';

import server from '../dist/server.js';
import openApiDoc from '../docs/openapi.json';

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

app.get('/openapi.json', (c) => c.json(openApiDoc));

app.get('/', (c) => {
	return c.html(`
<!doctype html>
<html>
  <head>
    <title>API Reference</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body>
    <!-- Arahkan data-url ke lokasi file openapi.json Anda -->
    <script
      id="api-reference"
      data-url="/openapi.json"></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
  </body>
</html>
`);
});

app.route('/', server);

export default app;
