#!/bin/sh
# Restore one encrypted dump. For point-in-time recovery, replay binlogs after this.
# Example: mysqlbinlog --start-datetime="2026-11-29 18:00:00" mysql-bin.000123 | mysql ...
set -eu

FILE="${1:?Usage: scripts/restore.sh path/to/stemlab-YYYYMMDDTHHMMSSZ.sql.enc}"
: "${DB_HOST:?}"
: "${DB_USER:?}"
: "${DB_PASSWORD:?}"
: "${DB_NAME:?}"
: "${BACKUP_PASSPHRASE:?}"

CNF="$(mktemp)"
umask 077
cat > "$CNF" <<EOF
[client]
host=$DB_HOST
port=${DB_PORT:-3306}
user=$DB_USER
password=$DB_PASSWORD
EOF

openssl enc -d -aes-256-cbc -pbkdf2 -pass env:BACKUP_PASSPHRASE -in "$FILE" \
  | mysql --defaults-extra-file="$CNF" "$DB_NAME"
rm -f "$CNF"
echo "Restored $FILE into $DB_NAME"
