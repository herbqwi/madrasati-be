import type { Context } from 'hono';

export function meController(c: Context) {
  const user = c.get('user');
  return c.json({ user });
}
