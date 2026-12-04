<?php

declare(strict_types=1);

namespace StemLab;

final class Config
{
    private static ?self $instance = null;

    public function __construct(
        public readonly string $env,
        public readonly string $appUrl,
        public readonly string $appSecret,
        public readonly string $release,
        public readonly bool $enforceHttps,
        public readonly bool $trustProxy,
        public readonly string $dbHost,
        public readonly int $dbPort,
        public readonly string $dbName,
        public readonly string $dbUser,
        public readonly string $dbPass,
        public readonly bool $dbPersistent,
        public readonly int $dbSlowMs,
        public readonly string $sessionDriver,
        public readonly string $redisHost,
        public readonly int $redisPort,
        public readonly string $redisPassword,
        public readonly int $redisDatabase,
        public readonly string $assetCdn,
        public readonly float $metricsSampleRate,
        public readonly string $sentryDsn,
        public readonly string $securityContact,
        public readonly string $healthToken,
    ) {
    }

    public static function fromEnv(): self
    {
        return new self(
            env: Env::get('APP_ENV', 'production'),
            appUrl: rtrim(Env::get('APP_URL'), '/'),
            appSecret: Env::get('APP_SECRET'),
            release: Env::get('APP_RELEASE', Env::get('SENTRY_RELEASE', 'dev')),
            enforceHttps: Env::bool('ENFORCE_HTTPS', true),
            trustProxy: Env::bool('TRUST_PROXY', false),
            dbHost: Env::get('DB_HOST', '127.0.0.1'),
            dbPort: Env::int('DB_PORT', 3306),
            dbName: Env::get('DB_NAME'),
            dbUser: Env::get('DB_USER'),
            dbPass: Env::get('DB_PASSWORD'),
            dbPersistent: Env::bool('DB_PERSISTENT', false),
            dbSlowMs: max(1, Env::int('DB_SLOW_MS', 200)),
            sessionDriver: Env::get('SESSION_DRIVER', 'database'),
            redisHost: Env::get('REDIS_HOST'),
            redisPort: Env::int('REDIS_PORT', 6379),
            redisPassword: Env::get('REDIS_PASSWORD'),
            redisDatabase: Env::int('REDIS_DATABASE', 0),
            assetCdn: rtrim(Env::get('ASSET_CDN_URL'), '/'),
            metricsSampleRate: min(1.0, max(0.0, Env::float('METRICS_SAMPLE_RATE', 0.2))),
            sentryDsn: Env::get('SENTRY_DSN'),
            securityContact: Env::get('SECURITY_CONTACT', 'security@stemlab.local'),
            healthToken: Env::get('HEALTH_TOKEN'),
        );
    }

    public static function set(self $config): void
    {
        self::$instance = $config;
    }

    public static function get(): self
    {
        if (self::$instance === null) {
            throw new \RuntimeException('Configuration has not been loaded.');
        }
        return self::$instance;
    }

    public static function tryGet(): ?self
    {
        return self::$instance;
    }

    public function isLocal(): bool
    {
        return $this->env === 'local';
    }
}
