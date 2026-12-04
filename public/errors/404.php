<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\View;

View::render('errors/404', [
    'title' => 'Page not found',
    'description' => 'That page is not part of Interactive STEM Lab.',
    'robots' => 'noindex, nofollow',
], 404);
