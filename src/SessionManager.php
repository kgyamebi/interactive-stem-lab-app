<?php

declare(strict_types=1);

namespace StemLab;

use Redis;
use StemLab\Session\DbSessionHandler;
use StemLab\Session\RedisSessionHandler;

final class SessionManager
{
    public static function start(Config $config): void
    {
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        ini_set('session.use_trans_sid', '0');
        ini_set('session.cookie_httponly', '1');
        ini_set('session.cookie_samesite', 'Lax');
        ini_set('session.gc_maxlifetime', '7200');
        ini_set('session.sid_length', '48');
        ini_set('session.sid_bits_per_character', '5');

        self::installHandler($config);

        session_name('stem_sid');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'domain' => '',
            'secure' => request_is_https(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }

    private static function installHandler(Config $config): void
    {
        if ($config->sessionDriver === 'files') {
            $path = STEM_ROOT . '/storage/sessions';
            if (!is_dir($path) && !mkdir($path, 0770, true) && !is_dir($path)) {
                throw new \RuntimeException('Session directory could not be created.');
            }
            ini_set('session.save_handler', 'files');
            ini_set('session.save_path', $path);
            return;
        }
        if ($config->sessionDriver === 'redis') {
            $redis = Cache::connection();
            if ($redis instanceof Redis) {
                session_set_save_handler(new RedisSessionHandler($redis, 7200), true);
                return;
            }
            Logger::warning('session.redis_unavailable', ['fallback' => 'database']);
        }
        session_set_save_handler(new DbSessionHandler(Database::pdo()), true);
    }
}
