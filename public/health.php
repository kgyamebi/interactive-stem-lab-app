<?php

declare(strict_types=1);

define('STEM_SKIP_SESSION', true);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Cache;
use StemLab\Config;
use StemLab\Database;
use StemLab\Logger;

$database = 'down';
try {
    Database::pdo()->query('SELECT 1');
    $database = 'ok';
} catch (Throwable $exception) {
    Logger::error('health.database_down', ['error' => $exception->getMessage()]);
}

$cache = 'skipped';
try {
    $cache = Cache::ping();
} catch (Throwable $exception) {
    Logger::warning('health.cache_check_failed', ['error' => $exception->getMessage()]);
    $cache = 'down';
}

$status = $database === 'ok' ? 'ok' : 'degraded';
json_response([
    'status' => $status,
    'time' => gmdate('c'),
    'release' => Config::get()->release,
    'checks' => [
        'app' => 'ok',
        'database' => $database,
        'cache' => $cache,
    ],
], $database === 'ok' ? 200 : 503);
