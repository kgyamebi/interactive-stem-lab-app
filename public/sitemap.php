<?php

declare(strict_types=1);

define('STEM_SKIP_SESSION', true);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Catalog;

header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');
$paths = [
    '/',
    '/privacy.php',
    '/terms.php',
    '/login.php',
    '/register.php',
];
$paths[] = '/course.php';
foreach (Catalog::all() as $lab) {
    $paths[] = $lab['href'];
}
foreach (Catalog::course() as $lab) {
    $paths[] = $lab['href'];
}
echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
echo "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
foreach ($paths as $path) {
    $file = $path === '/' ? STEM_ROOT . '/public/index.php' : STEM_ROOT . '/public' . $path;
    $lastmod = is_file($file) ? gmdate('Y-m-d', (int) filemtime($file)) : gmdate('Y-m-d');
    echo '  <url><loc>' . e(app_url() . $path) . '</loc><lastmod>' . e($lastmod) . '</lastmod></url>' . "\n";
}
echo "</urlset>\n";
