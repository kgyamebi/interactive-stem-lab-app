<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\View;

View::render('home', [
    'title' => 'Interactive STEM Lab',
    'description' => 'Five interactive laboratories for projectile motion, orbits, the ideal gas law, sorting, and search.',
    'bodyClass' => 'home',
    'scripts' => ['sky.js', 'home.js'],
]);
