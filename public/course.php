<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

View::render('course', [
    'bodyClass' => 'course',
    'title' => 'Mechanics course',
    'description' => 'Twelve mechanics weeks on six benches, from the first throw to a collision that sticks. Each one checks its own formula.',
    'opening' => Catalog::get('projectile'),
]);
