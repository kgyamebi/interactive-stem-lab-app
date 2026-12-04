$ErrorActionPreference = "Stop"
if (-not $env:DB_HOST -or -not $env:DB_USER -or -not $env:DB_PASSWORD -or -not $env:DB_NAME -or -not $env:BACKUP_PASSPHRASE) {
    throw "Set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, and BACKUP_PASSPHRASE."
}
$dir = if ($env:BACKUP_DIR) { $env:BACKUP_DIR } else { "storage/backups" }
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$stamp = (Get-Date).ToUniversalTime().ToString("yyyyMMddTHHmmssZ")
$out = Join-Path $dir "stemlab-$stamp.sql.enc"
$port = if ($env:DB_PORT) { $env:DB_PORT } else { "3306" }
$cnf = New-TemporaryFile
@"
[client]
host=$($env:DB_HOST)
port=$port
user=$($env:DB_USER)
password=$($env:DB_PASSWORD)
"@ | Set-Content -Path $cnf -Encoding ascii
try {
    $dump = & mysqldump --defaults-extra-file="$cnf" --single-transaction --quick --no-tablespaces $env:DB_NAME
    $dump | & openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:BACKUP_PASSPHRASE -out $out
    Write-Output "Wrote $out"
} finally {
    Remove-Item $cnf -Force
}
