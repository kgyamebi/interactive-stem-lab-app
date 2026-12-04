<?php

declare(strict_types=1);

namespace StemLab;

final class Headers
{
    public static function send(Config $config): void
    {
        $incoming = $_SERVER['HTTP_X_REQUEST_ID'] ?? '';
        if (!is_string($incoming) || !preg_match('/^[A-Za-z0-9_-]{8,64}$/', $incoming)) {
            $incoming = bin2hex(random_bytes(8));
        }
        Logger::setRequestId($incoming);
        header_remove('X-Powered-By');
        header('X-Request-Id: ' . $incoming);
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: DENY');
        header('Referrer-Policy: strict-origin-when-cross-origin');
        header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()');
        header('Cross-Origin-Opener-Policy: same-origin');
        header('Cross-Origin-Resource-Policy: same-origin');
        header('X-Permitted-Cross-Domain-Policies: none');
        $csp = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
        if (request_is_https()) {
            $csp .= '; upgrade-insecure-requests';
            header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
        }
        header('Content-Security-Policy: ' . $csp);
        header('Cache-Control: private, no-cache');

        if ($config->enforceHttps && !request_is_https()) {
            $host = $_SERVER['HTTP_HOST'] ?? '';
            $uri = $_SERVER['REQUEST_URI'] ?? '/';
            if (is_string($host) && preg_match('/^[A-Za-z0-9.-]+(?::\d+)?$/', $host) && is_string($uri) && str_starts_with($uri, '/')) {
                header('Location: https://' . $host . $uri, true, 301);
                exit;
            }
        }
    }
}
