<?php

declare(strict_types=1);

namespace StemLab\Repositories;

use StemLab\Config;
use StemLab\Database;

final class ConsentRepository
{
    public static function existingSubject(): ?string
    {
        $raw = $_COOKIE['stem_subject'] ?? '';
        if (!is_string($raw) || !str_contains($raw, '.')) {
            return null;
        }
        [$uuid, $signature] = explode('.', $raw, 2);
        $expected = hash_hmac('sha256', $uuid, Config::get()->appSecret);
        if (!preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/', $uuid) || !hash_equals($expected, $signature)) {
            return null;
        }
        return $uuid;
    }

    public static function subjectKey(): string
    {
        $existing = self::existingSubject();
        if ($existing !== null) {
            return $existing;
        }
        $uuid = uuid_v4();
        self::writeSubjectCookie($uuid, Config::get()->appSecret);
        return $uuid;
    }

    public static function save(string $subject, ?int $userId, bool $preferences, bool $analytics): void
    {
        Database::execute(
            'INSERT INTO consent_records (subject_key, user_id, necessary, preferences, analytics)
             VALUES (:subject, :user_id, 1, :preferences, :analytics)
             ON DUPLICATE KEY UPDATE user_id = COALESCE(VALUES(user_id), user_id), preferences = VALUES(preferences), analytics = VALUES(analytics)',
            [
                'subject' => $subject,
                'user_id' => $userId,
                'preferences' => $preferences ? 1 : 0,
                'analytics' => $analytics ? 1 : 0,
            ]
        );
    }

    public static function attachUser(string $subject, int $userId): void
    {
        Database::execute(
            'UPDATE consent_records SET user_id = :user_id WHERE subject_key = :subject',
            ['user_id' => $userId, 'subject' => $subject]
        );
    }

    public static function rememberChoice(string $choice): void
    {
        setcookie('stem_consent', $choice, [
            'expires' => time() + 60 * 60 * 24 * 180,
            'path' => '/',
            'secure' => request_is_https(),
            'httponly' => false,
            'samesite' => 'Lax',
        ]);
        $_COOKIE['stem_consent'] = $choice;
    }

    private static function writeSubjectCookie(string $uuid, string $secret): void
    {
        $signed = $uuid . '.' . hash_hmac('sha256', $uuid, $secret);
        setcookie('stem_subject', $signed, [
            'expires' => time() + 60 * 60 * 24 * 365,
            'path' => '/',
            'secure' => request_is_https(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        $_COOKIE['stem_subject'] = $signed;
    }
}
