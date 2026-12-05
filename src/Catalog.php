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
            ['week' => 1, 'lab' => 'projectile', 'door' => 'course', 'metric' => 'distance', 'unit' => 'm', 'band_min' => 90.0, 'band_max' => 100.0, 'idea' => 'same', 'title' => 'The throw', 'summary' => 'Commit to what 35° and 55° do, then put the landing in the band.', 'objective' => 'Use the closed form as a target, after saying whether 35° and 55° share a landing.', 'miss' => 'A steeper aim does not always land farther. In vacuum, 35° and 55° land the same distance.', 'check' => 'Seal the idea and a distance. The opening aim is outside the band.', 'mark' => 'Seal the idea, then land between 90 m and 100 m.', 'href' => '/simulations/projectile.php?week=1'],
            ['week' => 2, 'lab' => 'projectile', 'door' => 'course', 'metric' => 'distance', 'unit' => 'm', 'band_min' => 100.0, 'band_max' => 110.0, 'idea' => 'past', 'title' => 'A measured throw', 'summary' => 'Predict the distance, then land between 100 m and 110 m.', 'objective' => 'Commit to a distance before the bench reports one.', 'miss' => 'Past 45°, a steeper aim lands shorter.', 'check' => 'The sealed number is the one the residual uses. The opening throw is short of the band.', 'mark' => 'Seal the idea and the prediction, then land between 100 m and 110 m.', 'href' => '/simulations/projectile.php?week=2'],
            ['week' => 3, 'lab' => 'slope', 'door' => 'course', 'metric' => 'range', 'unit' => 'm', 'band_min' => 40.0, 'band_max' => 50.0, 'idea' => 'different', 'title' => 'Up the slope', 'summary' => 'Land between 40 m and 50 m along the incline.', 'objective' => 'Measure the landing along the slope, not along the ground.', 'miss' => 'The flat-ground range is a different length.', 'check' => 'Seal the along-slope distance. The opening incline is outside the band.', 'mark' => 'Seal a prediction, then land between 40 m and 50 m along the slope.', 'href' => '/simulations/slope.php?week=3'],
            ['week' => 4, 'lab' => 'slope', 'door' => 'course', 'metric' => 'gap', 'unit' => 'm', 'band_min' => -8.0, 'band_max' => -4.0, 'idea' => 'gap', 'title' => 'Slope against flat ground', 'summary' => 'Make the gap between the slope landing and the flat one fall between −8 m and −4 m.', 'objective' => 'Hand in the gap, which is the slope landing minus the flat landing.', 'miss' => 'The gap is not the landing itself.', 'check' => 'Seal the gap. The opening gap is outside the band.', 'mark' => 'Seal a prediction for the gap, then bring it between −8 m and −4 m.', 'href' => '/simulations/slope.php?week=4'],
            ['week' => 5, 'lab' => 'bounce', 'door' => 'course', 'metric' => 'next_height', 'unit' => 'm', 'band_min' => 1.5, 'band_max' => 2.5, 'idea' => 'square', 'title' => 'A springy bounce', 'summary' => 'Bring the next apex between 1.5 m and 2.5 m.', 'objective' => 'Predict the next apex.', 'miss' => 'The bounce does not lose height in proportion to e. It loses it in proportion to e².', 'check' => 'Seal the next apex. The opening restitution is outside the band.', 'mark' => 'Seal a prediction for the next apex, then put it between 1.5 m and 2.5 m.', 'href' => '/simulations/bounce.php?week=5'],
            ['week' => 6, 'lab' => 'bounce', 'door' => 'course', 'metric' => 'second_height', 'unit' => 'm', 'band_min' => 0.4, 'band_max' => 0.6, 'idea' => 'quarter', 'title' => 'A dead bounce', 'summary' => 'Bring the second apex between 0.4 m and 0.6 m.', 'objective' => 'Predict the second apex.', 'miss' => 'Half the restitution is not half the height.', 'check' => 'Seal the second apex. The opening bounce is outside the band.', 'mark' => 'Seal a prediction for the second apex, then put it between 0.4 m and 0.6 m.', 'href' => '/simulations/bounce.php?week=6'],
            ['week' => 7, 'lab' => 'energy', 'door' => 'course', 'metric' => 'total', 'unit' => 'J', 'band_min' => 20.0, 'band_max' => 30.0, 'idea' => 'stays', 'title' => 'The total', 'summary' => 'Set a total between 20 J and 30 J.', 'objective' => 'Predict the total of the toss.', 'miss' => 'A higher toss does not create energy.', 'check' => 'Seal the total. The opening toss is outside the band.', 'mark' => 'Seal a prediction for the total, then set it between 20 J and 30 J.', 'href' => '/simulations/energy.php?week=7'],
            ['week' => 8, 'lab' => 'energy', 'door' => 'course', 'metric' => 'apex', 'unit' => 'm', 'band_min' => 8.0, 'band_max' => 10.0, 'idea' => 'weight', 'title' => 'The top of the toss', 'summary' => 'Put the frictionless apex between 8 m and 10 m.', 'objective' => 'Predict the height of the apex.', 'miss' => 'The ball is not weightless at the top. Its vertical speed is zero.', 'check' => 'Seal that height. The opening toss is outside the band.', 'mark' => 'Seal a prediction for the apex, then put it between 8 m and 10 m.', 'href' => '/simulations/energy.php?week=8'],
            ['week' => 9, 'lab' => 'spring', 'door' => 'course', 'metric' => 'period', 'unit' => 's', 'band_min' => 2.0, 'band_max' => 2.5, 'idea' => 'slower', 'title' => 'One swing', 'summary' => 'Make the period fall between 2.0 s and 2.5 s.', 'objective' => 'Predict the period from the mass and the stiffness.', 'miss' => 'A heavier mass swings more slowly, not faster.', 'check' => 'Seal the period. The opening mass and stiffness are outside the band.', 'mark' => 'Seal a prediction for the period, then put it between 2.0 s and 2.5 s.', 'href' => '/simulations/spring.php?week=9'],
            ['week' => 10, 'lab' => 'spring', 'door' => 'course', 'metric' => 'stored', 'unit' => 'J', 'band_min' => 3.0, 'band_max' => 5.0, 'idea' => 'alone', 'title' => 'A wider pull', 'summary' => 'Store between 3 J and 5 J.', 'objective' => 'Predict the energy stored at this pull.', 'miss' => 'A wider pull is not a slower swing.', 'check' => 'Seal the stored energy. The opening pull is outside the band.', 'mark' => 'Seal a prediction for the stored energy, then put it between 3 J and 5 J.', 'href' => '/simulations/spring.php?week=10'],
            ['week' => 11, 'lab' => 'collision', 'door' => 'course', 'metric' => 'v2', 'unit' => 'm/s', 'band_min' => 3.5, 'band_max' => 4.5, 'idea' => 'swap', 'title' => 'An even exchange', 'summary' => 'Send the second mass off between 3.5 m/s and 4.5 m/s.', 'objective' => 'Predict the second speed when the masses match and the restitution is 1.', 'miss' => 'The speeds swap. The momentum does not.', 'check' => 'Seal the second speed. The opening masses are outside the band.', 'mark' => 'Seal a prediction for the second speed, then put it between 3.5 m/s and 4.5 m/s.', 'href' => '/simulations/collision.php?week=11'],
            ['week' => 12, 'lab' => 'collision', 'door' => 'course', 'metric' => 'v2', 'unit' => 'm/s', 'band_min' => 1.2, 'band_max' => 1.6, 'idea' => 'keeps', 'title' => 'They stick', 'summary' => 'Make the shared speed fall between 1.2 m/s and 1.6 m/s.', 'objective' => 'Predict the speed the two masses share.', 'miss' => 'Sticking is not a loss of momentum. It is a loss of the relative speed.', 'check' => 'Seal that shared speed. The opening restitution is outside the band.', 'mark' => 'Seal a prediction for the shared speed, then put it between 1.2 m/s and 1.6 m/s.', 'href' => '/simulations/collision.php?week=12'],
        ];
    }

    /**
     * The course list. It names the band and the task. The miss stays off this list.
     */
    public static function publicText(): string
    {
        $parts = [];
        foreach (self::syllabus() as $week) {
            $parts[] = self::weekPublic($week);
        }
        return implode(' ', $parts);
    }

    /**
     * @param array<string, mixed> $week
     */
    public static function weekPublic(array $week): string
    {
        return 'Week ' . $week['week'] . '. ' . $week['title'] . '. ' . $week['summary']
            . ' Aim: ' . $week['objective']
            . ' Check: ' . $week['check']
            . ' Mark: ' . $week['mark']
            . ' Band: ' . self::bandPhrase($week) . '.'
            . ' Model: ' . self::assume((string) $week['lab']);
    }

    /**
     * @param array<string, mixed> $week
     */
    public static function bandPhrase(array $week): string
    {
        return self::plainNumber((float) $week['band_min']) . ' to ' . self::plainNumber((float) $week['band_max']) . ' ' . (string) $week['unit'];
    }

    public static function gradeIdea(int $week, string $choice): string
    {
        foreach (self::syllabus() as $row) {
            if ((int) $row['week'] === $week) {
                return $choice === (string) $row['idea'] ? 'match' : 'miss';
            }
        }
        return 'miss';
    }

    public static function breakPlain(string $id): string
    {
        return match ($id) {
            'projectile' => 'A second flight is waiting. It adds linear drag and drops the vacuum assumption. The mark stays the closed form.',
            'slope' => 'The flat landing and the slope landing are compared after the seal. Drag is a different flight. The mark stays the closed form.',
            'bounce' => 'A second comparison of the same drop is waiting. The mark stays the closed form.',
            'energy' => 'A toss that loses kinetic energy on the way up is a different apex. The mark keeps the frictionless total.',
            'spring' => 'The period at two pulls, and the energy those pulls store, wait for the seal. The mark stays the closed form.',
            'collision' => 'Kinetic energy before and after, including a sticking collision, waits for the seal. The mark is the second speed.',
            'gas' => 'At 600 K a mean that scaled with temperature would be 330. The square-root theory is 233.345238. Wall impulse is not a pressure in pascals.',
            'orbital' => self::orbitPlain(),
            'sort' => 'Insertion sort uses 4 comparisons on 1, 2, 3, 4, 5 and 10 comparisons on 5, 4, 3, 2, 1. One list is not the average case.',
            'search' => 'Binary search on the unsorted row 3, 1, 4, 2 does not find 2. Linear search finds it. The halving rule needs a sorted row.',
            default => '',
        };
    }

    private static function orbitPlain(): string
    {
        $drift = \StemLab\Simulations\Formulas::coarseOrbitDrift();
        $shown = number_format($drift, 6, '.', '');
        return 'A coarse Euler step of one circular orbit changes its energy by a relative ' . $shown . '. That drift belongs to the stepper. It is not a measurement from a telescope. The bench itself uses Velocity Verlet.';
    }

    private static function plainNumber(float $value): string
    {
        $text = number_format($value, 1, '.', '');
        return rtrim(rtrim($text, '0'), '.');
    }

    public static function assume(string $id): string
    {
        return match ($id) {
            'projectile' => 'Vacuum, flat ground, and constant g. No drag, no spin, and no moving air.',
            'slope' => 'A straight incline, vacuum, and constant g.',
            'bounce' => 'No air resistance, and the floor does not move.',
            'energy' => 'No friction, and g is constant.',
            'spring' => 'Hooke’s law, an ideal spring, and no friction.',
            'collision' => 'One straight line and no friction.',
            'gas' => 'A seeded two-dimensional sample. Wall impulse is not a pressure in pascals.',
            'orbital' => 'Point masses and an inverse-square force. The bench steps the motion with Velocity Verlet.',
            'sort' => 'The counts are comparisons and swaps for this list and this seed.',
            'search' => 'The count is checks on this row and this target.',
            default => '',
        };
    }

    public static function limits(string $id): string
    {
        return match ($id) {
            'projectile' => 'Vacuum, flat ground, and constant g. No drag, no spin, and no moving air. The landing the bench marks is the closed form.',
            'slope' => 'A straight incline, vacuum, and constant g. The mark is the distance along the slope. The flat-ground range is a different length.',
            'bounce' => 'No air resistance, and the floor does not move. The next apex is e² times the drop, not e times the drop.',
            'energy' => 'No friction, and g is constant. The total is conserved. The model does not add the chemical energy of a muscle or an engine.',
            'spring' => 'Hooke’s law, an ideal spring, and no friction. The period depends on mass and stiffness. It does not depend on amplitude.',
            'collision' => 'One straight line and no friction. Momentum of the two masses is conserved. Kinetic energy is conserved only when the restitution is 1.',
            'gas' => 'A seeded two-dimensional sample. The theory mean scales with the square root of temperature. Wall impulse is not a pressure in pascals.',
            'orbital' => 'Point masses and an inverse-square force, stepped by Velocity Verlet. Energy drift is a numerical check, not a measurement from a telescope.',
            'sort' => 'The counts are comparisons and swaps for this list and this seed. They are not a proof of the average case.',
            'search' => 'The count is checks on this row and this target. Binary search halves a sorted row. It does not apply to an unsorted one.',
            default => '',
        };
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

    /**
     * The person and the decision for one course week. Empty when the week is not on the syllabus.
     *
     * @return array{week: int, lab: string, who: string, line: string}
     */
    public static function caseFor(int $week): array
    {
        $cases = self::cases();
        return $cases[$week] ?? ['week' => $week, 'lab' => '', 'who' => '', 'line' => ''];
    }

    /**
     * @return array<int, array{week: int, lab: string, who: string, line: string}>
     */
    public static function cases(): array
    {
        static $cases = null;
        if ($cases === null) {
            $loaded = require STEM_ROOT . '/data/cases.php';
            $cases = is_array($loaded) ? $loaded : [];
        }
        return $cases;
    }

    /**
     * Worked hand-ins. Each row is a sealed number plus the controls used after it.
     *
     * @return list<array<string, mixed>>
     */
    public static function sittings(): array
    {
        static $rows = null;
        if ($rows === null) {
            $loaded = require STEM_ROOT . '/data/sittings.php';
            $rows = is_array($loaded) ? array_values($loaded) : [];
        }
        return $rows;
    }
}
