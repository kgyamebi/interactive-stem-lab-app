<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Repositories\ClassRepository;
use StemLab\View;

$code = strtoupper(trim((string) ($_GET['code'] ?? '')));
$board = null;
$unavailable = false;
if ($code !== '') {
    try {
        $board = ClassRepository::board($code);
    } catch (PDOException) {
        $unavailable = true;
    }
}

View::render('room', [
    'title' => $board === null ? 'Class board' : (string) $board['name'],
    'description' => 'A projected board of names, distances, and who is closest to their prediction.',
    'robots' => 'noindex, nofollow',
    'bodyClass' => 'page-room',
    'scripts' => $board === null ? [] : ['room.js'],
    'code' => $code,
    'board' => $board,
    'unavailable' => $unavailable,
]);
