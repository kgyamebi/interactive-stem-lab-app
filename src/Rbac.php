<?php

declare(strict_types=1);

namespace StemLab;

final class Rbac
{
    public const MAP = [
        'student' => ['presets.write', 'runs.write', 'runs.read_own'],
        'teacher' => ['presets.write', 'runs.write', 'runs.read_own', 'class.manage'],
        'admin' => ['presets.write', 'runs.write', 'runs.read_own', 'runs.read_all', 'users.manage', 'metrics.read', 'class.manage'],
    ];

    public static function allows(?string $role, string $permission): bool
    {
        if ($role === null || $role === '') {
            return false;
        }
        return in_array($permission, self::MAP[$role] ?? [], true);
    }

    public static function require(string $permission): void
    {
        if (!Auth::check()) {
            if (expects_json()) {
                json_error('unauthorized', 'Sign in to use this part of the lab.', 401);
            }
            $next = safe_path(current_path(), '/dashboard.php');
            redirect('/login.php?next=' . rawurlencode($next));
        }
        if (!self::allows(Auth::role(), $permission)) {
            Logger::warning('authz.denied', ['permission' => $permission]);
            if (expects_json()) {
                json_error('forbidden', 'That action is not available.', 403);
            }
            \stem_render('errors/403', [
                'title' => 'Not allowed',
                'description' => 'This action is limited to another role.',
                'robots' => 'noindex, nofollow',
            ], 403);
            exit;
        }
    }
}
