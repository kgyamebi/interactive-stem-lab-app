<?php

declare(strict_types=1);

define('STEM_SKIP_SESSION', true);

require __DIR__ . '/../src/bootstrap.php';

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: public, max-age=3600');
$sitemap = app_url() . '/sitemap.xml';
echo "User-agent: *\n";
echo "Allow: /\n";
echo "Disallow: /api/\n";
echo "Disallow: /admin.php\n";
echo "Disallow: /dashboard.php\n";
echo "Disallow: /profile.php\n";
echo "Disallow: /logout.php\n";
echo "Sitemap: {$sitemap}\n";
