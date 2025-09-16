import { createMiddleware } from 'hono/factory';
import { jwtVerify } from 'jose';
import { env } from '@/config/env';

declare module 'hono' {
  interface ContextVariableMap {
    user: { sub: string; role?: string } | undefined;
  }
}

export const authMiddleware = createMiddleware(async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return c.json({ message: 'Unauthorized' }, 401);
  }
  const token = authHeader.slice('Bearer '.length);
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(env.JWT_SECRET), {
      issuer: env.JWT_ISS,
      audience: env.JWT_AUD
    });
    c.set('user', { sub: String(payload.sub), role: (payload as any).role });
    await next();
  } catch {
    return c.json({ message: 'Unauthorized' }, 401);
  }
});


