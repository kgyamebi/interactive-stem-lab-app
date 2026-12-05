<?php

declare(strict_types=1);

require dirname(__DIR__) . '/src/bootstrap.php';

use StemLab\Database;
use StemLab\Repositories\PresetRepository;
use StemLab\Repositories\RunRepository;
use StemLab\Repositories\UserRepository;
use StemLab\Simulations\Formulas;
use StemLab\Validator;

$email = 'student-ci@stemlab.test';
$existing = UserRepository::findByEmail($email);
if ($existing !== null) {
    Database::execute('DELETE FROM users WHERE id = :id', ['id' => (int) $existing['id']]);
}


$id = UserRepository::create($email, 'studentci', 'CI Student', 'StudentPass1', 'student');
$user = UserRepository::findById($id);
if ($user === null || $user['role_slug'] !== 'student') {
    fwrite(STDERR, "Student account was not created.\n");
    exit(1);
}
if (!password_verify('StudentPass1', (string) $user['password_hash'])) {
    fwrite(STDERR, "Password hash did not verify.\n");
    exit(1);
}

$params = Validator::params('projectile', ['angle' => 45, 'velocity' => 10, 'gravity' => 10]);
if (!$params['ok']) {
    fwrite(STDERR, "Projectile params were rejected.\n");
    exit(1);
}
$presetId = PresetRepository::create($id, 'projectile', 'CI arc', $params['params']);
$saved = PresetRepository::forUser($id, 'projectile');
if ($saved === [] || (int) $saved[0]['id'] !== $presetId) {
    fwrite(STDERR, "Preset was not readable.\n");
    exit(1);
}
$results = Formulas::projectile(45, 10, 10);
$runId = RunRepository::create($id, 'projectile', $params['params'], $results);
$runs = RunRepository::forUser($id, 5);
if ($runs === [] || (int) $runs[0]['id'] !== $runId || abs((float) $runs[0]['results']['distance'] - 10) > 0.05) {
    fwrite(STDERR, "Run log did not round-trip.\n");
    exit(1);
}
if (!PresetRepository::delete($id, $presetId)) {
    fwrite(STDERR, "Preset delete failed.\n");
    exit(1);
}

Database::execute('DELETE FROM users WHERE id = :id', ['id' => $id]);
fwrite(STDOUT, "Integration checks passed.\n");
