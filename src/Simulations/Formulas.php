<?php

declare(strict_types=1);

namespace StemLab\Simulations;

final class Formulas
{
    /**
     * @return array{time: float, max_height: float, distance: float, vx: float, vy: float}
     */
    public static function projectile(float $angleDeg, float $velocity, float $gravity): array
    {
        $radians = deg2rad($angleDeg);
        $vx = $velocity * cos($radians);
        $vy = $velocity * sin($radians);
        $time = $gravity > 0 ? (2 * $vy) / $gravity : 0.0;
        $height = $gravity > 0 ? ($vy ** 2) / (2 * $gravity) : 0.0;
        $distance = $vx * $time;
        return [
            'time' => round($time, 6),
            'max_height' => round($height, 6),
            'distance' => round($distance, 6),
            'vx' => round($vx, 6),
            'vy' => round($vy, 6),
        ];
    }

    /**
     * Range along a straight incline. The incline angle is measured from the horizontal.
     *
     * @return array{time: float, horizontal: float, range: float, flat: float, gap: float}
     */
    public static function slope(float $angleDeg, float $velocity, float $inclineDeg, float $gravity): array
    {
        $theta = deg2rad($angleDeg);
        $alpha = deg2rad($inclineDeg);
        $vx = $velocity * cos($theta);
        $vy = $velocity * sin($theta);
        $lift = $vy - $vx * tan($alpha);
        $time = ($gravity > 0 && $lift > 0) ? (2 * $lift) / $gravity : 0.0;
        $horizontal = $vx * $time;
        $cosine = cos($alpha);
        $range = abs($cosine) > 1e-9 ? $horizontal / $cosine : 0.0;
        $range = max(0.0, $range);
        $flatTime = ($gravity > 0 && $vy > 0) ? (2 * $vy) / $gravity : 0.0;
        $flat = max(0.0, $vx * $flatTime);
        return [
            'time' => round($time, 6),
            'horizontal' => round($horizontal, 6),
            'range' => round($range, 6),
            'flat' => round($flat, 6),
            'gap' => round($range - $flat, 6),
        ];
    }

    /**
     * @return array{next_height: float, fall_time: float, second_height: float, third_height: float}
     */
    public static function bounce(float $height, float $restitution, float $gravity): array
    {
        $next = $restitution * $restitution * $height;
        $second = $restitution * $restitution * $next;
        $third = $restitution * $restitution * $second;
        $fall = ($gravity > 0 && $height > 0) ? sqrt((2 * $height) / $gravity) : 0.0;
        return [
            'next_height' => round($next, 6),
            'second_height' => round($second, 6),
            'third_height' => round($third, 6),
            'fall_time' => round($fall, 6),
        ];
    }

    /**
     * @return array{kinetic: float, potential: float, total: float, apex: float}
     */
    public static function energy(float $mass, float $speed, float $height, float $gravity): array
    {
        $kinetic = 0.5 * $mass * $speed * $speed;
        $potential = $mass * $gravity * $height;
        $apex = $gravity > 0 ? $height + ($speed * $speed) / (2 * $gravity) : $height;
        return [
            'kinetic' => round($kinetic, 6),
            'potential' => round($potential, 6),
            'total' => round($kinetic + $potential, 6),
            'apex' => round($apex, 6),
        ];
    }

    /**
     * @return array{period: float, energy: float}
     */
    public static function spring(float $mass, float $stiffness, float $amplitude): array
    {
        $period = 2 * M_PI * sqrt($mass / $stiffness);
        $energy = 0.5 * $stiffness * $amplitude * $amplitude;
        return [
            'period' => round($period, 6),
            'energy' => round($energy, 6),
        ];
    }

    /**
     * One-dimensional collision with a coefficient of restitution.
     *
     * @return array{v1: float, v2: float, momentum: float, momentum_after: float}
     */
    public static function collision(float $m1, float $u1, float $m2, float $u2, float $restitution): array
    {
        $total = $m1 + $m2;
        $approach = $u1 - $u2;
        $v1 = ($m1 * $u1 + $m2 * $u2 - $m2 * $restitution * $approach) / $total;
        $v2 = ($m1 * $u1 + $m2 * $u2 + $m1 * $restitution * $approach) / $total;
        $before = $m1 * $u1 + $m2 * $u2;
        return [
            'v1' => round($v1, 6),
            'v2' => round($v2, 6),
            'momentum' => round($before, 6),
            'momentum_after' => round($m1 * $v1 + $m2 * $v2, 6),
        ];
    }

    /**
     * Closed-form results stored with a logged run. Null when the lab has no single formula.
     *
     * @param array<string, mixed> $params
     * @return array<string, float>|null
     */
    public static function record(string $lab, array $params): ?array
    {
        return match ($lab) {
            'projectile' => self::projectile((float) $params['angle'], (float) $params['velocity'], (float) $params['gravity']),
            'slope' => self::slope((float) $params['angle'], (float) $params['velocity'], (float) $params['incline'], (float) $params['gravity']),
            'bounce' => self::bounce((float) $params['height'], (float) $params['restitution'], (float) $params['gravity']),
            'energy' => self::energy((float) $params['mass'], (float) $params['speed'], (float) $params['height'], (float) $params['gravity']),
            'spring' => self::spring((float) $params['mass'], (float) $params['stiffness'], (float) $params['amplitude']),
            'collision' => self::collision((float) $params['m1'], (float) $params['u1'], (float) $params['m2'], (float) $params['u2'], (float) $params['restitution']),
            default => null,
        };
    }

    /**
     * The number a class assignment marks. Null when the lab has no closed form.
     *
     * @param array<string, mixed> $params
     */
    public static function mark(string $lab, array $params, ?string $metric = null): ?float
    {
        $metric = $metric ?? '';
        if ($lab === 'slope' && $metric === 'gap') {
            return self::slope((float) $params['angle'], (float) $params['velocity'], (float) $params['incline'], (float) $params['gravity'])['gap'];
        }
        if ($lab === 'bounce' && $metric === 'second_height') {
            return self::bounce((float) $params['height'], (float) $params['restitution'], (float) $params['gravity'])['second_height'];
        }
        if ($lab === 'energy' && $metric === 'apex') {
            return self::energy((float) $params['mass'], (float) $params['speed'], (float) $params['height'], (float) $params['gravity'])['apex'];
        }
        if ($lab === 'spring' && $metric === 'stored') {
            return self::spring((float) $params['mass'], (float) $params['stiffness'], (float) $params['amplitude'])['energy'];
        }
        return match ($lab) {
            'projectile' => self::projectile((float) $params['angle'], (float) $params['velocity'], (float) $params['gravity'])['distance'],
            'slope' => self::slope((float) $params['angle'], (float) $params['velocity'], (float) $params['incline'], (float) $params['gravity'])['range'],
            'bounce' => self::bounce((float) $params['height'], (float) $params['restitution'], (float) $params['gravity'])['next_height'],
            'energy' => self::energy((float) $params['mass'], (float) $params['speed'], (float) $params['height'], (float) $params['gravity'])['total'],
            'spring' => self::spring((float) $params['mass'], (float) $params['stiffness'], (float) $params['amplitude'])['period'],
            'collision' => self::collision((float) $params['m1'], (float) $params['u1'], (float) $params['m2'], (float) $params['u2'], (float) $params['restitution'])['v2'],
            'gas' => round(165 * sqrt(((float) $params['temperature']) / 300), 6),
            default => null,
        };
    }

    /**
     * Linear drag, b = 0.08 per second, stepped. This is the contrast with the vacuum closed form, not the mark.
     */
    public static function dragLanding(float $angleDeg, float $velocity, float $gravity, float $drag = 0.08): float
    {
        $radians = deg2rad($angleDeg);
        $vx = $velocity * cos($radians);
        $vy = $velocity * sin($radians);
        $x = 0.0;
        $y = 0.0;
        $dt = 0.0005;
        for ($steps = 0; $steps < 40000; $steps++) {
            $vx += (-$drag * $vx) * $dt;
            $vy += (-$gravity - $drag * $vy) * $dt;
            $x += $vx * $dt;
            $y += $vy * $dt;
            if ($steps > 20 && $y <= 0.0) {
                break;
            }
        }
        return round(max(0.0, $x), 6);
    }

    /**
     * A coarse Euler step of one circular orbit. The relative energy change belongs to the stepper.
     */
    public static function coarseOrbitDrift(): float
    {
        $gm = 14000.0;
        $x = 200.0;
        $y = 0.0;
        $speed = sqrt($gm / 200.0);
        $vx = 0.0;
        $vy = $speed;
        $dt = 0.2;
        $energy = static function (float $px, float $py, float $sx, float $sy) use ($gm): float {
            $radius = hypot($px, $py);
            if ($radius < 1.0) {
                return 0.0;
            }
            return 0.5 * ($sx * $sx + $sy * $sy) - $gm / $radius;
        };
        $start = $energy($x, $y, $vx, $vy);
        if (abs($start) < 1e-9) {
            return 0.0;
        }
        for ($step = 0; $step < 400; $step++) {
            $radius = hypot($x, $y);
            if ($radius < 1.0) {
                break;
            }
            $scale = $gm / ($radius ** 3);
            $vx += (-$scale * $x) * $dt;
            $vy += (-$scale * $y) * $dt;
            $x += $vx * $dt;
            $y += $vy * $dt;
        }
        return ($energy($x, $y, $vx, $vy) - $start) / abs($start);
    }

    public static function insertionComparisons(array $values): int
    {
        $count = 0;
        $n = count($values);
        for ($i = 1; $i < $n; $i++) {
            $key = $values[$i];
            $j = $i - 1;
            while ($j >= 0) {
                $count++;
                if ($values[$j] <= $key) {
                    break;
                }
                $values[$j + 1] = $values[$j];
                $j--;
            }
            $values[$j + 1] = $key;
        }
        return $count;
    }

    /**
     * Binary search on a row that was never sorted. The target 2 is present and the search misses it.
     */
    public static function binaryMissesUnsorted(): bool
    {
        $row = [3, 1, 4, 2];
        $goal = 2;
        $lo = 0;
        $hi = count($row) - 1;
        while ($lo <= $hi) {
            $mid = intdiv($lo + $hi, 2);
            if ($row[$mid] === $goal) {
                return false;
            }
            if ($row[$mid] < $goal) {
                $lo = $mid + 1;
            } else {
                $hi = $mid - 1;
            }
        }
        return in_array($goal, $row, true);
    }
}
