<?php

declare(strict_types=1);

namespace StemLab\Session;

use Redis;
use SessionHandlerInterface;

final class RedisSessionHandler implements SessionHandlerInterface
{
    public function __construct(private readonly Redis $redis, private readonly int $ttl)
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
        $value = $this->redis->get($this->key($id));
        return is_string($value) ? $value : '';
    }

    public function write(string $id, string $data): bool
    {
        return $this->redis->setex($this->key($id), $this->ttl, $data) === true;
    }

    public function destroy(string $id): bool
    {
        $this->redis->del($this->key($id));
        return true;
    }

    public function gc(int $max_lifetime): int|false
    {
        return 0;
    }

    private function key(string $id): string
    {
        return 'sess:' . $id;
    }
}
