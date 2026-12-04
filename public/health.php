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

$ready = $database === 'ok';
$provided = $_SERVER['HTTP_X_HEALTH_TOKEN'] ?? '';
$token = Config::get()->healthToken;
$detailed = $token !== '' && is_string($provided) && hash_equals($token, $provided);

if (!$detailed) {
    json_response(['status' => $ready ? 'ok' : 'unavailable'], $ready ? 200 : 503);
}

json_response([
    'status' => $ready ? 'ok' : 'unavailable',
    'checks' => [
        'app' => 'ok',
        'database' => $database,
        'cache' => $cache,
    ],
], $ready ? 200 : 503);
