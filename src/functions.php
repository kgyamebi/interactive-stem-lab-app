<?php

declare(strict_types=1);

function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function request_is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        return true;
    }
    $config = \StemLab\Config::tryGet();
    $proto = strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''));
    return $config !== null && $config->trustProxy && $proto === 'https';
}

function app_url(): string
{
    $configured = \StemLab\Config::get()->appUrl;
    if ($configured !== '') {
        return rtrim($configured, '/');
    }
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    if (!is_string($host) || !preg_match('/^[A-Za-z0-9.-]+(?::\d+)?$/', $host)) {
        $host = 'localhost';
    }
    return (request_is_https() ? 'https' : 'http') . '://' . $host;
}

function current_path(): string
{
    $uri = $_SERVER['REQUEST_URI'] ?? '/';
    $path = parse_url(is_string($uri) ? $uri : '/', PHP_URL_PATH);
    if (!is_string($path) || $path === '') {
        return '/';
    }
    return $path;
}

function allowed_paths(): array
{
    return [
        '/',
        '/login.php',
        '/register.php',
        '/dashboard.php',
        '/profile.php',
        '/admin.php',
        '/privacy.php',
        '/terms.php',
        '/course.php',
        '/class.php',
        '/room.php',
        '/department.php',
        '/verify.php',
        '/simulations/projectile.php',
        '/simulations/slope.php',
        '/simulations/bounce.php',
        '/simulations/energy.php',
        '/simulations/spring.php',
        '/simulations/collision.php',
        '/simulations/orbital.php',
        '/simulations/gas.php',
        '/simulations/sort.php',
        '/simulations/search.php',
    ];
}

function safe_path(?string $next, string $fallback = '/dashboard.php'): string
{
    if (!is_string($next) || $next === '') {
        return $fallback;
    }
    if (!str_starts_with($next, '/') || str_starts_with($next, '//') || str_contains($next, '\\') || preg_match('/[\r\n]/', $next)) {
        return $fallback;
    }
    $path = parse_url($next, PHP_URL_PATH);
    if (!is_string($path) || !in_array($path, allowed_paths(), true)) {
        return $fallback;
    }
    return $path;
}

function safe_return(string $fallback = '/'): string
{
    $ref = $_SERVER['HTTP_REFERER'] ?? '';
    if (!is_string($ref) || $ref === '') {
        return $fallback;
    }
    $parts = parse_url($ref);
    if (!is_array($parts)) {
        return $fallback;
    }
    $host = $parts['host'] ?? '';
    $port = isset($parts['port']) ? ':' . $parts['port'] : '';
    $requestHost = $_SERVER['HTTP_HOST'] ?? '';
    $appHost = (string) (parse_url(app_url(), PHP_URL_HOST) ?? '');
    $appPort = parse_url(app_url(), PHP_URL_PORT);
    $appHostPort = $appHost . (is_int($appPort) ? ':' . $appPort : '');
    $candidate = $host . $port;
    if ($candidate !== $requestHost && $candidate !== $appHostPort && $host !== $appHost) {
        return $fallback;
    }
    return safe_path($parts['path'] ?? '', $fallback);
}

function redirect(string $path, int $status = 303): never
{
    header('Location: ' . $path, true, $status);
    exit;
}

function client_ip(): string
{
    $remote = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $remote = is_string($remote) && filter_var($remote, FILTER_VALIDATE_IP) ? $remote : '0.0.0.0';
    $config = \StemLab\Config::tryGet();
    if ($config === null || !$config->trustProxy) {
        return $remote;
    }
    $xff = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    if (!is_string($xff) || $xff === '') {
        return $remote;
    }
    $first = trim(explode(',', $xff)[0]);
    return filter_var($first, FILTER_VALIDATE_IP) ? $first : $remote;
}

function expects_json(): bool
{
    $accept = strtolower((string) ($_SERVER['HTTP_ACCEPT'] ?? ''));
    $path = current_path();
    if (str_starts_with($path, '/api/')) {
        if (str_contains($accept, 'text/html') && !str_contains($accept, 'application/json')) {
            return false;
        }
        return true;
    }
    return str_contains($accept, 'application/json');
}

function json_response(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}

function json_error(string $code, string $message, int $status): never
{
    json_response([
        'error' => [
            'code' => $code,
            'message' => $message,
            'reference' => \StemLab\Logger::requestId(),
        ],
    ], $status);
}

function request_body(): array
{
    $type = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
    if (str_contains($type, 'application/json')) {
        $raw = file_get_contents('php://input');
        if (!is_string($raw)) {
            json_error('payload', 'The request body could not be read.', 400);
        }
        if (strlen($raw) > 20000) {
            json_error('rejected', 'That request could not be processed.', 413);
        }
        if (trim($raw) === '') {
            return [];
        }
        try {
            $data = json_decode($raw, true, 16, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            json_error('rejected', 'That request could not be processed.', 400);
        }
        return is_array($data) ? $data : [];
    }
    return $_POST;
}

function asset(string $path): string
{
    $relative = ltrim($path, '/');
    $config = \StemLab\Config::get();
    if (!$config->isLocal() && preg_match('/\.(css|js)$/', $relative) === 1) {
        $min = (string) preg_replace('/\.(css|js)$/', '.min.$1', $relative);
        if (is_file(STEM_ROOT . '/public/assets/' . $min)) {
            $relative = $min;
        }
    }
    $full = STEM_ROOT . '/public/assets/' . $relative;
    $version = is_file($full) ? (string) filemtime($full) : '1';
    $cdn = rtrim(\StemLab\Config::get()->assetCdn, '/');
    $url = ($cdn !== '' ? $cdn : '') . '/assets/' . $relative;
    return $url . '?v=' . $version;
}

function csrf_field(): string
{
    $token = session_status() === PHP_SESSION_ACTIVE ? \StemLab\Csrf::token() : '';
    return '<input type="hidden" name="_csrf" value="' . e($token) . '">';
}

function iso_time(?string $mysql): string
{
    if ($mysql === null || $mysql === '') {
        return '';
    }
    try {
        $dt = new DateTimeImmutable($mysql, new DateTimeZone('UTC'));
    } catch (Exception) {
        return '';
    }
    return $dt->format('Y-m-d\TH:i:s\Z');
}

function uuid_v4(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    $hex = bin2hex($bytes);
    return substr($hex, 0, 8) . '-' . substr($hex, 8, 4) . '-' . substr($hex, 12, 4) . '-' . substr($hex, 16, 4) . '-' . substr($hex, 20, 12);
}

function flash(string $message, string $type = 'ok'): void
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        return;
    }
    $_SESSION['flash'] = ['message' => $message, 'type' => $type === 'error' ? 'error' : 'ok'];
}

function take_flash(): ?array
{
    if (session_status() !== PHP_SESSION_ACTIVE) {
        return null;
    }
    $flash = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    if (!is_array($flash) || !isset($flash['message'], $flash['type'])) {
        return null;
    }
    return ['message' => (string) $flash['message'], 'type' => (string) $flash['type']];
}

function nav_attr(string $href): string
{
    return current_path() === $href ? ' aria-current="page"' : '';
}

function stem_opening(string $lab): string
{
    $shown = static function (float $value): string {
        return number_format($value, 6, '.', '');
    };
    return match ($lab) {
        'projectile' => 'Opens at ' . $shown(\StemLab\Simulations\Formulas::projectile(55, 28, 9.80665)['distance']) . ' m.',
        'slope' => 'Opens at ' . $shown(\StemLab\Simulations\Formulas::slope(45, 28, 15, 9.80665)['range']) . ' m along the slope. The same throw on flat ground is ' . $shown(\StemLab\Simulations\Formulas::slope(45, 28, 15, 9.80665)['flat']) . ' m.',
        'bounce' => 'Opens at ' . $shown(\StemLab\Simulations\Formulas::bounce(8, 0.8, 9.80665)['next_height']) . ' m, then ' . $shown(\StemLab\Simulations\Formulas::bounce(8, 0.8, 9.80665)['second_height']) . ' m.',
        'energy' => 'Opens at ' . $shown(\StemLab\Simulations\Formulas::energy(1, 8, 2, 9.80665)['total']) . ' J.',
        'spring' => 'Opens at ' . $shown(\StemLab\Simulations\Formulas::spring(1, 20, 0.4)['period']) . ' s.',
        'collision' => 'Opens at ' . $shown(\StemLab\Simulations\Formulas::collision(1, 4, 2, 0, 1)['v2']) . ' m/s. Momentum stays ' . $shown(\StemLab\Simulations\Formulas::collision(1, 4, 2, 0, 1)['momentum']) . '.',
        default => '',
    };
}

function text_length(string $value): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($value);
    }
    $count = preg_match_all('/./u', $value);
    return $count === false ? strlen($value) : $count;
}

function stem_render(string $template, array $data = [], int $status = 200): void
{
    http_response_code($status);
    $sessionOn = session_status() === PHP_SESSION_ACTIVE;
    $user = $sessionOn ? \StemLab\Auth::user() : null;
    if (is_array($user)) {
        unset($user['password_hash']);
    }
    $vars = $data;
    $vars['user'] = $user;
    $vars['csrf'] = $sessionOn ? \StemLab\Csrf::token() : '';
    $vars['title'] = (string) ($data['title'] ?? 'Interactive STEM Lab');
    $vars['description'] = (string) ($data['description'] ?? 'Five interactive laboratories for motion, gravity, gases, sorting, and search.');
    $vars['robots'] = (string) ($data['robots'] ?? 'index, follow');
    $vars['scripts'] = is_array($data['scripts'] ?? null) ? $data['scripts'] : [];
    $vars['bodyClass'] = (string) ($data['bodyClass'] ?? '');
    $vars['labId'] = (string) ($data['labId'] ?? '');
    $vars['labs'] = \StemLab\Catalog::all();
    $vars['course'] = \StemLab\Catalog::course();
    $vars['syllabus'] = \StemLab\Catalog::syllabus();
    $vars['flashMessage'] = take_flash();
    $vars['year'] = gmdate('Y');
    $vars['consentSet'] = isset($_COOKIE['stem_consent']) && is_string($_COOKIE['stem_consent']) && $_COOKIE['stem_consent'] !== '';
    $vars['canonical'] = app_url() . current_path();
    $file = STEM_ROOT . '/templates/' . $template . '.php';
    if (!is_file($file)) {
        throw new RuntimeException('Missing template ' . $template);
    }
    ob_start();
    (static function () use ($file, $vars): void {
        extract($vars, EXTR_SKIP);
        include $file;
    })();
    $content = (string) ob_get_clean();
    $vars['content'] = $content;
    (static function () use ($vars): void {
        extract($vars, EXTR_SKIP);
        include STEM_ROOT . '/templates/layout.php';
    })();
}
