# The site for the server. Passwords and keys are never part of it: they are given when it starts.
FROM node:24.24.0-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS build
RUN npm install --global pnpm@12.29.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN mkdir -p public
# The public address is written into the pages, so it must be known now.
ARG NEXT_PUBLIC_SERVER_URL
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL BUILD_STANDALONE=true
RUN test -n "$NEXT_PUBLIC_SERVER_URL" || (echo "Set NEXT_PUBLIC_SERVER_URL as a build variable" && exit 1)
RUN pnpm build

FROM base
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# Uploaded photos. Both folders must be permanent storage on the server.
RUN mkdir -p public/media storage/review-photos .next/cache && chown -R node:node public/media storage .next/cache
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=10s --start-period=60s --retries=5 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/next/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
