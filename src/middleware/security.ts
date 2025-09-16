import { secureHeaders } from 'hono/secure-headers';
import { cors } from 'hono/cors';
import type { Hono } from 'hono';
import { env } from '@/config/env';

function simpleRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return async (c: any, next: any) => {
    const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || c.req.raw.headers.get('host') || 'unknown';
    const now = Date.now();
    const entry = hits.get(ip);
    if (!entry || now > entry.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (entry.count >= limit) {
      return c.json({ message: 'Too Many Requests' }, 429);
    }
    entry.count += 1;
    return next();
  };
}

export function registerSecurity(app: Hono) {
  app.use('*', secureHeaders());
  const origins = env.CORS_ORIGIN.split(',').map(o => o.trim());
  app.use('*', cors({
    origin: (origin) => {
      if (!origin) return origins[0];
      return origins.includes(origin) ? origin : origins[0];
    },
    credentials: true,
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With', 'x-trpc-source'],
    exposeHeaders: ['Content-Length', 'Content-Type'],
    maxAge: 600
  }));
  app.use('*', simpleRateLimiter(100, 60_000));
}


