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
            'time' => round($time, 4),
            'max_height' => round($height, 4),
            'distance' => round($distance, 4),
            'vx' => round($vx, 4),
            'vy' => round($vy, 4),
        ];
    }
}
