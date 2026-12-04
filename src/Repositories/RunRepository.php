<?php

declare(strict_types=1);

namespace StemLab\Repositories;

use StemLab\Database;

final class RunRepository
{
    public static function create(int $userId, string $simulation, array $params, array $results): int
    {
        return Database::insert(
            'INSERT INTO runs (user_id, simulation, params, results) VALUES (:user_id, :simulation, :params, :results)',
            [
                'user_id' => $userId,
                'simulation' => $simulation,
                'params' => json_encode($params, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
                'results' => json_encode($results, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
            ]
        );
    }

    public static function forUser(int $userId, int $limit = 20): array
    {
        $limit = max(1, min(100, $limit));
        return self::decodeAll(Database::all(
            'SELECT r.id, r.user_id, r.simulation, r.params, r.results, r.created_at, u.display_name
             FROM runs r LEFT JOIN users u ON u.id = r.user_id
             WHERE r.user_id = :user_id ORDER BY r.created_at DESC LIMIT ' . $limit,
            ['user_id' => $userId]
        ));
    }

    public static function recentAll(int $limit = 40): array
    {
        $limit = max(1, min(100, $limit));
        return self::decodeAll(Database::all(
            'SELECT r.id, r.user_id, r.simulation, r.params, r.results, r.created_at, u.display_name
             FROM runs r LEFT JOIN users u ON u.id = r.user_id
             ORDER BY r.created_at DESC LIMIT ' . $limit
        ));
    }

    private static function decodeAll(array $rows): array
    {
        return array_map(static function (array $row): array {
            $params = json_decode((string) $row['params'], true);
            $results = json_decode((string) $row['results'], true);
            $row['params'] = is_array($params) ? $params : [];
            $row['results'] = is_array($results) ? $results : [];
            $row['id'] = (int) $row['id'];
            return $row;
        }, $rows);
    }
}
