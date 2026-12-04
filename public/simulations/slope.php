<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('slope');
View::render('labs/slope', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'slope',
    'bodyClass' => 'page-lab',
    'scripts' => ['sim-slope.js'],
]);
