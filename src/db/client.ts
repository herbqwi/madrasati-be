import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import { env } from '@/config/env';

export const pg = postgres(env.POSTGRES_URL, {
  max: 10,
  prepare: false
});

export const db = drizzle(pg, { schema });

export async function pingDatabase(): Promise<boolean> {
  try {
    await pg`select 1`;
    return true;
  } catch {
    return false;
  }
}


