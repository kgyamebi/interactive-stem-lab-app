param(
    [Parameter(Mandatory = $true)]
    [string] $File
)
$ErrorActionPreference = "Stop"
if (-not $env:DB_HOST -or -not $env:DB_USER -or -not $env:DB_PASSWORD -or -not $env:DB_NAME -or -not $env:BACKUP_PASSPHRASE) {
    throw "Set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, and BACKUP_PASSPHRASE."
}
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
    & openssl enc -d -aes-256-cbc -pbkdf2 -pass env:BACKUP_PASSPHRASE -in $File |
        & mysql --defaults-extra-file="$cnf" $env:DB_NAME
    Write-Output "Restored $File into $($env:DB_NAME)"
} finally {
    Remove-Item $cnf -Force
}
