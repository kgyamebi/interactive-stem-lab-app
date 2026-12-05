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
check('rbac.student_cannot_mark', Rbac::allows('student', 'class.manage') === false);
check('rbac.teacher_can_mark', Rbac::allows('teacher', 'class.manage') === true && Rbac::allows('teacher', 'users.manage') === false);
check('rbac.admin_can_mark', Rbac::allows('admin', 'class.manage') === true);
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
check('opening.projectile_hides_result', !str_contains(stem_opening('projectile'), '75.124432') && str_contains(stem_opening('projectile'), '55'));
check('opening.slope_hides_result', !str_contains(stem_opening('slope'), '60.588867') && !str_contains(stem_opening('slope'), '79.945751') && str_contains(stem_opening('slope'), '15'));
check('opening.collision_hides_result', !str_contains(stem_opening('collision'), '2.666667') && str_contains(stem_opening('collision'), 'restitution 1'));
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
check('syllabus.aims', ($syllabus[1]['objective'] ?? '') !== '' && str_contains((string) $syllabus[4]['miss'], 'e²'));
check('limits.projectile', str_contains(\StemLab\Catalog::limits('projectile'), 'No drag'));
check('limits.bounce', str_contains(\StemLab\Catalog::limits('bounce'), 'e²'));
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
check('seal.keeps_first', \StemLab\Repositories\ClassRepository::gradedPrediction(80.0, 110.0) === 80.0);
check('seal.drops_unsealed', \StemLab\Repositories\ClassRepository::gradedPrediction(null, 110.0) === null);
$thrown = \StemLab\Simulations\Formulas::projectile(55, 28, 9.80665);
$fasterThrow = \StemLab\Simulations\Formulas::projectile(55, 29, 9.80665);
$diagnosis = \StemLab\Diagnosis::line($thrown['distance'], 100.0, 110.0, 'm', 'metres per second of speed', $fasterThrow['distance'] - $thrown['distance']);
check('diagnosis.short', str_contains($diagnosis, 'Short by 24.875568 m'));
check('diagnosis.inside', \StemLab\Diagnosis::line(105.0, 100.0, 110.0, 'm', 'metres per second of speed', 5.0) === 'Inside the band.');
check('schema.has_seals', is_string($schema) && str_contains($schema, 'prediction_seals'));
check('schema.has_teacher', is_string($schema) && str_contains($schema, "'teacher'") && str_contains($schema, 'marking_events'));
check('schema.has_week_standard', is_string($schema) && str_contains($schema, 'week_no') && str_contains($schema, 'idea_key') && str_contains($schema, 'prediction_seals ADD COLUMN idea'));
$classPage = file_get_contents(dirname(__DIR__) . '/public/class.php');
check('pause.column', is_string($classPage) && str_contains($classPage, "=== 'pause' ? 'paused'"));
$coursePage = file_get_contents(dirname(__DIR__) . '/templates/course.php');
$homePage = file_get_contents(dirname(__DIR__) . '/templates/home.php');
$publicCourse = \StemLab\Catalog::publicText();
$leaks = ['75.124432', '60.588867', '79.945751', '5.120000', '3.276800', '51.613300', '1.404963', '2.666667'];
$leaked = false;
foreach ($leaks as $leak) {
    if (str_contains($publicCourse, $leak) || str_contains((string) $coursePage, $leak) || str_contains((string) $homePage, $leak)) {
        $leaked = true;
    }
}
check('public.hides_opening_results', $leaked === false && is_string($coursePage) && !str_contains($coursePage, 'stem_opening') && is_string($homePage) && !str_contains($homePage, 'stem_opening'));
$spoilers = ['A common miss', 'Past 45°', 'land the same distance', 'e²', 'does not depend on amplitude', 'swings more slowly', 'The speeds swap', 'weightless', 'square of the restitution', 'leaves the period alone'];
$spoiled = false;
foreach ($spoilers as $spoiler) {
    if (str_contains($publicCourse, $spoiler)) {
        $spoiled = true;
    }
}
check('public.hides_miss', $spoiled === false && !str_contains(\StemLab\Catalog::assume('bounce'), 'e²') && str_contains(\StemLab\Catalog::limits('bounce'), 'e²'));
$tour = file_get_contents(dirname(__DIR__) . '/public/assets/js/tutorial.js');
check('tour.covers_course', is_string($tour) && str_contains($tour, 'Seal, then the mark opens') && str_contains($tour, 'Twelve weeks') && str_contains($tour, 'Post the twelve weeks') && str_contains($tour, 'slope'));
$coreJs = file_get_contents(dirname(__DIR__) . '/public/assets/js/core.js');
check('consent.stays_on_page', is_string($coreJs) && str_contains($coreJs, 'stem_lab_consent') && str_contains($coreJs, 'status === 404 || status === 405'));
$accessJs = file_get_contents(dirname(__DIR__) . '/public/assets/js/access.js');
$layout = file_get_contents(dirname(__DIR__) . '/templates/layout.php');
$accessKeys = static function (string $src, string $lang): array {
    if (!preg_match('/' . preg_quote($lang, '/') . ': \{([\s\S]*?)\n        \}/', $src, $match)) {
        return [];
    }
    preg_match_all('/^\s{12}([A-Za-z0-9]+):/m', $match[1], $found);
    return $found[1];
};
$frenchKeys = $accessKeys(is_string($accessJs) ? $accessJs : '', 'fr');
$spanishKeys = $accessKeys(is_string($accessJs) ? $accessJs : '', 'es');
check('access.panel', is_string($layout) && str_contains($layout, 'id="access-dialog"') && str_contains($layout, 'js/access.js') && is_string($accessJs) && str_contains($accessJs, 'stem_lab_access') && str_contains($coreJs, 'stem_lab_access'));
check('access.languages', $frenchKeys !== [] && $frenchKeys === $spanishKeys && in_array('launch', $frenchKeys, true) && in_array('sealedWord', $frenchKeys, true));
$g = 9.80665;
$openings = [
    1 => \StemLab\Simulations\Formulas::projectile(55, 28, $g)['distance'],
    2 => \StemLab\Simulations\Formulas::projectile(55, 28, $g)['distance'],
    3 => \StemLab\Simulations\Formulas::slope(45, 28, 15, $g)['range'],
    4 => \StemLab\Simulations\Formulas::slope(45, 28, 15, $g)['gap'],
    5 => \StemLab\Simulations\Formulas::bounce(8, 0.8, $g)['next_height'],
    6 => \StemLab\Simulations\Formulas::bounce(8, 0.8, $g)['second_height'],
    7 => \StemLab\Simulations\Formulas::energy(1, 8, 2, $g)['total'],
    8 => \StemLab\Simulations\Formulas::energy(1, 8, 2, $g)['apex'],
    9 => \StemLab\Simulations\Formulas::spring(1, 20, 0.4)['period'],
    10 => \StemLab\Simulations\Formulas::spring(1, 20, 0.4)['energy'],
    11 => \StemLab\Simulations\Formulas::collision(1, 4, 2, 0, 1)['v2'],
    12 => \StemLab\Simulations\Formulas::collision(1, 4, 2, 0, 1)['v2'],
];
$bandsHold = true;
foreach ($syllabus as $week) {
    $value = $openings[(int) $week['week']] ?? null;
    if ($value === null || ($value >= (float) $week['band_min'] && $value <= (float) $week['band_max']) || (string) ($week['door'] ?? '') !== 'course') {
        $bandsHold = false;
    }
}
check('bands.opening_misses', $bandsHold);
check('bands.reachable_throw', \StemLab\Simulations\Formulas::projectile(35, 32, $g)['distance'] >= 90 && \StemLab\Simulations\Formulas::projectile(35, 32, $g)['distance'] <= 100);
check('bands.reachable_gap', \StemLab\Simulations\Formulas::slope(45, 28, 5, $g)['gap'] >= -8 && \StemLab\Simulations\Formulas::slope(45, 28, 5, $g)['gap'] <= -4);
check('mark.gap', abs((float) \StemLab\Simulations\Formulas::mark('slope', ['angle' => 45, 'velocity' => 28, 'incline' => 15, 'gravity' => $g], 'gap') - \StemLab\Simulations\Formulas::slope(45, 28, 15, $g)['gap']) < 0.000001);
check('mark.second_apex', abs((float) \StemLab\Simulations\Formulas::mark('bounce', ['height' => 8, 'restitution' => 0.5, 'gravity' => $g], 'second_height') - 0.5) < 0.000001);
check('mark.stored', abs((float) \StemLab\Simulations\Formulas::mark('spring', ['mass' => 1, 'stiffness' => 20, 'amplitude' => 0.6], 'stored') - 3.6) < 0.000001);
$vacuum = \StemLab\Simulations\Formulas::projectile(55, 28, $g)['distance'];
check('break.drag_shorter', \StemLab\Simulations\Formulas::dragLanding(55, 28, $g) < $vacuum - 1);
check('break.drag_splits', \StemLab\Simulations\Formulas::dragLanding(55, 28, $g) < \StemLab\Simulations\Formulas::dragLanding(35, 28, $g));
check('break.vacuum_tie', \StemLab\Simulations\Formulas::projectile(35, 28, $g)['distance'] === \StemLab\Simulations\Formulas::projectile(55, 28, $g)['distance']);
check('break.search_unsorted', \StemLab\Simulations\Formulas::binaryMissesUnsorted());
check('break.sort_two_lists', \StemLab\Simulations\Formulas::insertionComparisons([1, 2, 3, 4, 5]) === 4 && \StemLab\Simulations\Formulas::insertionComparisons([5, 4, 3, 2, 1]) === 10);
$drift = \StemLab\Simulations\Formulas::coarseOrbitDrift();
check('break.orbit_stepper', is_finite($drift) && abs($drift) > 1e-6);
check('idea.match', \StemLab\Catalog::gradeIdea(5, 'square') === 'match' && \StemLab\Catalog::gradeIdea(5, 'plain') === 'miss');
check('idea.note', str_contains(\StemLab\Repositories\ClassRepository::ideaNote(true, false), 'first sitting') && str_contains(\StemLab\Repositories\ClassRepository::ideaNote(false, true), 'Later idea'));
$client = file_get_contents(dirname(__DIR__) . '/public/assets/js/wonder.js');
check('client.week_seal', is_string($client) && str_contains($client, 'function sealStoreKey') && str_contains($client, 'min: 90') && str_contains($client, 'min: -8') && str_contains($client, 'min: 0.4') && str_contains($client, 'door: "course", line: "Week 1') && str_contains($client, 'door: "course", line: "Week 6'));
$cases = \StemLab\Catalog::cases();
$caseLines = '';
$casePeople = true;
$caseLabs = true;
foreach (\StemLab\Catalog::syllabus() as $weekRow) {
    $case = \StemLab\Catalog::caseFor((int) $weekRow['week']);
    $caseLines .= ' ' . $case['line'];
    if ($case['who'] === '' || $case['line'] === '') {
        $casePeople = false;
    }
    if ($case['lab'] !== (string) $weekRow['lab']) {
        $caseLabs = false;
    }
}
$caseSpoiled = false;
foreach ($spoilers as $spoiler) {
    if (str_contains($caseLines, $spoiler)) {
        $caseSpoiled = true;
    }
}
check('cases.twelve_people', count($cases) === 12 && $casePeople && $caseLabs && str_contains($caseLines, 'groundskeeper') && str_contains($caseLines, 'clockmaker'));
check('cases.hide_the_miss', $caseSpoiled === false);
$sittings = \StemLab\Catalog::sittings();
$sittingWeeks = [];
$sittingsHold = count($sittings) === 12;
foreach ($sittings as $sitting) {
    $weekNo = (int) $sitting['week'];
    $sittingWeeks[$weekNo] = true;
    $weekRow = \StemLab\Catalog::syllabus()[$weekNo - 1];
    $measured = \StemLab\Simulations\Formulas::mark((string) $sitting['lab'], $sitting['controls'], (string) $sitting['metric']);
    $sealed = (float) $sitting['sealed'];
    if (!is_float($measured) || $sitting['lab'] !== $weekRow['lab'] || $sitting['metric'] !== $weekRow['metric']) {
        $sittingsHold = false;
    }
    if ($measured < (float) $weekRow['band_min'] || $measured > (float) $weekRow['band_max']) {
        $sittingsHold = false;
    }
    if ($sealed < (float) $weekRow['band_min'] || $sealed > (float) $weekRow['band_max']) {
        $sittingsHold = false;
    }
    if (\StemLab\Repositories\ClassRepository::gradedPrediction($sealed, $measured) !== $sealed) {
        $sittingsHold = false;
    }
}
check('sittings.twelve_inside_band', $sittingsHold && count($sittingWeeks) === 12);
$readme = file_get_contents(dirname(__DIR__) . '/README.md');
$contributing = file_get_contents(dirname(__DIR__) . '/CONTRIBUTING.md');
$homeSource = file_get_contents(dirname(__DIR__) . '/templates/home.php');
check('readme.names_the_class', is_string($readme) && is_string($contributing) && str_contains($readme, 'The student') && str_contains($readme, 'The teacher') && str_contains($readme, '**Guest**') && str_contains($readme, 'writes the number first') && str_contains($readme, 'CONTRIBUTING.md') && str_contains($contributing, 'Kwadwo-Awuah') && str_contains($contributing, 'fiadzoanthony84-cloud') && str_contains($contributing, 'ChristabelEyiah') && str_contains($contributing, 'hlodze') && str_contains($contributing, 'kgyamebi'));
check('page.who_is_served', is_string($homeSource) && str_contains($homeSource, 'Who the bench is for') && str_contains($homeSource, 'The student') && str_contains($homeSource, 'The teacher') && str_contains($homeSource, 'The guest'));
$syllabus = \StemLab\Catalog::syllabus();
ob_start();
include dirname(__DIR__) . '/templates/course.php';
$renderedCourse = ob_get_clean();
check('page.course_shows_cases', is_string($renderedCourse) && str_contains($renderedCourse, 'groundskeeper') && str_contains($renderedCourse, 'clockmaker') && str_contains($renderedCourse, 'carts share') && !str_contains($renderedCourse, 'A common miss'));

fwrite(STDOUT, "{$passed} passed, {$failed} failed\n");
exit($failed > 0 ? 1 : 0);
