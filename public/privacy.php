<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\View;

View::render('legal/privacy', [
    'title' => 'Privacy policy',
    'description' => 'How Interactive STEM Lab handles accounts, cookies, presets, and run history.',
]);
