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
    $active = (string) ($_POST['active'] ?? '') === '1';
    $target = UserRepository::findById($targetId);
    if ($target === null || $targetId === (int) Auth::id() || (!$active && ($target['role_slug'] ?? '') === 'admin' && UserRepository::countActiveAdmins() <= 1)) {
        $notice = 'That change could not be saved.';
    } else {
        UserRepository::setActive($targetId, $active);
        flash($active ? 'Member activated.' : 'Member deactivated.');
        redirect('/admin.php');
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
