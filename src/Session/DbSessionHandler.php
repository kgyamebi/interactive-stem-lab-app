<?php

declare(strict_types=1);

namespace StemLab\Session;

use PDO;
use SessionHandlerInterface;

final class DbSessionHandler implements SessionHandlerInterface
{
    public function __construct(private readonly PDO $pdo)
    {
    }

    public function open(string $path, string $name): bool
    {
        return true;
    }

    public function close(): bool
    {
        return true;
    }

    public function read(string $id): string
    {
        $statement = $this->pdo->prepare('SELECT payload, last_activity FROM php_sessions WHERE id = :id');
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();
        if (!is_array($row)) {
            return '';
        }
        $lifetime = (int) ini_get('session.gc_maxlifetime');
        if ($lifetime > 0 && (time() - (int) $row['last_activity']) > $lifetime) {
            $this->destroy($id);
            return '';
        }
        return (string) $row['payload'];
    }

    public function write(string $id, string $data): bool
    {
        $statement = $this->pdo->prepare(
            'INSERT INTO php_sessions (id, payload, last_activity) VALUES (:id, :payload, :ts)
             ON DUPLICATE KEY UPDATE payload = VALUES(payload), last_activity = VALUES(last_activity)'
        );
        return $statement->execute([
            'id' => $id,
            'payload' => $data,
            'ts' => time(),
        ]);
    }

    public function destroy(string $id): bool
    {
        $statement = $this->pdo->prepare('DELETE FROM php_sessions WHERE id = :id');
        return $statement->execute(['id' => $id]);
    }

    public function gc(int $max_lifetime): int|false
    {
        $statement = $this->pdo->prepare('DELETE FROM php_sessions WHERE last_activity < :cutoff');
        $statement->execute(['cutoff' => time() - $max_lifetime]);
        return $statement->rowCount();
    }
}
