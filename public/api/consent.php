<?php

declare(strict_types=1);

require __DIR__ . '/../../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Csrf;
use StemLab\Repositories\ConsentRepository;

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    if (expects_json()) {
        json_error('rejected', 'That request could not be processed.', 405);
    }
    redirect('/');
}

Csrf::requireValid();
$body = request_body();
$choice = (string) ($body['choice'] ?? '');
if (!in_array($choice, ['all', 'necessary', 'custom'], true)) {
    if (expects_json()) {
        json_error('invalid', 'Choose a consent option.', 422);
    }
    flash('Choose a consent option.', 'error');
    redirect(safe_return('/'));
}

$preferences = $choice === 'all' || ($choice === 'custom' && !empty($body['preferences']));
$analytics = $choice === 'all' || ($choice === 'custom' && !empty($body['analytics']));
$subject = ConsentRepository::subjectKey();
ConsentRepository::save($subject, Auth::id(), $preferences, $analytics);
ConsentRepository::rememberChoice($choice === 'custom' ? 'custom' : $choice);

if (expects_json()) {
    json_response(['ok' => true, 'choice' => $choice]);
}
flash('Consent preferences saved.');
redirect(safe_return('/'));
