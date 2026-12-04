<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Catalog;
use StemLab\Csrf;
use StemLab\Rbac;
use StemLab\Repositories\RunRepository;
use StemLab\Simulations\Formulas;
use StemLab\Validator;

if (!Auth::check()) {
    json_error('unauthorized', 'Sign in to log a run.', 401);
}

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

if ($method === 'GET') {
    if ((string) ($_GET['scope'] ?? '') === 'all') {
        Rbac::require('runs.read_all');
        json_response(['runs' => RunRepository::recentAll()]);
    }
    Rbac::require('runs.read_own');
    json_response(['runs' => RunRepository::forUser((int) Auth::id())]);
}

if ($method !== 'POST') {
    json_error('method', 'Use GET or POST for runs.', 405);
}

Csrf::requireValid();
Rbac::require('runs.write');
$body = request_body();
$simulation = (string) ($body['simulation'] ?? '');
if (!Catalog::has($simulation)) {
    json_error('invalid', 'Choose a laboratory.', 422);
}
$checked = Validator::params($simulation, $body['params'] ?? null);
if (!$checked['ok']) {
    json_error('invalid', $checked['message'], 422);
}
$params = $checked['params'];
$meta = Validator::meta($simulation, is_array($body['meta'] ?? null) ? $body['meta'] : []);
$results = $simulation === 'projectile'
    ? Formulas::projectile((float) $params['angle'], (float) $params['velocity'], (float) $params['gravity'])
    : $meta;
$id = RunRepository::create((int) Auth::id(), $simulation, $params, $results);
json_response(['run' => ['id' => $id, 'simulation' => $simulation, 'params' => $params, 'results' => $results]], 201);
