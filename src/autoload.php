<?php

declare(strict_types=1);

if (!defined('STEM_ROOT')) {
    define('STEM_ROOT', dirname(__DIR__));
}

require_once __DIR__ . '/functions.php';

spl_autoload_register(static function (string $class): void {
    $prefix = 'StemLab\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = str_replace('\\', '/', substr($class, strlen($prefix)));
    $file = STEM_ROOT . '/src/' . $relative . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});
