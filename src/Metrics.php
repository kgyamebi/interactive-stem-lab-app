<?php

declare(strict_types=1);

namespace StemLab;

use StemLab\Repositories\MetricsRepository;
use Throwable;

final class Metrics
{
    private static float $started = 0;

    public static function start(): void
    {
        self::$started = microtime(true);
        register_shutdown_function([self::class, 'finish']);
    }

    public static function finish(): void
    {
        if (self::$started <= 0 || defined('STEM_SKIP_SESSION')) {
            return;
        }
        $duration = (microtime(true) - self::$started) * 1000;
        $status = http_response_code();
        if (!is_int($status) || $status < 100) {
            $status = 200;
        }
        $path = current_path();
        $method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
        Logger::info('request.complete', [
            'method' => $method,
            'path' => $path,
            'status' => $status,
            'duration_ms' => round($duration, 2),
        ]);
        $rate = Config::get()->metricsSampleRate;
        if ($rate <= 0 || (mt_rand() / mt_getrandmax()) > $rate) {
            return;
        }
        try {
            MetricsRepository::insert($path, $method, $status, $duration);
            if (random_int(1, 50) === 1) {
                MetricsRepository::prune();
            }
        } catch (Throwable $exception) {
            Logger::warning('metrics.write_failed', ['error' => $exception->getMessage()]);
        }
    }
}
