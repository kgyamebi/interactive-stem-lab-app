<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Repositories\PresetRepository;
use StemLab\Repositories\RunRepository;
use StemLab\View;

if (!Auth::check()) {
    redirect('/login.php?next=' . rawurlencode('/dashboard.php'));
}

View::render('dashboard', [
    'title' => 'Dashboard',
    'description' => 'Saved simulation presets and run history.',
    'robots' => 'noindex, nofollow',
    'presets' => PresetRepository::recentForUser((int) Auth::id()),
    'runs' => RunRepository::forUser((int) Auth::id()),
]);
