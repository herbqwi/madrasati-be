import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  PUBLIC_URL: z.string().url().default('http://localhost:4000'),

  POSTGRES_URL: z
    .string()
    .url()
    .default('postgres://postgres:postgres@localhost:5432/madrasati'),

  JWT_ISS: z.string().min(1).default('madrasati'),
  JWT_AUD: z.string().min(1).default('madrasati-fe'),
  JWT_SECRET: z
    .string()
    .min(32)
    .default('dev-secret-change-dev-secret-change-1234'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REMEMBER_EXPIRES_IN: z.string().default('7d'),

  CORS_ORIGIN: z.string().default('http://localhost:5173,http://localhost:3000')
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = (() => {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
    process.exit(1);
  }
  return parsed.data;
})();


