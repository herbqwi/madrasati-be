import type { Context } from 'hono';
import { pingDatabase } from '@/db/client';

export function livenessController(c: Context) {
  return c.text('ok');
}

export async function readinessController(c: Context) {
  const up = await pingDatabase();
  if (!up) return c.json({ message: 'DB not ready' }, 503);
  return c.text('ready');
}
