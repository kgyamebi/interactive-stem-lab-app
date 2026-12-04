<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Catalog;
use StemLab\Csrf;
use StemLab\Rbac;
use StemLab\Repositories\PresetRepository;
use StemLab\Validator;

if (!Auth::check()) {
    if (expects_json()) {
        json_error('unauthorized', 'Sign in to save presets.', 401);
    }
    redirect('/login.php?next=' . rawurlencode('/dashboard.php'));
}

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

if ($method === 'GET') {
    $simulation = (string) ($_GET['simulation'] ?? '');
    if (!Catalog::has($simulation)) {
        json_error('invalid', 'Choose a laboratory.', 422);
    }
    $presets = array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'name' => (string) $row['name'],
            'params' => is_array($row['params'] ?? null) ? $row['params'] : [],
        ];
    }, PresetRepository::forUser((int) Auth::id(), $simulation));
    json_response(['presets' => $presets]);
}

if ($method !== 'POST') {
    json_error('rejected', 'That request could not be processed.', 405);
}

Csrf::requireValid();
Rbac::require('presets.write');
$body = request_body();
$action = (string) ($body['action'] ?? '');

if ($action === 'create') {
    $simulation = (string) ($body['simulation'] ?? '');
    $name = Validator::presetName($body['name'] ?? null);
    $checked = Validator::params($simulation, $body['params'] ?? null);
    if ($name === null || !$checked['ok']) {
        $message = 'That preset could not be saved.';
        if (expects_json()) {
            json_error('invalid', $message, 422);
        }
        flash($message, 'error');
        redirect('/dashboard.php');
    }
    $id = PresetRepository::create((int) Auth::id(), $simulation, $name, $checked['params']);
    if (expects_json()) {
        json_response(['preset' => ['id' => $id, 'name' => $name, 'simulation' => $simulation, 'params' => $checked['params']]], 201);
    }
    flash('Preset saved.');
    redirect('/dashboard.php');
}

if ($action === 'delete') {
    $id = (int) ($body['id'] ?? 0);
    $deleted = PresetRepository::delete((int) Auth::id(), $id);
    if (expects_json()) {
        if (!$deleted) {
            json_error('not_found', 'That preset could not be changed.', 404);
        }
        json_response(['ok' => true]);
    }
    flash($deleted ? 'Preset deleted.' : 'That preset is not on your bench.', $deleted ? 'ok' : 'error');
    redirect('/dashboard.php');
}

if (expects_json()) {
    json_error('rejected', 'That request could not be processed.', 422);
}
flash('That request could not be processed.', 'error');
redirect('/dashboard.php');
