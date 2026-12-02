#!/bin/sh
# Writes the Caddyfile at start so the port and the optional password come from the environment.
# Railway sets PORT. Set SITE_PASSWORD (and optionally SITE_USER, default "tugabench") to put the
# whole site behind HTTP basic auth until launch.
# The site lives under /tugabench (layerx.xyz proxies that prefix here); anything outside it
# redirects into it, so the bare Railway URL and old links still work.
set -eu
PORT="${PORT:-8080}"
AUTH=""
NOINDEX=""
if [ -n "${SITE_PASSWORD:-}" ]; then
  HASH="$(caddy hash-password --plaintext "$SITE_PASSWORD")"
  AUTH="basic_auth {
    ${SITE_USER:-tugabench} $HASH
  }"
  NOINDEX='header X-Robots-Tag "noindex"'
fi
cat > /etc/caddy/Caddyfile <<CADDY
{
  admin off
}
:$PORT {
  $AUTH
  root * /srv
  encode zstd gzip
  $NOINDEX
  @outside not path /tugabench /tugabench/*
  redir @outside /tugabench{uri} 302
  # URLs have no trailing slash (/tugabench/compare is compare.html in the export).
  try_files {path}.html {path} {path}/index.html
  file_server {
    disable_canonical_uris
  }
  handle_errors {
    rewrite * /tugabench/404.html
    file_server
  }
}
CADDY
exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
