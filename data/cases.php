<?php

declare(strict_types=1);

/**
 * One real decision for each course week.
 * The sentence names who must write a number before the bench reveals one.
 * It does not state the miss, and it is not a record from a real class.
 *
 * @return array<int, array{week: int, lab: string, who: string, line: string}>
 */
return [
    1 => [
        'week' => 1,
        'lab' => 'projectile',
        'who' => 'A groundskeeper',
        'line' => 'A groundskeeper on a flat pitch writes how far the sprinkler will land before opening the valve.',
    ],
    2 => [
        'week' => 2,
        'lab' => 'projectile',
        'who' => 'A coach',
        'line' => 'A coach on a sports field writes the throw distance before the ball leaves the hand.',
    ],
    3 => [
        'week' => 3,
        'lab' => 'slope',
        'who' => 'A surveyor',
        'line' => 'A surveyor on a rising path writes the distance along the slope before the throw.',
    ],
    4 => [
        'week' => 4,
        'lab' => 'slope',
        'who' => 'A surveyor',
        'line' => 'The surveyor writes how the slope landing differs from the landing on flat ground.',
    ],
    5 => [
        'week' => 5,
        'lab' => 'bounce',
        'who' => 'A technician',
        'line' => 'A technician dropping a handset onto a rubber mat writes the height of the next bounce.',
    ],
    6 => [
        'week' => 6,
        'lab' => 'bounce',
        'who' => 'A technician',
        'line' => 'The technician writes the height of the bounce after that, onto a harder floor.',
    ],
    7 => [
        'week' => 7,
        'lab' => 'energy',
        'who' => 'A student',
        'line' => 'A student in a mechanics lab writes the total energy of a toss before letting go.',
    ],
    8 => [
        'week' => 8,
        'lab' => 'energy',
        'who' => 'A student',
        'line' => 'The student writes the height at the top of that toss.',
    ],
    9 => [
        'week' => 9,
        'lab' => 'spring',
        'who' => 'A clockmaker',
        'line' => 'A clockmaker choosing a mass for a spring timer writes the time of one swing.',
    ],
    10 => [
        'week' => 10,
        'lab' => 'spring',
        'who' => 'A clockmaker',
        'line' => 'The clockmaker writes the energy stored when the spring is pulled wider.',
    ],
    11 => [
        'week' => 11,
        'lab' => 'collision',
        'who' => 'Two students with equal carts',
        'line' => 'Two students with equal carts write the second cart’s speed after the carts bounce apart.',
    ],
    12 => [
        'week' => 12,
        'lab' => 'collision',
        'who' => 'Two students with carts that stick',
        'line' => 'The same pair writes the speed the carts share when they stick together.',
    ],
];
