<?php

declare(strict_types=1);

namespace StemLab;

final class Validator
{
    public static function email(mixed $value): ?string
    {
        if (!is_string($value)) {
            return null;
        }
        $email = strtolower(trim($value));
        if (strlen($email) > 255 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            return null;
        }
        return $email;
    }

    public static function username(mixed $value): ?string
    {
        if (!is_string($value)) {
            return null;
        }
        $username = trim($value);
        if (!preg_match('/^[A-Za-z][A-Za-z0-9_]{2,23}$/', $username)) {
            return null;
        }
        return $username;
    }

    public static function displayName(mixed $value): ?string
    {
        if (!is_string($value)) {
            return null;
        }
        $name = trim(preg_replace('/\s+/u', ' ', $value) ?? '');
        if ($name === '' || text_length($name) > 80 || preg_match('/[^\p{L}\p{N} .\'-]/u', $name)) {
            return null;
        }
        return $name;
    }

    public static function password(mixed $value): ?string
    {
        if (!is_string($value) || strlen($value) < 10 || strlen($value) > 200) {
            return null;
        }
        if (!preg_match('/[A-Za-z]/', $value) || !preg_match('/\d/', $value)) {
            return null;
        }
        return $value;
    }

    public static function presetName(mixed $value): ?string
    {
        if (!is_string($value)) {
            return null;
        }
        $name = trim(preg_replace('/\s+/u', ' ', $value) ?? '');
        if ($name === '' || text_length($name) > 60 || preg_match('/[^\p{L}\p{N} ._\-()]/u', $name)) {
            return null;
        }
        return $name;
    }

    /**
     * @return array{ok: true, params: array<string, mixed>}|array{ok: false, message: string}
     */
    public static function params(string $simulation, mixed $params): array
    {
        if (!Catalog::has($simulation) || !is_array($params)) {
            return ['ok' => false, 'message' => 'Choose a laboratory and send its controls.'];
        }
        $clean = match ($simulation) {
            'projectile' => self::projectile($params),
            'slope' => self::slope($params),
            'bounce' => self::bounce($params),
            'energy' => self::energy($params),
            'spring' => self::spring($params),
            'collision' => self::collision($params),
            'orbital' => self::orbital($params),
            'gas' => self::gas($params),
            'sort' => self::sort($params),
            'search' => self::search($params),
            default => null,
        };
        if ($clean === null) {
            return ['ok' => false, 'message' => 'Those controls could not be saved.'];
        }
        return ['ok' => true, 'params' => $clean];
    }

    /**
     * @param array<string, mixed> $meta
     * @return array<string, mixed>
     */
    public static function meta(string $simulation, array $meta): array
    {
        return match ($simulation) {
            'orbital' => [
                'planet_count' => self::intBetween($meta['planetCount'] ?? null, 0, 8) ?? 0,
            ],
            'gas' => self::gasMeta($meta),
            'sort' => [
                'comparisons' => self::intBetween($meta['comparisons'] ?? null, 0, 200000) ?? 0,
                'swaps' => self::intBetween($meta['swaps'] ?? null, 0, 200000) ?? 0,
                'status' => self::shortText($meta['status'] ?? 'ready'),
            ],
            'search' => [
                'steps' => self::intBetween($meta['steps'] ?? null, 0, 10000) ?? 0,
                'found' => (bool) ($meta['found'] ?? false),
                'index' => self::intBetween($meta['index'] ?? null, -1, 500) ?? -1,
            ],
            default => [],
        };
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, float>|null
     */
    private static function slope(array $params): ?array
    {
        $angle = self::num($params['angle'] ?? null, 0, 85);
        $velocity = self::num($params['velocity'] ?? null, 5, 80);
        $incline = self::num($params['incline'] ?? null, -30, 60);
        $gravity = self::num($params['gravity'] ?? null, 0.5, 25);
        if ($angle === null || $velocity === null || $incline === null || $gravity === null) {
            return null;
        }
        return [
            'angle' => round($angle, 4),
            'velocity' => round($velocity, 4),
            'incline' => round($incline, 4),
            'gravity' => round($gravity, 5),
        ];
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, float>|null
     */
    private static function bounce(array $params): ?array
    {
        $height = self::num($params['height'] ?? null, 0.5, 40);
        $restitution = self::num($params['restitution'] ?? null, 0, 1);
        $gravity = self::num($params['gravity'] ?? null, 0.5, 25);
        if ($height === null || $restitution === null || $gravity === null) {
            return null;
        }
        return [
            'height' => round($height, 4),
            'restitution' => round($restitution, 4),
            'gravity' => round($gravity, 5),
        ];
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, float>|null
     */
    private static function energy(array $params): ?array
    {
        $mass = self::num($params['mass'] ?? null, 0.1, 50);
        $speed = self::num($params['speed'] ?? null, 0, 80);
        $height = self::num($params['height'] ?? null, 0, 40);
        $gravity = self::num($params['gravity'] ?? null, 0.5, 25);
        if ($mass === null || $speed === null || $height === null || $gravity === null) {
            return null;
        }
        return [
            'mass' => round($mass, 4),
            'speed' => round($speed, 4),
            'height' => round($height, 4),
            'gravity' => round($gravity, 5),
        ];
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, float>|null
     */
    private static function spring(array $params): ?array
    {
        $mass = self::num($params['mass'] ?? null, 0.1, 20);
        $stiffness = self::num($params['stiffness'] ?? null, 0.5, 200);
        $amplitude = self::num($params['amplitude'] ?? null, 0.05, 3);
        if ($mass === null || $stiffness === null || $amplitude === null) {
            return null;
        }
        return [
            'mass' => round($mass, 4),
            'stiffness' => round($stiffness, 4),
            'amplitude' => round($amplitude, 4),
        ];
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, float>|null
     */
    private static function collision(array $params): ?array
    {
        $m1 = self::num($params['m1'] ?? null, 0.1, 20);
        $u1 = self::num($params['u1'] ?? null, -20, 20);
        $m2 = self::num($params['m2'] ?? null, 0.1, 20);
        $u2 = self::num($params['u2'] ?? null, -20, 20);
        $restitution = self::num($params['restitution'] ?? null, 0, 1);
        if ($m1 === null || $u1 === null || $m2 === null || $u2 === null || $restitution === null) {
            return null;
        }
        return [
            'm1' => round($m1, 4),
            'u1' => round($u1, 4),
            'm2' => round($m2, 4),
            'u2' => round($u2, 4),
            'restitution' => round($restitution, 4),
        ];
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, float>|null
     */
    private static function projectile(array $params): ?array
    {
        $angle = self::num($params['angle'] ?? null, 0, 90);
        $velocity = self::num($params['velocity'] ?? null, 5, 120);
        $gravity = self::num($params['gravity'] ?? null, 0.5, 25);
        if ($angle === null || $velocity === null || $gravity === null) {
            return null;
        }
        return [
            'angle' => round($angle, 4),
            'velocity' => round($velocity, 4),
            'gravity' => round($gravity, 5),
        ];
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>|null
     */
    private static function orbital(array $params): ?array
    {
        $mass = self::num($params['starMass'] ?? null, 80, 900);
        $planets = $params['planets'] ?? [];
        if ($mass === null || !is_array($planets) || count($planets) > 8) {
            return null;
        }
        $clean = [];
        foreach ($planets as $planet) {
            if (!is_array($planet)) {
                return null;
            }
            $x = self::num($planet['x'] ?? null, -500, 1500);
            $y = self::num($planet['y'] ?? null, -500, 1200);
            $vx = self::num($planet['vx'] ?? null, -4000, 4000);
            $vy = self::num($planet['vy'] ?? null, -4000, 4000);
            if ($x === null || $y === null || $vx === null || $vy === null) {
                return null;
            }
            $clean[] = [
                'x' => round($x, 6),
                'y' => round($y, 6),
                'vx' => round($vx, 6),
                'vy' => round($vy, 6),
            ];
        }
        return ['starMass' => round($mass, 4), 'planets' => $clean];
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, float|int>|null
     */
    private static function gas(array $params): ?array
    {
        $temperature = self::num($params['temperature'] ?? null, 80, 900);
        $particles = self::intBetween($params['particles'] ?? null, 80, 360);
        if ($temperature === null || $particles === null) {
            return null;
        }
        $clean = ['temperature' => round($temperature, 1), 'particles' => $particles];
        $seed = self::optionalSeed($params);
        if ($seed !== null) {
            $clean['seed'] = $seed;
        }
        return $clean;
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>|null
     */
    private static function sort(array $params): ?array
    {
        $algorithm = $params['algorithm'] ?? '';
        $size = self::intBetween($params['size'] ?? null, 5, 64);
        $speed = self::intBetween($params['speed'] ?? null, 1, 100);
        if (!in_array($algorithm, ['bubble', 'insertion', 'quick'], true) || $size === null || $speed === null) {
            return null;
        }
        $clean = ['algorithm' => $algorithm, 'size' => $size, 'speed' => $speed];
        $values = self::valueList($params['values'] ?? null, $size, 0, 200);
        if ($values !== null) {
            $clean['values'] = $values;
        }
        $seed = self::optionalSeed($params);
        if ($seed !== null) {
            $clean['seed'] = $seed;
        }
        return $clean;
    }

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>|null
     */
    private static function search(array $params): ?array
    {
        $algorithm = $params['algorithm'] ?? '';
        $size = self::intBetween($params['size'] ?? null, 5, 48);
        $speed = self::intBetween($params['speed'] ?? null, 1, 100);
        $target = self::intBetween($params['target'] ?? null, 0, 999);
        if (!in_array($algorithm, ['linear', 'binary'], true) || $size === null || $speed === null || $target === null) {
            return null;
        }
        $clean = ['algorithm' => $algorithm, 'size' => $size, 'speed' => $speed, 'target' => $target];
        if ($algorithm === 'linear') {
            $clean['shuffled'] = !empty($params['shuffled']);
        }
        $values = self::valueList($params['values'] ?? null, $size, 0, 999);
        if ($values !== null) {
            $clean['values'] = $values;
        }
        $seed = self::optionalSeed($params);
        if ($seed !== null) {
            $clean['seed'] = $seed;
        }
        return $clean;
    }

    /**
     * @param array<string, mixed> $meta
     * @return array<string, float|int>
     */
    private static function gasMeta(array $meta): array
    {
        $clean = [
            'temperature' => self::num($meta['temperature'] ?? null, 80, 900) ?? 300,
            'mean_speed' => self::num($meta['meanSpeed'] ?? null, 0, 5000) ?? 0,
            'pressure_index' => self::num($meta['pressureIndex'] ?? null, 0, 1000000) ?? 0,
        ];
        $sem = self::num($meta['meanSem'] ?? null, 0, 5000);
        if ($sem !== null) {
            $clean['mean_sem'] = $sem;
        }
        $seed = self::intBetween($meta['seed'] ?? null, 1, 4294967295);
        if ($seed !== null) {
            $clean['seed'] = $seed;
        }
        return $clean;
    }

    /**
     * @param array<string, mixed> $params
     */
    private static function optionalSeed(array $params): ?int
    {
        if (!array_key_exists('seed', $params) || $params['seed'] === null || $params['seed'] === '') {
            return null;
        }
        return self::intBetween($params['seed'], 1, 4294967295);
    }

    /**
     * @return list<int>|null
     */
    private static function valueList(mixed $values, int $size, int $min, int $max): ?array
    {
        if (!is_array($values) || count($values) !== $size) {
            return null;
        }
        $clean = [];
        foreach ($values as $value) {
            $int = self::intBetween($value, $min, $max);
            if ($int === null) {
                return null;
            }
            $clean[] = $int;
        }
        return $clean;
    }

    private static function num(mixed $value, float $min, float $max): ?float
    {
        if (is_string($value) && is_numeric($value)) {
            $value += 0;
        }
        if (!is_int($value) && !is_float($value)) {
            return null;
        }
        $number = (float) $value;
        if (!is_finite($number) || $number < $min || $number > $max) {
            return null;
        }
        return $number;
    }

    private static function intBetween(mixed $value, int $min, int $max): ?int
    {
        $number = self::num($value, $min, $max);
        if ($number === null) {
            return null;
        }
        $int = (int) round($number);
        if ($int < $min || $int > $max) {
            return null;
        }
        return $int;
    }

    private static function shortText(mixed $value): string
    {
        if (!is_string($value)) {
            return 'ready';
        }
        $text = trim($value);
        if ($text === '' || text_length($text) > 40 || preg_match('/[^\p{L}\p{N} ._-]/u', $text)) {
            return 'ready';
        }
        return $text;
    }
}
