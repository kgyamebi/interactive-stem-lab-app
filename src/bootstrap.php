<?php

declare(strict_types=1);

require_once __DIR__ . '/autoload.php';

use StemLab\Auth;
use StemLab\Config;
use StemLab\Csrf;
use StemLab\Env;
use StemLab\ErrorHandler;
use StemLab\Headers;
use StemLab\Metrics;
use StemLab\SessionManager;

Env::load(STEM_ROOT . '/.env');
Config::set(Config::fromEnv());

if (PHP_SAPI === 'cli') {
    return;
}

if (strlen(Config::get()->appSecret) < 32) {
    error_log('APP_SECRET must be at least 32 characters.');
    http_response_code(500);
    header('Content-Type: text/plain; charset=utf-8');
    echo "Application is not configured.\n";
    exit;
}

ErrorHandler::register();
Headers::send(Config::get());

if (!defined('STEM_SKIP_SESSION')) {
    SessionManager::start(Config::get());
    Csrf::ensure();
    Auth::refresh();
}

Metrics::start();
