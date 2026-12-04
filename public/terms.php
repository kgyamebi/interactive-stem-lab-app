<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\View;

View::render('legal/terms', [
    'title' => 'Terms of service',
    'description' => 'Terms for using the Interactive STEM Lab simulations and accounts.',
]);
