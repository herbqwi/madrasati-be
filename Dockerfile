FROM oven/bun:1 as base
WORKDIR /app
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile
COPY . .
ENV NODE_ENV=production
RUN bunx drizzle-kit generate --config=drizzle.config.ts || true
EXPOSE 4000
CMD ["bun", "run", "start"]


