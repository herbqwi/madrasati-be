import { Hono } from 'hono';
import { env } from '@/config/env';
import { registerSecurity } from '@/middleware/security';
import { registerLogging } from '@/middleware/logging';
import { health } from '@/routes/health';
import { auth } from '@/routes/auth';
import { serve } from 'bun';
import { logger } from '@/lib/logger';
import { appRouter } from '@/trpc/router';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { createContext } from '@/trpc/context';
import { secure } from '@/routes/secure';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { drizzle } from 'drizzle-orm/postgres-js';
import { pg } from '@/db/client';

if (env.NODE_ENV !== 'production') {
  (async () => {
    try {
      const mDb = drizzle(pg);
      await migrate(mDb, { migrationsFolder: './drizzle' });
      logger.info('Migrations applied');
    } catch (e) {
      logger.warn({ err: e }, 'Migration step skipped or failed');
    }
  })();
}

const app = new Hono();

registerLogging(app);
registerSecurity(app);

app.route('/', health);
app.route('/', auth);
app.route('/secure', secure);

app.use('/trpc/*', (c) =>
  fetchRequestHandler({
    endpoint: '/trpc',
    router: appRouter,
    req: c.req.raw,
    createContext: ({ req }) => createContext({ req })
  })
);

app.notFound((c) => c.json({ message: 'Not Found' }, 404));

const server = {
  fetch: app.fetch,
  port: env.PORT
};

logger.info({ port: env.PORT }, 'Starting server');
serve(server);


