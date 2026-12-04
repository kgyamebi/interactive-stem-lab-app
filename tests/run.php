<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/autoload.php';

use StemLab\Logger;
use StemLab\Rbac;
use StemLab\Simulations\Formulas;
use StemLab\Validator;

$passed = 0;
$failed = 0;

function check(string $name, bool $ok): void
{
    global $passed, $failed;
    if ($ok) {
        $passed++;
        fwrite(STDOUT, "ok   {$name}\n");
        return;
    }
    $failed++;
    fwrite(STDOUT, "FAIL {$name}\n");
}

$shot = Formulas::projectile(45, 10, 10);
check('projectile.distance', abs($shot['distance'] - 10) < 0.01);
check('projectile.height', abs($shot['max_height'] - 2.5) < 0.01);
check('projectile.time', abs($shot['time'] - 1.4142) < 0.001);

$flat = Formulas::projectile(0, 20, 9.81);
check('projectile.flat_range', abs($flat['distance']) < 0.001 && abs($flat['max_height']) < 0.001);

$standard = Formulas::projectile(45, 20, 9.80665);
check('projectile.standard_g', abs($standard['distance'] - (400 / 9.80665)) < 0.000001);
$kept = Validator::params('projectile', ['angle' => 45, 'velocity' => 20, 'gravity' => 9.80665]);
check('projectile.standard_g_kept', $kept['ok'] === true && abs($kept['params']['gravity'] - 9.80665) < 1e-8);

check('rbac.student_cannot_manage', Rbac::allows('student', 'users.manage') === false);
check('rbac.student_can_log', Rbac::allows('student', 'runs.write') === true);
check('rbac.admin_can_manage', Rbac::allows('admin', 'users.manage') === true);
check('rbac.guest_denied', Rbac::allows(null, 'presets.write') === false);

check('validator.email', Validator::email('Lab@Example.com') === 'lab@example.com');
check('validator.email_rejects_junk', Validator::email('not-an-email') === null);
check('validator.password_policy', Validator::password('short') === null && Validator::password('longpassword1') !== null);
check('validator.preset_angle', Validator::params('projectile', ['angle' => 200, 'velocity' => 20, 'gravity' => 9.81])['ok'] === false);
check('validator.preset_ok', Validator::params('projectile', ['angle' => 45, 'velocity' => 20, 'gravity' => 9.81])['ok'] === true);
check('validator.sort_algorithm', Validator::params('sort', ['algorithm' => 'merge', 'size' => 10, 'speed' => 20])['ok'] === false);
$sortKept = Validator::params('sort', ['algorithm' => 'quick', 'size' => 5, 'speed' => 10, 'values' => [4, 9, 2, 8, 1]]);
check('validator.sort_values', $sortKept['ok'] === true && $sortKept['params']['values'] === [4, 9, 2, 8, 1]);
$searchKept = Validator::params('search', ['algorithm' => 'linear', 'size' => 5, 'speed' => 10, 'target' => 3, 'shuffled' => true, 'values' => [9, 2, 7, 1, 4]]);
check('validator.search_row', $searchKept['ok'] === true && $searchKept['params']['shuffled'] === true && $searchKept['params']['values'] === [9, 2, 7, 1, 4]);
$gasSeed = Validator::params('gas', ['temperature' => 300, 'particles' => 220, 'seed' => 20261204]);
$gasPlain = Validator::params('gas', ['temperature' => 300, 'particles' => 220]);
check('validator.gas_seed', $gasSeed['ok'] === true && $gasSeed['params']['seed'] === 20261204 && $gasPlain['ok'] === true && !array_key_exists('seed', $gasPlain['params']));
$sortSeed = Validator::params('sort', ['algorithm' => 'quick', 'size' => 5, 'speed' => 10, 'seed' => 7, 'values' => [4, 9, 2, 8, 1]]);
check('validator.sort_seed', $sortSeed['ok'] === true && $sortSeed['params']['seed'] === 7);

check('redirect.blocks_protocol_relative', safe_path('//evil.example') === '/dashboard.php');
$flatSlope = Formulas::slope(45, 20, 0, 9.80665);
check('slope.flat_matches_projectile', abs($flatSlope['range'] - $standard['distance']) < 0.000001);
check('slope.flat_copy', abs($flatSlope['flat'] - $flatSlope['range']) < 0.000001 && abs($flatSlope['gap']) < 0.000001);
check('opening.projectile', str_contains(stem_opening('projectile'), '75.124432 m'));
check('opening.slope', str_contains(stem_opening('slope'), '60.588867 m') && str_contains(stem_opening('slope'), '79.945751 m'));
check('opening.collision', str_contains(stem_opening('collision'), '2.666667 m/s') && str_contains(stem_opening('collision'), '4.000000'));
$bounce = Formulas::bounce(10, 0.5, 10);
check('bounce.next_height', abs($bounce['next_height'] - 2.5) < 0.000001);
check('bounce.fall_time', abs($bounce['fall_time'] - sqrt(2)) < 0.000001);
check('bounce.later_apexes', abs($bounce['second_height'] - 0.625) < 0.000001 && abs($bounce['third_height'] - 0.15625) < 0.000001);
$energy = Formulas::energy(2, 3, 4, 10);
check('energy.total', abs($energy['total'] - 89) < 0.000001);
check('energy.matches_apex', abs($energy['total'] - (2 * 10 * $energy['apex'])) < 0.00002);
$spring = Formulas::spring(1, 4, 0.5);
check('spring.period', abs($spring['period'] - M_PI) < 0.000001);
check('spring.energy', abs($spring['energy'] - 0.5) < 0.000001);
$hit = Formulas::collision(1, 2, 1, 0, 1);
check('collision.exchange', abs($hit['v1']) < 0.000001 && abs($hit['v2'] - 2) < 0.000001);
check('collision.momentum', abs($hit['momentum'] - 2) < 0.000001 && abs(($hit['v1'] + $hit['v2']) - 2) < 0.000001);
check('collision.momentum_after', abs($hit['momentum_after'] - $hit['momentum']) < 0.000001);
check('gas.theory_mark', abs((float) Formulas::mark('gas', ['temperature' => 300]) - 165) < 0.000001);
$slopeKept = Validator::params('slope', ['angle' => 45, 'velocity' => 20, 'incline' => 0, 'gravity' => 9.80665]);
check('validator.slope_ok', $slopeKept['ok'] === true && abs($slopeKept['params']['incline']) < 0.000001);
check('validator.slope_rejects', Validator::params('slope', ['angle' => 45, 'velocity' => 1, 'incline' => 0, 'gravity' => 9.81])['ok'] === false);
check('csv.formula_guard', \StemLab\Repositories\ClassRepository::csvCell('=1+1') === '"\'=1+1"');
check('csv.negative_guard', \StemLab\Repositories\ClassRepository::csvCell('-0.25') === '"\'-0.25"');
check('csv.plain_name', \StemLab\Repositories\ClassRepository::csvCell('Ada') === '"Ada"');

check('redirect.allows_lab', safe_path('/simulations/orbital.php') === '/simulations/orbital.php');
check('redirect.allows_course', safe_path('/course.php') === '/course.php');
check('redirect.allows_slope', safe_path('/simulations/slope.php') === '/simulations/slope.php');
check('redirect.blocks_newline', safe_path("/simulations/gas.php\nSet-Cookie: x") === '/dashboard.php');
check('redirect.blocks_backslash', safe_path('/simulations/gas.php\\evil') === '/dashboard.php');

$redacted = Logger::redact(['password' => 'secret-value', 'path' => '/login.php', 'nested' => ['token' => 'abc']]);
check('logger.redacts_password', $redacted['password'] === '[redacted]' && $redacted['nested']['token'] === '[redacted]');
check('logger.keeps_path', $redacted['path'] === '/login.php');

$schema = file_get_contents(dirname(__DIR__) . '/sql/schema.sql');
check('schema.has_core_tables', is_string($schema)
    && str_contains($schema, 'CREATE TABLE IF NOT EXISTS users')
    && str_contains($schema, 'CREATE TABLE IF NOT EXISTS presets')
    && str_contains($schema, 'CREATE TABLE IF NOT EXISTS runs')
    && str_contains($schema, 'CREATE TABLE IF NOT EXISTS role_permissions')
    && str_contains($schema, 'idx_runs_user_created')
    && str_contains($schema, 'idx_presets_user_sim')
    && str_contains($schema, 'CREATE TABLE IF NOT EXISTS classes')
    && str_contains($schema, 'CREATE TABLE IF NOT EXISTS submissions')
    && str_contains($schema, "'slope'")
    && str_contains($schema, 'assignment_seeds'));

$syllabus = \StemLab\Catalog::syllabus();
check('syllabus.twelve', count($syllabus) === 12 && $syllabus[0]['lab'] === 'projectile' && $syllabus[11]['title'] === 'They stick');
check('catalog.home_stays_five', count(\StemLab\Catalog::all()) === 5);
check('attempt.unlimited', \StemLab\Repositories\ClassRepository::attemptAllowed(9, 0, false));
check('attempt.closed', \StemLab\Repositories\ClassRepository::attemptAllowed(1, 1, false) === false);
check('attempt.revision', \StemLab\Repositories\ClassRepository::attemptAllowed(3, 3, true));
check('score.best_keeps_tighter', \StemLab\Repositories\ClassRepository::keepResult('best', 0.2, 1.5) === false);
check('score.best_takes_closer', \StemLab\Repositories\ClassRepository::keepResult('best', 2.0, -1.0));
check('score.latest', \StemLab\Repositories\ClassRepository::keepResult('latest', 0.1, 4.0));
check('tamper.flags', \StemLab\Repositories\ClassRepository::drifted(75.124432, 110.0));
check('tamper.rounding', \StemLab\Repositories\ClassRepository::drifted(75.124432, 75.124432) === false);
check('alias.stable', \StemLab\Repositories\ClassRepository::alias(4) === \StemLab\Repositories\ClassRepository::alias(4)
    && \StemLab\Repositories\ClassRepository::alias(4) !== \StemLab\Repositories\ClassRepository::alias(5));
$path = \StemLab\Repositories\ClassRepository::pathFromNotebook('slope', '{"inputs":{"angle":45,"velocity":28,"gravity":9.80665,"incline":15}}');
check('path.slope', is_array($path) && $path['kind'] === 'slope' && abs((float) $path['incline'] - 15) < 0.0001);
check('redirect.allows_verify', safe_path('/verify.php') === '/verify.php');

fwrite(STDOUT, "{$passed} passed, {$failed} failed\n");
exit($failed > 0 ? 1 : 0);
