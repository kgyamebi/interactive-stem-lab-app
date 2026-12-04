<?php

declare(strict_types=1);

namespace StemLab;

final class Catalog
{
    public static function all(): array
    {
        return [
            [
                'id' => 'projectile',
                'href' => '/simulations/projectile.php',
                'title' => 'Projectile Motion',
                'subject' => 'Physics',
                'topic' => 'Classical Mechanics',
                'summary' => 'Set the launch angle, muzzle speed, and gravity, then follow a glowing shell along its parabola.',
                'badge' => 'physics',
            ],
            [
                'id' => 'orbital',
                'href' => '/simulations/orbital.php',
                'title' => 'Orbital Mechanics',
                'subject' => 'Astronomy',
                'topic' => 'Universal Gravitation',
                'summary' => 'Place planets around a star and change the star’s mass to reshape every orbit.',
                'badge' => 'astro',
            ],
            [
                'id' => 'gas',
                'href' => '/simulations/gas.php',
                'title' => 'Ideal Gas Law',
                'subject' => 'Chemistry',
                'topic' => 'Kinetic Molecular Theory',
                'summary' => 'Warm a chamber of particles and watch them strike the walls harder as temperature rises.',
                'badge' => 'chem',
            ],
            [
                'id' => 'sort',
                'href' => '/simulations/sort.php',
                'title' => 'Sorting Visualizer',
                'subject' => 'Computer Science',
                'topic' => 'Algorithmic Complexity',
                'summary' => 'Step through bubble sort, insertion sort, and quick sort as the bars compare and swap.',
                'badge' => 'cs',
            ],
            [
                'id' => 'search',
                'href' => '/simulations/search.php',
                'title' => 'Search Visualizer',
                'subject' => 'Computer Science',
                'topic' => 'Search Structures',
                'summary' => 'Watch linear search scan a row and binary search discard half of the space at a time.',
                'badge' => 'cs',
            ],
        ];
    }

    /**
     * Mechanics stations after the opening throw. The home list stays the original five.
     *
     * @return list<array<string, mixed>>
     */
    public static function course(): array
    {
        return [
            [
                'id' => 'slope',
                'href' => '/simulations/slope.php',
                'title' => 'Range on a slope',
                'subject' => 'Physics',
                'topic' => 'Mechanics',
                'summary' => 'Land the same throw along an incline and read the distance along the slope.',
                'badge' => 'physics',
                'week' => 2,
                'unit' => 'm',
            ],
            [
                'id' => 'bounce',
                'href' => '/simulations/bounce.php',
                'title' => 'The bounce',
                'subject' => 'Physics',
                'topic' => 'Mechanics',
                'summary' => 'Drop a ball and see the next apex fall with the square of the restitution.',
                'badge' => 'physics',
                'week' => 3,
                'unit' => 'm',
            ],
            [
                'id' => 'energy',
                'href' => '/simulations/energy.php',
                'title' => 'Energy',
                'subject' => 'Physics',
                'topic' => 'Mechanics',
                'summary' => 'Trade kinetic and potential energy and watch the total stay put.',
                'badge' => 'physics',
                'week' => 4,
                'unit' => 'J',
            ],
            [
                'id' => 'spring',
                'href' => '/simulations/spring.php',
                'title' => 'The spring',
                'subject' => 'Physics',
                'topic' => 'Mechanics',
                'summary' => 'Time one oscillation and check it against 2π√(m/k).',
                'badge' => 'physics',
                'week' => 5,
                'unit' => 's',
            ],
            [
                'id' => 'collision',
                'href' => '/simulations/collision.php',
                'title' => 'A straight collision',
                'subject' => 'Physics',
                'topic' => 'Mechanics',
                'summary' => 'Send two masses into each other and keep the momentum honest.',
                'badge' => 'physics',
                'week' => 6,
                'unit' => 'm/s',
            ],
        ];
    }

    /**
     * Twelve mechanics weeks on the six engines. Sorting and search stay off this list.
     *
     * @return list<array<string, mixed>>
     */
    public static function syllabus(): array
    {
        return [
            ['week' => 1, 'lab' => 'projectile', 'door' => 'play', 'title' => 'The throw', 'summary' => 'Watch one throw on flat ground. The landing is the closed form.', 'href' => '/simulations/projectile.php?week=1'],
            ['week' => 2, 'lab' => 'projectile', 'door' => 'course', 'title' => 'A measured throw', 'summary' => 'Predict the distance, then land between 100 m and 110 m.', 'href' => '/simulations/projectile.php?week=2'],
            ['week' => 3, 'lab' => 'slope', 'door' => 'course', 'title' => 'Up the slope', 'summary' => 'The same throw, measured along the incline.', 'href' => '/simulations/slope.php?week=3'],
            ['week' => 4, 'lab' => 'slope', 'door' => 'course', 'title' => 'Slope against flat ground', 'summary' => 'Read the gap between the slope landing and the flat one.', 'href' => '/simulations/slope.php?week=4'],
            ['week' => 5, 'lab' => 'bounce', 'door' => 'course', 'title' => 'A springy bounce', 'summary' => 'Keep the restitution near 1 and watch the next apex stay close to the drop.', 'href' => '/simulations/bounce.php?week=5'],
            ['week' => 6, 'lab' => 'bounce', 'door' => 'play', 'title' => 'A dead bounce', 'summary' => 'Bring the restitution under 0.5 so the next apex is under half the drop.', 'href' => '/simulations/bounce.php?week=6'],
            ['week' => 7, 'lab' => 'energy', 'door' => 'course', 'title' => 'The total', 'summary' => 'Kinetic and potential trade. The total stays put.', 'href' => '/simulations/energy.php?week=7'],
            ['week' => 8, 'lab' => 'energy', 'door' => 'course', 'title' => 'The top of the toss', 'summary' => 'At the apex the kinetic part is zero and the potential holds the total.', 'href' => '/simulations/energy.php?week=8'],
            ['week' => 9, 'lab' => 'spring', 'door' => 'course', 'title' => 'One swing', 'summary' => 'Time the period and check it against 2π√(m/k).', 'href' => '/simulations/spring.php?week=9'],
            ['week' => 10, 'lab' => 'spring', 'door' => 'course', 'title' => 'A wider pull', 'summary' => 'A wider amplitude stores more energy and leaves the period alone.', 'href' => '/simulations/spring.php?week=10'],
            ['week' => 11, 'lab' => 'collision', 'door' => 'course', 'title' => 'An even exchange', 'summary' => 'Equal masses and restitution 1. The speeds swap, and momentum stays.', 'href' => '/simulations/collision.php?week=11'],
            ['week' => 12, 'lab' => 'collision', 'door' => 'course', 'title' => 'They stick', 'summary' => 'Restitution 0. Both masses leave at one shared speed.', 'href' => '/simulations/collision.php?week=12'],
        ];
    }

    public static function get(string $id): ?array
    {
        foreach (array_merge(self::all(), self::course()) as $lab) {
            if ($lab['id'] === $id) {
                return $lab;
            }
        }
        return null;
    }

    public static function has(string $id): bool
    {
        return self::get($id) !== null;
    }
}
