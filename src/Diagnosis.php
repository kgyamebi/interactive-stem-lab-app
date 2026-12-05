<?php

declare(strict_types=1);

namespace StemLab;

final class Diagnosis
{
    public static function line(float $actual, ?float $min, ?float $max, string $unit, string $lever, float $perStep): string
    {
        if ($min === null && $max === null) {
            return '';
        }
        $below = $min !== null && $actual < $min;
        $above = $max !== null && $actual > $max;
        if (!$below && !$above) {
            return 'Inside the band.';
        }
        $gap = $below ? $min - $actual : $actual - $max;
        $gapText = number_format($gap, 6, '.', '');
        $place = $below ? 'short' : 'over';
        $suffix = $unit !== '' ? ' ' . $unit : '';
        if (abs($perStep) < 1e-9) {
            return ucfirst($place) . ' by ' . $gapText . $suffix . '. This step does not move the result.';
        }
        $steps = number_format($gap / abs($perStep), 1, '.', '');
        $way = ($below && $perStep > 0) || ($above && $perStep < 0) ? 'more' : 'less';
        return ucfirst($place) . ' by ' . $gapText . $suffix . '. About ' . $steps . ' ' . $way . ' ' . $lever . ' reaches the band, if nothing else changes.';
    }
}
