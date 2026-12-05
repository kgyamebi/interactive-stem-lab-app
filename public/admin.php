<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Csrf;
use StemLab\Rbac;
use StemLab\Repositories\MetricsRepository;
use StemLab\Repositories\RunRepository;
use StemLab\Repositories\UserRepository;
use StemLab\View;

if (!Auth::check() || !Rbac::allows(Auth::role(), 'users.manage')) {
    View::render('errors/404', [
        'title' => 'Page not found',
        'description' => 'That page is not part of Interactive STEM Lab.',
        'robots' => 'noindex, nofollow',
    ], 404);
    exit;
}

$notice = '';
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    Csrf::requireValid();
    $targetId = (int) ($_POST['user_id'] ?? 0);
    $target = UserRepository::findById($targetId);
    $role = (string) ($_POST['role'] ?? '');
    if ($target === null || $targetId === (int) Auth::id()) {
        $notice = 'That change could not be saved.';
    } elseif ($role !== '') {
        $demotesLastAdmin = ($target['role_slug'] ?? '') === 'admin' && $role !== 'admin' && UserRepository::countActiveAdmins() <= 1;
        if ($demotesLastAdmin || !UserRepository::setRole($targetId, $role)) {
            $notice = 'That change could not be saved.';
        } else {
            flash('Role updated.');
            redirect('/admin.php');
        }
    } else {
        $active = (string) ($_POST['active'] ?? '') === '1';
        if (!$active && ($target['role_slug'] ?? '') === 'admin' && UserRepository::countActiveAdmins() <= 1) {
            $notice = 'That change could not be saved.';
        } else {
            UserRepository::setActive($targetId, $active);
            flash($active ? 'Member activated.' : 'Member deactivated.');
            redirect('/admin.php');
        }
    }
}

View::render('admin', [
    'title' => 'Admin',
    'description' => 'Manage Interactive STEM Lab members and review activity.',
    'robots' => 'noindex, nofollow',
    'members' => UserRepository::listMembers(),
    'runs' => RunRepository::recentAll(),
    'metrics' => MetricsRepository::summary(),
    'notice' => $notice,
]);
