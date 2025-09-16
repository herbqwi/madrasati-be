import { Hono } from 'hono';
import { livenessController, readinessController } from '@/controllers/health';

export const health = new Hono();

health.get('/healthz', (c) => livenessController(c));
health.get('/readyz', (c) => readinessController(c));


