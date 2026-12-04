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

check('redirect.blocks_protocol_relative', safe_path('//evil.example') === '/dashboard.php');
check('redirect.allows_lab', safe_path('/simulations/orbital.php') === '/simulations/orbital.php');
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
    && str_contains($schema, 'idx_presets_user_sim'));

fwrite(STDOUT, "{$passed} passed, {$failed} failed\n");
exit($failed > 0 ? 1 : 0);
