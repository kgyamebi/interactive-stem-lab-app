#!/bin/sh
set -eu

port="${PORT:-80}"
if [ "$port" != "80" ]; then
  sed -i "s/^Listen 80$/Listen ${port}/" /etc/apache2/ports.conf
  sed -i "s/<VirtualHost \*:80>/<VirtualHost *:${port}>/" /etc/apache2/sites-available/000-default.conf
fi

attempt=0
until php -r 'try { new PDO("mysql:host=".getenv("DB_HOST").";port=".getenv("DB_PORT").";dbname=".getenv("DB_NAME"), getenv("DB_USER"), getenv("DB_PASSWORD")); } catch (Throwable $e) { exit(1); }'; do
  attempt=$((attempt + 1))
  if [ "$attempt" -gt 30 ]; then
    echo "Database did not become ready." >&2
    exit 1
  fi
  sleep 2
done

php /var/www/html/scripts/setup-db.php
php /var/www/html/scripts/seed-admin.php
exec apache2-foreground
