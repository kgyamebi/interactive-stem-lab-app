<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('search');
View::render('labs/search', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'search',
    'bodyClass' => 'page-lab',
    'scripts' => ['bars.js', 'sim-search.js'],
]);
