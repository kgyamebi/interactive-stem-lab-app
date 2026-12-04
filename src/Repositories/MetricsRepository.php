<?php

declare(strict_types=1);

namespace StemLab\Repositories;

use StemLab\Database;

final class MetricsRepository
{
    public static function insert(string $route, string $method, int $status, float $durationMs): void
    {
        Database::execute(
            'INSERT INTO request_metrics (route, method, status_code, duration_ms) VALUES (:route, :method, :status_code, :duration_ms)',
            [
                'route' => substr($route, 0, 120),
                'method' => substr($method, 0, 8),
                'status_code' => $status,
                'duration_ms' => round($durationMs, 2),
            ]
        );
    }

    public static function prune(): void
    {
        Database::execute('DELETE FROM request_metrics WHERE created_at < (UTC_TIMESTAMP() - INTERVAL 14 DAY) LIMIT 1000');
        Database::execute('DELETE FROM throttle_events WHERE created_at < (UTC_TIMESTAMP() - INTERVAL 2 DAY) LIMIT 500');
    }

    public static function summary(): array
    {
        $rows = Database::all(
            'SELECT route, status_code, duration_ms FROM request_metrics WHERE created_at > (UTC_TIMESTAMP() - INTERVAL 1 DAY) ORDER BY id DESC LIMIT 5000'
        );
        $durations = [];
        $errors = 0;
        $byRoute = [];
        foreach ($rows as $row) {
            $duration = (float) $row['duration_ms'];
            $durations[] = $duration;
            $status = (int) $row['status_code'];
            if ($status >= 500) {
                $errors++;
            }
            $route = (string) $row['route'];
            if (!isset($byRoute[$route])) {
                $byRoute[$route] = ['route' => $route, 'count' => 0, 'total' => 0.0, 'max' => 0.0];
            }
            $byRoute[$route]['count']++;
            $byRoute[$route]['total'] += $duration;
            $byRoute[$route]['max'] = max($byRoute[$route]['max'], $duration);
        }
        sort($durations);
        $count = count($durations);
        $routes = array_values($byRoute);
        usort($routes, static fn (array $a, array $b): int => $b['count'] <=> $a['count']);
        foreach ($routes as &$route) {
            $route['avg'] = $route['count'] > 0 ? round($route['total'] / $route['count'], 2) : 0;
            $route['max'] = round($route['max'], 2);
            unset($route['total']);
        }
        return [
            'samples' => $count,
            'avg_ms' => $count > 0 ? round(array_sum($durations) / $count, 2) : 0,
            'p95_ms' => self::percentile($durations, 0.95),
            'p99_ms' => self::percentile($durations, 0.99),
            'max_ms' => $count > 0 ? round(max($durations), 2) : 0,
            'error_rate' => $count > 0 ? round($errors / $count, 4) : 0,
            'routes' => array_slice($routes, 0, 8),
        ];
    }

    private static function percentile(array $sorted, float $rank): float
    {
        $count = count($sorted);
        if ($count === 0) {
            return 0.0;
        }
        $index = (int) ceil($rank * $count) - 1;
        $index = max(0, min($count - 1, $index));
        return round((float) $sorted[$index], 2);
    }
}
