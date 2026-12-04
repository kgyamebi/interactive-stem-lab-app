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
    $share = static function (array $row, bool $member): array {
        $item = [
            'simulation' => (string) ($row['simulation'] ?? ''),
            'created_at' => (string) ($row['created_at'] ?? ''),
            'results' => is_array($row['results'] ?? null) ? $row['results'] : [],
        ];
        if ($member) {
            $item['member'] = (string) ($row['display_name'] ?? '');
        }
        return $item;
    };
    if ((string) ($_GET['scope'] ?? '') === 'all') {
        Rbac::require('runs.read_all');
        $runs = array_map(static fn (array $row): array => $share($row, true), RunRepository::recentAll());
        json_response(['runs' => $runs]);
    }
    Rbac::require('runs.read_own');
    $runs = array_map(static fn (array $row): array => $share($row, false), RunRepository::forUser((int) Auth::id()));
    json_response(['runs' => $runs]);
}

if ($method !== 'POST') {
    json_error('rejected', 'That request could not be processed.', 405);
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
RunRepository::create((int) Auth::id(), $simulation, $params, $results);
json_response(['run' => ['results' => $results]], 201);
