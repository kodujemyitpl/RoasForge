FROM node:20-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* tsconfig.base.json vitest.config.ts ./
COPY packages ./packages
COPY apps ./apps
RUN pnpm install --frozen-lockfile=false
RUN pnpm --filter @roasforge/core build \
 && pnpm --filter @roasforge/adapters build \
 && pnpm --filter @roasforge/stores build \
 && pnpm --filter @roasforge/cli build \
 && pnpm --filter @roasforge/mcp-server build \
 && pnpm --filter @roasforge/dashboard build

FROM node:20-bookworm-slim AS runtime
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app
ENV NODE_ENV=production
ENV ROASFORGE_DB_PATH=/app/data/roasforge.sqlite
COPY --from=build /app /app
RUN mkdir -p /app/data
EXPOSE 4173
CMD ["sh", "-c", "pnpm --filter @roasforge/cli exec node dist/bin.js demo && pnpm --filter @roasforge/dashboard preview"]
