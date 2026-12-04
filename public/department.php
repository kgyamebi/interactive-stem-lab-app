<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Repositories\ClassRepository;
use StemLab\View;

if (!Auth::check()) {
    redirect('/login.php?next=' . rawurlencode('/department.php'));
}

View::render('department', [
    'title' => 'Department',
    'description' => 'Classes, membership, and how many notebooks have been handed in.',
    'robots' => 'noindex, nofollow',
    'classes' => ClassRepository::department((int) Auth::id(), Auth::role() === 'admin'),
    'schoolwide' => Auth::role() === 'admin',
]);
