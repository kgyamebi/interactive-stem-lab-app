<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Csrf;

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    echo 'Log out with the button in the header.';
    exit;
}

Csrf::requireValid();
Auth::logout();
flash('You have been logged out.');
redirect('/');
