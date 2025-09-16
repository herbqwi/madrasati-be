import { Hono } from 'hono';
import { authMiddleware } from '@/middleware/auth';
import { meController } from '@/controllers/secure';

export const secure = new Hono();

secure.get('/me', authMiddleware, (c) => meController(c));


