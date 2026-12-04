<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('energy');
View::render('labs/energy', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'energy',
    'bodyClass' => 'page-lab',
    'scripts' => ['sim-energy.js'],
]);
