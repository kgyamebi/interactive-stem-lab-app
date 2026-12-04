<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('collision');
View::render('labs/collision', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'collision',
    'bodyClass' => 'page-lab',
    'scripts' => ['sim-collision.js'],
]);
