<?php

declare(strict_types=1);

namespace StemLab;

use Redis;
use Throwable;

final class Cache
{
    private static ?Redis $redis = null;
    private static bool $attempted = false;

    public static function connection(): ?Redis
    {
        if (self::$attempted) {
            return self::$redis;
        }
        self::$attempted = true;
        $config = Config::tryGet();
        if ($config === null || $config->redisHost === '' || !class_exists(Redis::class)) {
            return null;
        }
        try {
            $redis = new Redis();
            $connected = $redis->connect($config->redisHost, $config->redisPort, 1.5);
            if ($connected !== true) {
                return null;
            }
            if ($config->redisPassword !== '') {
                $redis->auth($config->redisPassword);
            }
            if ($config->redisDatabase > 0) {
                $redis->select($config->redisDatabase);
            }
            self::$redis = $redis;
            return self::$redis;
        } catch (Throwable $exception) {
            Logger::warning('cache.redis_unavailable', ['error' => $exception->getMessage()]);
            self::$redis = null;
            return null;
        }
    }

    public static function get(string $key): mixed
    {
        $redis = self::connection();
        if ($redis instanceof Redis) {
            $raw = $redis->get(self::redisKey($key));
            if (!is_string($raw)) {
                return null;
            }
            $decoded = json_decode($raw, true);
            return $decoded;
        }
        $file = self::file($key);
        if (!is_file($file)) {
            return null;
        }
        $raw = file_get_contents($file);
        if (!is_string($raw)) {
            return null;
        }
        $decoded = json_decode($raw, true);
        if (!is_array($decoded) || (int) ($decoded['exp'] ?? 0) < time()) {
            @unlink($file);
            return null;
        }
        return $decoded['value'] ?? null;
    }

    public static function set(string $key, mixed $value, int $ttl): void
    {
        $payload = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if (!is_string($payload)) {
            return;
        }
        $redis = self::connection();
        if ($redis instanceof Redis) {
            $redis->setex(self::redisKey($key), max(1, $ttl), $payload);
            return;
        }
        $dir = STEM_ROOT . '/storage/cache';
        if (!is_dir($dir)) {
            mkdir($dir, 0770, true);
        }
        $envelope = json_encode(['exp' => time() + max(1, $ttl), 'value' => $value], JSON_UNESCAPED_UNICODE);
        if (is_string($envelope)) {
            file_put_contents(self::file($key), $envelope, LOCK_EX);
        }
    }

    public static function forget(string $key): void
    {
        $redis = self::connection();
        if ($redis instanceof Redis) {
            $redis->del(self::redisKey($key));
        }
        $file = self::file($key);
        if (is_file($file)) {
            @unlink($file);
        }
    }

    public static function ping(): string
    {
        $config = Config::get();
        if ($config->redisHost === '') {
            return 'skipped';
        }
        $redis = self::connection();
        if (!$redis instanceof Redis) {
            return 'down';
        }
        try {
            $pong = $redis->ping();
            return $pong === true || $pong === '+PONG' || $pong === 'PONG' ? 'ok' : 'down';
        } catch (Throwable) {
            return 'down';
        }
    }

    private static function redisKey(string $key): string
    {
        return 'stem:' . $key;
    }

    private static function file(string $key): string
    {
        return STEM_ROOT . '/storage/cache/' . hash('sha256', $key) . '.json';
    }
}
