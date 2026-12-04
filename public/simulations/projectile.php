<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('projectile');
View::render('labs/projectile', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'projectile',
    'bodyClass' => 'page-lab',
    'scripts' => ['sim-projectile.js'],
]);
