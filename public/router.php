<?php

declare(strict_types=1);

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$uri = is_string($uri) ? rawurldecode($uri) : '/';

if ($uri === '/robots.txt') {
    require __DIR__ . '/robots.php';
    return true;
}
if ($uri === '/sitemap.xml') {
    require __DIR__ . '/sitemap.php';
    return true;
}
if ($uri === '/' || $uri === '') {
    require __DIR__ . '/index.php';
    return true;
}

$root = realpath(__DIR__);
$full = realpath(__DIR__ . $uri);
if ($root !== false && $full !== false && str_starts_with($full, $root) && is_file($full)) {
    return false;
}

require __DIR__ . '/errors/404.php';
return true;
