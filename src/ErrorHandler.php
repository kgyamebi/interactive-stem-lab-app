<?php

declare(strict_types=1);

namespace StemLab;

use ErrorException;
use Throwable;

final class ErrorHandler
{
    private static bool $handling = false;

    public static function register(): void
    {
        ini_set('display_errors', '0');
        ini_set('log_errors', '1');
        error_reporting(E_ALL);
        set_error_handler([self::class, 'handleError']);
        set_exception_handler([self::class, 'handleException']);
        register_shutdown_function([self::class, 'handleShutdown']);
    }

    public static function handleError(int $severity, string $message, string $file, int $line): bool
    {
        if (!(error_reporting() & $severity)) {
            return false;
        }
        if (in_array($severity, [E_NOTICE, E_USER_NOTICE, E_DEPRECATED, E_USER_DEPRECATED], true)) {
            Logger::warning('php.notice', ['message' => $message, 'file' => $file, 'line' => $line]);
            return true;
        }
        throw new ErrorException($message, 0, $severity, $file, $line);
    }

    public static function handleShutdown(): void
    {
        $error = error_get_last();
        if ($error === null) {
            return;
        }
        if (!in_array($error['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
            return;
        }
        self::handleException(new ErrorException($error['message'], 0, $error['type'], $error['file'], $error['line']));
    }

    public static function handleException(Throwable $error): void
    {
        if (self::$handling) {
            return;
        }
        self::$handling = true;
        try {
            Logger::error('app.exception', [
                'type' => $error::class,
                'message' => $error->getMessage(),
                'file' => $error->getFile(),
                'line' => $error->getLine(),
            ]);
            SentryClient::capture($error);
        } catch (Throwable) {
            error_log($error->getMessage());
        }
        if (PHP_SAPI === 'cli') {
            fwrite(STDERR, $error->getMessage() . PHP_EOL);
            exit(1);
        }
        if (!headers_sent()) {
            http_response_code(500);
            if (expects_json()) {
                header('Content-Type: application/json; charset=utf-8');
                header('Cache-Control: no-store');
                echo json_encode([
                    'error' => [
                        'code' => 'server_error',
                        'message' => 'The lab hit an unexpected error.',
                    ],
                ], JSON_UNESCAPED_SLASHES);
                return;
            }
        }
        $detail = '';
        $config = Config::tryGet();
        if ($config !== null && $config->isLocal()) {
            $detail = $error->getMessage();
        }
        try {
            if ($config !== null) {
                stem_render('errors/500', [
                    'title' => 'Something went wrong',
                    'description' => 'The lab could not finish this request.',
                    'robots' => 'noindex, nofollow',
                    'detail' => $detail,
                ], 500);
                return;
            }
        } catch (Throwable) {
            // Fall through to the static page.
        }
        $static = STEM_ROOT . '/public/errors/500.html';
        if (is_file($static)) {
            readfile($static);
            return;
        }
        echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Something went wrong</title></head><body><main><h1>Something went wrong</h1><p>Please try again in a moment.</p></main></body></html>';
    }
}
