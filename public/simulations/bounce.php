<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('bounce');
View::render('labs/bounce', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'bounce',
    'bodyClass' => 'page-lab',
    'scripts' => ['sim-bounce.js'],
]);
