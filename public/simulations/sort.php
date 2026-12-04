<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('sort');
View::render('labs/sort', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'sort',
    'bodyClass' => 'page-lab',
    'scripts' => ['bars.js', 'sim-sort.js'],
]);
