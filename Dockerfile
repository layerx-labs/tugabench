# Results site: builds the static Next.js export, then serves it with Caddy.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/core/package.json packages/core/
COPY packages/harness/package.json packages/harness/
COPY apps/web/package.json apps/web/
RUN npm ci
COPY . .
# Railway passes service variables with these names as build args.
ARG NEXT_PUBLIC_PLAUSIBLE_CUSTOM_DOMAIN
ARG NEXT_PUBLIC_PLAUSIBLE_DOMAIN
ARG NEXT_PUBLIC_PLAUSIBLE_ENABLED
ARG NEXT_PUBLIC_PLAUSIBLE_TRACK_LOCALHOST
ARG NEXT_PUBLIC_SITE_URL
RUN npm run build:web

FROM caddy:2.10-alpine
COPY --from=build /app/apps/web/out /srv
COPY deploy/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
CMD ["/entrypoint.sh"]
