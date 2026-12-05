<?php

declare(strict_types=1);

namespace StemLab\Repositories;

use PDOException;
use StemLab\Database;

final class UserRepository
{
    private const USER_COLUMNS = 'u.id, u.email, u.username, u.password_hash, u.display_name, u.is_active, u.created_at, u.updated_at, u.last_login_at, r.slug AS role_slug, r.name AS role_name';

    public static function findByEmail(string $email): ?array
    {
        return Database::one(
            'SELECT ' . self::USER_COLUMNS . ' FROM users u JOIN roles r ON r.id = u.role_id WHERE u.email = :email LIMIT 1',
            ['email' => $email]
        );
    }

    public static function findById(int $id): ?array
    {
        return Database::one(
            'SELECT ' . self::USER_COLUMNS . ' FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = :id LIMIT 1',
            ['id' => $id]
        );
    }

    public static function findByUsername(string $username): ?array
    {
        return Database::one(
            'SELECT ' . self::USER_COLUMNS . ' FROM users u JOIN roles r ON r.id = u.role_id WHERE u.username = :username LIMIT 1',
            ['username' => $username]
        );
    }

    public static function create(string $email, string $username, string $displayName, string $password, string $roleSlug): int
    {
        $role = Database::one('SELECT id FROM roles WHERE slug = :slug', ['slug' => $roleSlug]);
        if ($role === null) {
            throw new \RuntimeException('The requested role is not available.');
        }
        return Database::insert(
            'INSERT INTO users (email, username, password_hash, display_name, role_id) VALUES (:email, :username, :password_hash, :display_name, :role_id)',
            [
                'email' => $email,
                'username' => $username,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'display_name' => $displayName,
                'role_id' => (int) $role['id'],
            ]
        );
    }

    public static function touchLogin(int $id): void
    {
        Database::execute('UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = :id', ['id' => $id]);
    }

    public static function updateProfile(int $id, string $displayName): void
    {
        Database::execute('UPDATE users SET display_name = :display_name WHERE id = :id', [
            'display_name' => $displayName,
            'id' => $id,
        ]);
    }

    public static function updatePassword(int $id, string $password): void
    {
        Database::execute('UPDATE users SET password_hash = :password_hash WHERE id = :id', [
            'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            'id' => $id,
        ]);
    }

    public static function setActive(int $id, bool $active): void
    {
        Database::execute('UPDATE users SET is_active = :active WHERE id = :id', [
            'active' => $active ? 1 : 0,
            'id' => $id,
        ]);
    }

    public static function setRole(int $id, string $slug): bool
    {
        if (!in_array($slug, ['student', 'teacher', 'admin'], true)) {
            return false;
        }
        $role = Database::one('SELECT id FROM roles WHERE slug = :slug', ['slug' => $slug]);
        if ($role === null) {
            return false;
        }
        Database::execute(
            'UPDATE users SET role_id = :role_id WHERE id = :id',
            ['role_id' => (int) $role['id'], 'id' => $id]
        );
        return true;
    }

    public static function countActiveAdmins(): int
    {
        $row = Database::one(
            "SELECT COUNT(*) AS total FROM users u JOIN roles r ON r.id = u.role_id WHERE r.slug = 'admin' AND u.is_active = 1"
        );
        return (int) ($row['total'] ?? 0);
    }

    public static function listMembers(int $limit = 50): array
    {
        $limit = max(1, min(100, $limit));
        return Database::all(
            'SELECT u.id, u.email, u.username, u.display_name, u.is_active, u.created_at, u.last_login_at, r.slug AS role_slug, r.name AS role_name FROM users u JOIN roles r ON r.id = u.role_id ORDER BY u.created_at DESC LIMIT ' . $limit
        );
    }

    public static function tooManyAttempts(string $email, string $ip): bool
    {
        $emailRow = Database::one(
            'SELECT COUNT(*) AS total FROM login_attempts WHERE email = :email AND success = 0 AND attempted_at > (UTC_TIMESTAMP() - INTERVAL 15 MINUTE)',
            ['email' => $email]
        );
        $ipRow = Database::one(
            'SELECT COUNT(*) AS total FROM login_attempts WHERE ip_address = :ip AND success = 0 AND attempted_at > (UTC_TIMESTAMP() - INTERVAL 15 MINUTE)',
            ['ip' => $ip]
        );
        return (int) ($emailRow['total'] ?? 0) >= 8 || (int) ($ipRow['total'] ?? 0) >= 30;
    }

    public static function recordAttempt(string $email, string $ip, bool $success): void
    {
        Database::execute(
            'INSERT INTO login_attempts (email, ip_address, success) VALUES (:email, :ip, :success)',
            ['email' => $email, 'ip' => $ip, 'success' => $success ? 1 : 0]
        );
        if (random_int(1, 20) === 1) {
            Database::execute('DELETE FROM login_attempts WHERE attempted_at < (UTC_TIMESTAMP() - INTERVAL 2 DAY) LIMIT 500');
        }
    }

    public static function tooManySignups(string $ip): bool
    {
        $row = Database::one(
            "SELECT COUNT(*) AS total FROM throttle_events WHERE action_key = 'signup' AND ip_address = :ip AND created_at > (UTC_TIMESTAMP() - INTERVAL 1 HOUR)",
            ['ip' => $ip]
        );
        return (int) ($row['total'] ?? 0) >= 5;
    }

    public static function recordSignup(string $ip): void
    {
        Database::execute(
            "INSERT INTO throttle_events (action_key, ip_address) VALUES ('signup', :ip)",
            ['ip' => $ip]
        );
    }

    public static function isDuplicate(PDOException $exception): bool
    {
        return $exception->getCode() === '23000';
    }
}
