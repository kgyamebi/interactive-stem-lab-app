<?php

declare(strict_types=1);

namespace StemLab\Repositories;

use StemLab\Cache;
use StemLab\Database;

final class PresetRepository
{
    public static function forUser(int $userId, string $simulation): array
    {
        $key = 'presets:' . $userId . ':' . $simulation;
        $cached = Cache::get($key);
        if (is_array($cached)) {
            return $cached;
        }
        $rows = Database::all(
            'SELECT id, simulation, name, params, created_at, updated_at FROM presets WHERE user_id = :user_id AND simulation = :simulation ORDER BY updated_at DESC LIMIT 20',
            ['user_id' => $userId, 'simulation' => $simulation]
        );
        $decoded = array_map([self::class, 'decode'], $rows);
        Cache::set($key, $decoded, 60);
        return $decoded;
    }

    public static function recentForUser(int $userId, int $limit = 12): array
    {
        $limit = max(1, min(50, $limit));
        $rows = Database::all(
            'SELECT id, simulation, name, params, created_at, updated_at FROM presets WHERE user_id = :user_id ORDER BY updated_at DESC LIMIT ' . $limit,
            ['user_id' => $userId]
        );
        return array_map([self::class, 'decode'], $rows);
    }

    public static function create(int $userId, string $simulation, string $name, array $params): int
    {
        $id = Database::insert(
            'INSERT INTO presets (user_id, simulation, name, params) VALUES (:user_id, :simulation, :name, :params)',
            [
                'user_id' => $userId,
                'simulation' => $simulation,
                'name' => $name,
                'params' => self::encode($params),
            ]
        );
        Cache::forget('presets:' . $userId . ':' . $simulation);
        return $id;
    }

    public static function delete(int $userId, int $id): bool
    {
        $existing = Database::one(
            'SELECT simulation FROM presets WHERE id = :id AND user_id = :user_id',
            ['id' => $id, 'user_id' => $userId]
        );
        if ($existing === null) {
            return false;
        }
        Database::execute('DELETE FROM presets WHERE id = :id AND user_id = :user_id', ['id' => $id, 'user_id' => $userId]);
        Cache::forget('presets:' . $userId . ':' . (string) $existing['simulation']);
        return true;
    }

    private static function encode(array $params): string
    {
        return json_encode($params, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    }

    private static function decode(array $row): array
    {
        $params = json_decode((string) $row['params'], true);
        $row['params'] = is_array($params) ? $params : [];
        $row['id'] = (int) $row['id'];
        return $row;
    }
}
