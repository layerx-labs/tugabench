# Results site: builds the static Next.js export, then serves it with Caddy.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/core/package.json packages/core/
COPY packages/harness/package.json packages/harness/
COPY apps/web/package.json apps/web/
RUN npm ci
COPY . .
RUN npm run build:web

FROM caddy:2.10-alpine
COPY --from=build /app/apps/web/out /srv
COPY deploy/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
CMD ["/entrypoint.sh"]
