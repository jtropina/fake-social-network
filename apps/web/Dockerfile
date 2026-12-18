# syntax=docker/dockerfile:1
# Production image of apps/web. Build from the repository root:
#   docker build -f apps/web/Dockerfile -t fake-social-network-web .

FROM node:26.15.1-trixie-slim@sha256:733cc443cf6497f7bbaa3e522c0367f36a806b53713eae68cbc28bfbc5e8849b AS base
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS build
WORKDIR /repo
# Node.js 26 ships without Corepack. HUSKY=0 skips Git hooks: there is no .git.
ENV HUSKY=0
RUN npm install --global pnpm@12.29.0
# Dependencies first, so that the layer is reused until the lock file changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm --filter web build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
# The build script puts public and .next/static into the standalone output,
# next to the server code and traced dependencies.
COPY --from=build /repo/apps/web/.next/standalone ./
# The server writes only its cache. The rest stays owned by root.
RUN mkdir -p apps/web/.next/cache && chown node:node apps/web/.next/cache
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
