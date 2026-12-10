import { Hono } from 'hono';
import { logger } from 'hono/logger';

import { globalRateLimiter } from './core/lib/hono/rate-limit';
import routes from './routes';

const app = new Hono();

app.use(globalRateLimiter);
app.use(logger());

app.route('/', routes);

export default app;
