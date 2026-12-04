<?php

declare(strict_types=1);

namespace StemLab;

use Throwable;

final class SentryClient
{
    public static function capture(Throwable $error): void
    {
        $config = Config::tryGet();
        if ($config === null || $config->sentryDsn === '') {
            return;
        }
        $parts = parse_url($config->sentryDsn);
        if (!is_array($parts) || empty($parts['host']) || empty($parts['user']) || empty($parts['path'])) {
            Logger::warning('sentry.dsn_invalid');
            return;
        }
        $project = trim((string) $parts['path'], '/');
        $publicKey = (string) $parts['user'];
        $scheme = (string) ($parts['scheme'] ?? 'https');
        $host = (string) $parts['host'];
        $port = isset($parts['port']) ? ':' . $parts['port'] : '';
        $store = $scheme . '://' . $host . $port . '/api/' . $project . '/store/';
        $eventId = bin2hex(random_bytes(16));
        $payload = [
            'event_id' => $eventId,
            'timestamp' => gmdate('c'),
            'platform' => 'php',
            'level' => 'error',
            'server_name' => php_uname('n'),
            'release' => $config->release,
            'message' => ['formatted' => $error->getMessage()],
            'exception' => [
                'values' => [[
                    'type' => $error::class,
                    'value' => $error->getMessage(),
                    'stacktrace' => ['frames' => self::frames($error)],
                ]],
            ],
            'tags' => [
                'request_id' => Logger::requestId(),
                'role' => session_status() === PHP_SESSION_ACTIVE ? (Auth::role() ?? 'guest') : 'guest',
            ],
        ];
        $body = json_encode($payload, JSON_UNESCAPED_SLASHES);
        if (!is_string($body)) {
            return;
        }
        $headers = [
            'Content-Type: application/json',
            'X-Sentry-Auth: Sentry sentry_version=7, sentry_client=stemlab-php/1.0, sentry_key=' . $publicKey,
        ];
        if (function_exists('curl_init')) {
            $ch = curl_init($store);
            if ($ch === false) {
                return;
            }
            curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $body,
                CURLOPT_HTTPHEADER => $headers,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT => 2,
                CURLOPT_CONNECTTIMEOUT => 1,
            ]);
            curl_exec($ch);
            curl_close($ch);
            return;
        }
        $context = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => implode("\r\n", $headers),
                'content' => $body,
                'timeout' => 2,
                'ignore_errors' => true,
            ],
        ]);
        @file_get_contents($store, false, $context);
    }

    private static function frames(Throwable $error): array
    {
        $frames = [];
        foreach (array_slice($error->getTrace(), 0, 30) as $frame) {
            $frames[] = [
                'filename' => (string) ($frame['file'] ?? 'unknown'),
                'lineno' => (int) ($frame['line'] ?? 0),
                'function' => (string) ($frame['function'] ?? ''),
            ];
        }
        return $frames;
    }
}
