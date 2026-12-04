#!/bin/sh
# Encrypted logical backup. Pair with deploy/mysql/binlog.cnf for point-in-time recovery.
set -eu

: "${DB_HOST:?}"
: "${DB_USER:?}"
: "${DB_PASSWORD:?}"
: "${DB_NAME:?}"
: "${BACKUP_PASSPHRASE:?}"

DIR="${BACKUP_DIR:-storage/backups}"
mkdir -p "$DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="$DIR/stemlab-$STAMP.sql.enc"
CNF="$(mktemp)"
umask 077
cat > "$CNF" <<EOF
[client]
host=$DB_HOST
port=${DB_PORT:-3306}
user=$DB_USER
password=$DB_PASSWORD
EOF

mysqldump --defaults-extra-file="$CNF" --single-transaction --quick --no-tablespaces "$DB_NAME" \
  | openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:BACKUP_PASSPHRASE -out "$OUT"
rm -f "$CNF"

find "$DIR" -name 'stemlab-*.sql.enc' -mtime +30 -delete
echo "Wrote $OUT"
