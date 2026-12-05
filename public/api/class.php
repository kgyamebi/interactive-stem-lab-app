<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Csrf;
use StemLab\Repositories\ClassRepository;

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

if ($method === 'GET' && isset($_GET['watch'])) {
    try {
        $watch = ClassRepository::watch((string) $_GET['watch']);
    } catch (PDOException) {
        json_error('unavailable', 'The class board is not reachable right now.', 503);
    }
    if ($watch === null) {
        json_error('missing', 'That class code was not found.', 404);
    }
    json_response($watch);
}

if ($method === 'GET' && isset($_GET['board'])) {
    try {
        $board = ClassRepository::board((string) $_GET['board']);
    } catch (PDOException) {
        json_error('unavailable', 'The class board is not reachable right now.', 503);
    }
    if ($board === null) {
        json_error('missing', 'That class code was not found.', 404);
    }
    json_response($board);
}

if (!Auth::check()) {
    json_error('unauthorized', 'Sign in to hand this to your class.', 401);
}

if ($method === 'GET') {
    $lab = (string) ($_GET['lab'] ?? '');
    $week = (int) ($_GET['week'] ?? 0);
    json_response(['assignment' => ClassRepository::assignmentForLab((int) Auth::id(), $lab, $week)]);
}

if ($method !== 'POST') {
    json_error('rejected', 'That request could not be processed.', 405);
}

Csrf::requireValid();
$body = request_body();
$action = (string) ($body['action'] ?? '');
if ($action === 'seal') {
    $assignmentId = (int) ($body['assignment_id'] ?? 0);
    if (!isset($body['prediction']) || !is_numeric($body['prediction'])) {
        json_error('invalid', 'The prediction needs to be a number.', 422);
    }
    $idea = isset($body['idea']) && is_string($body['idea']) ? $body['idea'] : null;
    $sealed = ClassRepository::seal((int) Auth::id(), $assignmentId, (float) $body['prediction'], $idea);
    if ($sealed === 'missing') {
        json_error('missing', 'That assignment was not found.', 404);
    }
    if ($sealed === 'forbidden') {
        json_error('forbidden', 'That class is not open to this account.', 403);
    }
    if ($sealed === 'invalid') {
        json_error('invalid', 'That prediction could not be sealed.', 422);
    }
    json_response($sealed);
}

if ($action !== 'submit') {
    json_error('rejected', 'That request could not be processed.', 400);
}

$assignmentId = (int) ($body['assignment_id'] ?? 0);
$prediction = null;
if (array_key_exists('prediction', $body) && $body['prediction'] !== null && $body['prediction'] !== '') {
    if (!is_numeric($body['prediction'])) {
        json_error('invalid', 'The prediction needs to be a number.', 422);
    }
    $prediction = (float) $body['prediction'];
}
$seed = null;
if (isset($body['seed']) && $body['seed'] !== null && $body['seed'] !== '') {
    $seed = is_numeric($body['seed']) ? (int) $body['seed'] : 0;
    if ($seed < 1 || $seed > 4294967295) {
        $seed = null;
    }
}
$client = null;
if (isset($body['client_result']) && $body['client_result'] !== null && $body['client_result'] !== '' && is_numeric($body['client_result'])) {
    $client = (float) $body['client_result'];
}
$params = is_array($body['params'] ?? null) ? $body['params'] : [];
$idea = isset($body['idea']) && is_string($body['idea']) ? $body['idea'] : null;
$user = Auth::user();
$name = is_array($user) ? (string) ($user['display_name'] ?? 'Student') : 'Student';
$result = ClassRepository::submit((int) Auth::id(), $name, $assignmentId, $prediction, $seed, $params, $client, $idea);
if ($result === 'missing') {
    json_error('missing', 'That assignment was not found.', 404);
}
if ($result === 'forbidden') {
    json_error('forbidden', 'That class is not open to this account.', 403);
}
if ($result === 'invalid') {
    json_error('invalid', 'Those controls could not be handed in.', 422);
}
if ($result === 'tamper') {
    json_error('tamper', 'The handed-in number does not match the formula, so it was not recorded.', 422);
}
if ($result === 'locked') {
    json_error('locked', 'The attempt limit for this job has been reached.', 422);
}
json_response($result);
