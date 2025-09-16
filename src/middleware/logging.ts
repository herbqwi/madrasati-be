import { logger } from '@/lib/logger';
import { requestId } from 'hono/request-id';
import { logger as honoLogger } from 'hono/logger';
import type { Hono } from 'hono';

export function registerLogging(app: Hono) {
  app.use('*', requestId());
  app.use('*', honoLogger((str, ...rest) => logger.info({ rest }, str)));
  app.onError((err, c) => {
    const id = c.get('requestId');
    logger.error({ err, requestId: id }, 'Unhandled error');
    return c.json({ message: 'Internal Server Error', requestId: id }, 500);
  });
}


