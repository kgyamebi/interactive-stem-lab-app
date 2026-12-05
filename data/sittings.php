<?php

declare(strict_types=1);

/**
 * One sample hand-in for each week.
 * `sealed` is the number written before the run. `controls` are the bench
 * settings used afterward. Tests recompute the measurement from the formulas.
 * These rows are worked examples, not records from a real class.
 *
 * @return list<array<string, mixed>>
 */
$g = 9.80665;

return [
    ['week' => 1, 'student' => 'Sample A', 'sealed' => 96.0, 'lab' => 'projectile', 'metric' => 'distance', 'controls' => ['angle' => 35, 'velocity' => 32, 'gravity' => $g]],
    ['week' => 2, 'student' => 'Sample A', 'sealed' => 104.0, 'lab' => 'projectile', 'metric' => 'distance', 'controls' => ['angle' => 40, 'velocity' => 32.5, 'gravity' => $g]],
    ['week' => 3, 'student' => 'Sample B', 'sealed' => 44.0, 'lab' => 'slope', 'metric' => 'range', 'controls' => ['angle' => 50, 'velocity' => 22, 'incline' => 10, 'gravity' => $g]],
    ['week' => 4, 'student' => 'Sample B', 'sealed' => -6.0, 'lab' => 'slope', 'metric' => 'gap', 'controls' => ['angle' => 45, 'velocity' => 28, 'incline' => 5, 'gravity' => $g]],
    ['week' => 5, 'student' => 'Sample C', 'sealed' => 1.8, 'lab' => 'bounce', 'metric' => 'next_height', 'controls' => ['height' => 8, 'restitution' => 0.5, 'gravity' => $g]],
    ['week' => 6, 'student' => 'Sample C', 'sealed' => 0.45, 'lab' => 'bounce', 'metric' => 'second_height', 'controls' => ['height' => 8, 'restitution' => 0.5, 'gravity' => $g]],
    ['week' => 7, 'student' => 'Sample D', 'sealed' => 24.0, 'lab' => 'energy', 'metric' => 'total', 'controls' => ['mass' => 1, 'speed' => 5, 'height' => 1, 'gravity' => $g]],
    ['week' => 8, 'student' => 'Sample D', 'sealed' => 9.0, 'lab' => 'energy', 'metric' => 'apex', 'controls' => ['mass' => 1, 'speed' => 12, 'height' => 2, 'gravity' => $g]],
    ['week' => 9, 'student' => 'Sample E', 'sealed' => 2.2, 'lab' => 'spring', 'metric' => 'period', 'controls' => ['mass' => 1, 'stiffness' => 8, 'amplitude' => 0.4]],
    ['week' => 10, 'student' => 'Sample E', 'sealed' => 4.0, 'lab' => 'spring', 'metric' => 'stored', 'controls' => ['mass' => 1, 'stiffness' => 20, 'amplitude' => 0.6]],
    ['week' => 11, 'student' => 'Sample F', 'sealed' => 4.0, 'lab' => 'collision', 'metric' => 'v2', 'controls' => ['m1' => 1, 'u1' => 4, 'm2' => 1, 'u2' => 0, 'restitution' => 1]],
    ['week' => 12, 'student' => 'Sample F', 'sealed' => 1.4, 'lab' => 'collision', 'metric' => 'v2', 'controls' => ['m1' => 1, 'u1' => 4, 'm2' => 2, 'u2' => 0, 'restitution' => 0]],
];
