<?php

declare(strict_types=1);

namespace StemLab;

use PDO;
use PDOException;
use PDOStatement;

final class Database
{
    private static ?PDO $pdo = null;

    public static function pdo(): PDO
    {
        if (self::$pdo instanceof PDO) {
            return self::$pdo;
        }
        $config = Config::get();
        if ($config->dbName === '' || $config->dbUser === '') {
            throw new \RuntimeException('Database settings are missing.');
        }
        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
            $config->dbHost,
            $config->dbPort,
            $config->dbName
        );
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];
        if ($config->dbPersistent) {
            $options[PDO::ATTR_PERSISTENT] = true;
        }
        if (defined('PDO::MYSQL_ATTR_MULTI_STATEMENTS')) {
            $options[PDO::MYSQL_ATTR_MULTI_STATEMENTS] = false;
        }
        if (defined('PDO::MYSQL_ATTR_CONNECT_TIMEOUT')) {
            $options[PDO::MYSQL_ATTR_CONNECT_TIMEOUT] = 3;
        }
        try {
            $pdo = new PDO($dsn, $config->dbUser, $config->dbPass, $options);
        } catch (PDOException $exception) {
            Logger::error('db.connection_failed', ['error' => $exception->getMessage()]);
            throw $exception;
        }
        $pdo->exec("SET time_zone = '+00:00'");
        self::$pdo = $pdo;
        return $pdo;
    }

    public static function run(string $sql, array $params = []): PDOStatement
    {
        $statement = self::pdo()->prepare($sql);
        $started = microtime(true);
        $statement->execute($params);
        $elapsed = (microtime(true) - $started) * 1000;
        if ($elapsed >= Config::get()->dbSlowMs) {
            Logger::warning('db.slow_query', [
                'duration_ms' => round($elapsed, 2),
                'sql' => self::summarize($sql),
            ]);
        }
        return $statement;
    }

    public static function all(string $sql, array $params = []): array
    {
        return self::run($sql, $params)->fetchAll();
    }

    public static function one(string $sql, array $params = []): ?array
    {
        $row = self::run($sql, $params)->fetch();
        return is_array($row) ? $row : null;
    }

    public static function execute(string $sql, array $params = []): int
    {
        return self::run($sql, $params)->rowCount();
    }

    public static function insert(string $sql, array $params = []): int
    {
        self::run($sql, $params);
        return (int) self::pdo()->lastInsertId();
    }

    private static function summarize(string $sql): string
    {
        $collapsed = preg_replace('/\s+/', ' ', trim($sql)) ?? trim($sql);
        return substr($collapsed, 0, 300);
    }
}
