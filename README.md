# Madrasati Backend (Bun + Hono + PostgreSQL + Drizzle + tRPC)

## Quick start

1. Copy `.env.example` to `.env` and fill values.
2. Start dev stack:

```bash
docker compose up -d db
bun install
bun run dev
```

3. Generate/apply migrations:

```bash
bunx drizzle-kit generate --config=drizzle.config.ts
bunx drizzle-kit up --config=drizzle.config.ts
```

4. Create a user (dev):

```bash
curl -X POST http://localhost:4000/auth/dev-sign-up \
  -H 'content-type: application/json' \
  -d '{"citizenshipId":"123456789","password":"password","role":"admin"}'
```

5. Sign in:

```bash
curl -X POST http://localhost:4000/auth/sign-in \
  -H 'content-type: application/json' \
  -d '{"citizenshipId":"123456789","password":"password","rememberMe":true}'
```

## Scripts

- dev: start server with hot reload
- start: start server
- migrate:generate: generate SQL from schema
- migrate:push: apply migrations
- migrate:studio: open drizzle studio
- test: run tests

## Endpoints

- GET /healthz → liveness
- GET /readyz → readiness (DB ping)
- POST /auth/sign-in → returns `{ accessToken }`
- tRPC: /trpc


