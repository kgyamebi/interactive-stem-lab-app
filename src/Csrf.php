<?php

declare(strict_types=1);

namespace StemLab;

final class Csrf
{
    public static function ensure(): void
    {
        $current = $_SESSION['csrf'] ?? '';
        if (!is_string($current) || strlen($current) !== 64) {
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
        }
    }

    public static function token(): string
    {
        $current = $_SESSION['csrf'] ?? '';
        return is_string($current) ? $current : '';
    }

    public static function matches(?string $provided, ?string $expected): bool
    {
        if (!is_string($provided) || !is_string($expected) || $provided === '' || $expected === '') {
            return false;
        }
        return hash_equals($expected, $provided);
    }

    public static function check(): bool
    {
        $provided = $_POST['_csrf'] ?? $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!is_string($provided)) {
            return false;
        }
        return self::matches($provided, self::token());
    }

    public static function requireValid(): void
    {
        if (self::check()) {
            return;
        }
        Logger::warning('csrf.rejected', ['path' => current_path()]);
        if (expects_json()) {
            json_error('csrf', 'The form token expired. Refresh the page and try again.', 419);
        }
        stem_render('errors/419', [
            'title' => 'Form expired',
            'description' => 'The form token expired.',
            'robots' => 'noindex, nofollow',
        ], 419);
        exit;
    }
}
