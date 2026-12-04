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

    public static function get(string $id): ?array
    {
        foreach (self::all() as $lab) {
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
