# Web app image. Build from the repository root, which holds the npm
# workspace and its lockfile:  docker build -f frontend/Dockerfile .
FROM node:20.18.3-alpine AS base
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci -w frontend --ignore-scripts
COPY frontend frontend
WORKDIR /app/frontend

# Development: the Vite server, reachable from the host.
FROM base AS dev
EXPOSE 5173
CMD ["npx", "vite", "--host", "0.0.0.0"]

FROM base AS build
# Empty: the app calls /api/v1 on its own origin, which nginx proxies.
ARG VITE_API_URL=
ARG VITE_BASE_PATH=/
RUN npx vite build

# Production: nginx serves the build and passes /api to the API.
FROM nginx:1.27.4-alpine AS production
ENV API_UPSTREAM=api:3000
COPY frontend/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
