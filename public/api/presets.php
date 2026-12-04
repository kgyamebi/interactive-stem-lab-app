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
    json_response(['presets' => PresetRepository::forUser((int) Auth::id(), $simulation)]);
}

if ($method !== 'POST') {
    json_error('method', 'Use GET or POST for presets.', 405);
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
        $message = $name === null ? 'Give the preset a short name.' : $checked['message'];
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
            json_error('not_found', 'That preset is not on your bench.', 404);
        }
        json_response(['ok' => true]);
    }
    flash($deleted ? 'Preset deleted.' : 'That preset is not on your bench.', $deleted ? 'ok' : 'error');
    redirect('/dashboard.php');
}

if (expects_json()) {
    json_error('invalid', 'Unknown preset action.', 422);
}
flash('Unknown preset action.', 'error');
redirect('/dashboard.php');
