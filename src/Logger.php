<?php

declare(strict_types=1);

namespace StemLab;

final class Logger
{
    private static string $requestId = '-';
    private static ?int $actorId = null;
    private static ?string $actorRole = null;

    public static function setRequestId(string $requestId): void
    {
        self::$requestId = $requestId;
    }

    public static function requestId(): string
    {
        return self::$requestId;
    }

    public static function setActor(?int $userId, ?string $role): void
    {
        self::$actorId = $userId;
        self::$actorRole = $role;
    }

    public static function info(string $message, array $context = []): void
    {
        self::write('info', $message, $context);
    }

    public static function warning(string $message, array $context = []): void
    {
        self::write('warning', $message, $context);
    }

    public static function error(string $message, array $context = []): void
    {
        self::write('error', $message, $context);
    }

    public static function redact(array $context): array
    {
        $clean = [];
        foreach ($context as $key => $value) {
            $name = strtolower((string) $key);
            if (preg_match('/password|secret|token|authorization|cookie|passphrase|dsn/', $name)) {
                $clean[$key] = '[redacted]';
                continue;
            }
            if (is_array($value)) {
                $clean[$key] = self::redact($value);
                continue;
            }
            if (is_string($value) && strlen($value) > 2000) {
                $clean[$key] = substr($value, 0, 2000) . '…';
                continue;
            }
            $clean[$key] = $value;
        }
        return $clean;
    }

    private static function write(string $level, string $message, array $context): void
    {
        $userId = self::$actorId;
        $role = self::$actorRole;
        if ($userId === null && $role === null && session_status() === PHP_SESSION_ACTIVE) {
            $userId = Auth::id();
            $role = Auth::role();
        }
        $record = [
            'ts' => gmdate('c'),
            'level' => $level,
            'message' => $message,
            'request_id' => self::$requestId,
            'user_id' => $userId,
            'role' => $role,
            'context' => self::redact($context),
        ];
        try {
            $line = json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) . PHP_EOL;
        } catch (\JsonException) {
            return;
        }
        $dir = STEM_ROOT . '/storage/logs';
        if (!is_dir($dir)) {
            mkdir($dir, 0770, true);
        }
        $path = $dir . '/app.log';
        if (@file_put_contents($path, $line, FILE_APPEND | LOCK_EX) === false) {
            error_log($line);
        }
    }
}
