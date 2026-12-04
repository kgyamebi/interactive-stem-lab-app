<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('spring');
View::render('labs/spring', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'spring',
    'bodyClass' => 'page-lab',
    'scripts' => ['sim-spring.js'],
]);
