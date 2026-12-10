import { auth } from '@core/lib/auth';
import factory from '@core/lib/hono/factory';

import { getPegawaiByUserHandler } from './auth.controller';

const route = factory.createApp();

route.get('/me/pegawai', ...getPegawaiByUserHandler);

route.on(['POST', 'GET'], '/*', async (c) => {
	return await auth.handler(c.req.raw);
});

export const authRoutes = route;
