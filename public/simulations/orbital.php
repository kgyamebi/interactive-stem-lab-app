<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\View;

$lab = Catalog::get('orbital');
View::render('labs/orbital', [
    'title' => $lab['title'],
    'description' => $lab['summary'],
    'lab' => $lab,
    'labId' => 'orbital',
    'bodyClass' => 'page-lab',
    'scripts' => ['sim-orbital.js'],
]);
