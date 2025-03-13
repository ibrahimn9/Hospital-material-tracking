# API image. Build from the repository root, which holds the npm workspace
# and its lockfile:  docker build -f backend/Dockerfile --target production .
FROM node:20.18.3-alpine AS base
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/

# Development: every dependency, restarted by nodemon when a file changes.
FROM base AS dev
RUN npm ci -w backend --ignore-scripts
COPY backend backend
WORKDIR /app/backend
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM base AS production-deps
RUN npm ci -w backend --omit=dev --ignore-scripts

# Production: runtime dependencies only, as the unprivileged node user.
FROM node:20.18.3-alpine AS production
ENV NODE_ENV=production
WORKDIR /app
COPY --from=production-deps /app/node_modules node_modules
COPY --chown=node:node backend backend
WORKDIR /app/backend
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s \
  CMD wget -qO- http://127.0.0.1:${PORT:-3000}/api/v1/health || exit 1
# Applies the pending migrations, then serves.
CMD ["sh", "-c", "node scripts/migrate.js && exec node index.js"]
