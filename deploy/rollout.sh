#!/bin/sh
# Sample zero-downtime rollout. Run on a host that already has the previous
# release behind a load balancer. Schema changes in this project are additive.
set -eu

ROOT="${1:-/var/www/stemlab}"
cd "$ROOT"

php scripts/setup-db.php

if command -v systemctl >/dev/null 2>&1; then
  systemctl reload php8.3-fpm || systemctl reload php-fpm || true
fi

HEALTH_URL="${APP_URL:-https://stemlab.example}/health.php"
BODY="$(curl -fsS "$HEALTH_URL")"
printf '%s\n' "$BODY" | grep -q '"database":"ok"'
echo "Health check passed. Shift the load balancer to this release."
echo "Rollback: point the balancer at the previous release directory and reload PHP-FPM."
