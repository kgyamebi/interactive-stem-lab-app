<?php

declare(strict_types=1);

namespace StemLab;

use PDOException;
use StemLab\Repositories\ConsentRepository;
use StemLab\Repositories\UserRepository;

final class Auth
{
    private const DUMMY_HASH = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

    private static ?array $user = null;

    public static function refresh(): void
    {
        self::$user = null;
        $id = $_SESSION['uid'] ?? null;
        if (!is_int($id) && !(is_string($id) && ctype_digit($id))) {
            return;
        }
        $user = UserRepository::findById((int) $id);
        if ($user === null || (int) $user['is_active'] !== 1) {
            self::clearSession();
            return;
        }
        self::$user = $user;
        $_SESSION['role'] = (string) $user['role_slug'];
        Logger::setActor((int) $user['id'], (string) $user['role_slug']);
    }

    public static function user(): ?array
    {
        return self::$user;
    }

    public static function check(): bool
    {
        return self::$user !== null;
    }

    public static function id(): ?int
    {
        return self::$user === null ? null : (int) self::$user['id'];
    }

    public static function role(): ?string
    {
        return self::$user === null ? null : (string) self::$user['role_slug'];
    }

    public static function attempt(string $email, string $password): string
    {
        $email = strtolower(trim($email));
        $ip = client_ip();
        if (UserRepository::tooManyAttempts($email, $ip)) {
            Logger::warning('auth.lockout', ['email_hash' => hash('sha256', $email)]);
            password_verify($password, self::DUMMY_HASH);
            return 'locked';
        }
        $user = UserRepository::findByEmail($email);
        $hash = is_array($user) ? (string) $user['password_hash'] : self::DUMMY_HASH;
        $valid = password_verify($password, $hash);
        $active = is_array($user) && (int) $user['is_active'] === 1;
        UserRepository::recordAttempt($email, $ip, $valid && $active);
        if (!$valid || !$active || !is_array($user)) {
            Logger::info('auth.failure', ['email_hash' => hash('sha256', $email)]);
            return 'invalid';
        }
        self::login($user);
        UserRepository::touchLogin((int) $user['id']);
        self::attachConsent();
        Logger::info('auth.success', ['user_id' => (int) $user['id']]);
        return 'ok';
    }

    /**
     * @return array{ok: true}|array{ok: false, message: string}
     */
    public static function register(string $email, string $username, string $displayName, string $password): array
    {
        $ip = client_ip();
        if (UserRepository::tooManySignups($ip)) {
            return ['ok' => false, 'message' => 'Too many new accounts from this network. Try again in an hour.'];
        }
        try {
            UserRepository::recordSignup($ip);
            $id = UserRepository::create($email, $username, $displayName, $password, 'student');
        } catch (PDOException $exception) {
            if (UserRepository::isDuplicate($exception)) {
                return ['ok' => false, 'message' => 'An account with that email or username already exists.'];
            }
            throw $exception;
        }
        $user = UserRepository::findById($id);
        if ($user === null) {
            return ['ok' => false, 'message' => 'The account could not be created.'];
        }
        self::login($user);
        self::attachConsent();
        Logger::info('auth.registered', ['user_id' => $id]);
        return ['ok' => true];
    }

    public static function logout(): void
    {
        Logger::info('auth.logout', ['user_id' => self::id()]);
        self::clearSession();
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_regenerate_id(true);
            Csrf::ensure();
        }
    }

    private static function login(array $user): void
    {
        session_regenerate_id(true);
        $_SESSION['uid'] = (int) $user['id'];
        $_SESSION['role'] = (string) $user['role_slug'];
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
        self::$user = $user;
        Logger::setActor((int) $user['id'], (string) $user['role_slug']);
    }

    private static function clearSession(): void
    {
        self::$user = null;
        Logger::setActor(null, null);
        unset($_SESSION['uid'], $_SESSION['role']);
    }

    private static function attachConsent(): void
    {
        $subject = ConsentRepository::existingSubject();
        if ($subject !== null && self::id() !== null) {
            ConsentRepository::attachUser($subject, self::id());
        }
    }
}
