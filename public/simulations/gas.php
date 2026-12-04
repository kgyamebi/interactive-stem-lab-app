<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('gas');
View::render('labs/gas', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'gas',
    'bodyClass' => 'page-lab',
    'scripts' => ['sim-gas.js'],
]);
