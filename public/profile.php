<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Csrf;
use StemLab\Repositories\UserRepository;
use StemLab\Validator;
use StemLab\View;

if (!Auth::check()) {
    redirect('/login.php?next=' . rawurlencode('/profile.php'));
}

$user = Auth::user();
$displayName = (string) ($user['display_name'] ?? '');
$formError = ['profile' => '', 'password' => ''];

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    Csrf::requireValid();
    $action = (string) ($_POST['action'] ?? '');
    if ($action === 'profile') {
        $name = Validator::displayName($_POST['display_name'] ?? null);
        if ($name === null) {
            $formError['profile'] = 'Use a display name up to 80 characters.';
            $displayName = trim((string) ($_POST['display_name'] ?? ''));
        } else {
            UserRepository::updateProfile((int) Auth::id(), $name);
            Auth::refresh();
            flash('Display name saved.');
            redirect('/profile.php');
        }
    } elseif ($action === 'password') {
        $current = (string) ($_POST['current_password'] ?? '');
        $next = Validator::password($_POST['new_password'] ?? null);
        $hash = (string) ($user['password_hash'] ?? '');
        if ($next === null) {
            $formError['password'] = 'New passwords need 10 characters, a letter, and a number.';
        } elseif (!password_verify($current, $hash)) {
            $formError['password'] = 'The current password does not match.';
        } else {
            UserRepository::updatePassword((int) Auth::id(), $next);
            session_regenerate_id(true);
            flash('Password updated.');
            redirect('/profile.php');
        }
    }
}

View::render('profile', [
    'title' => 'Profile',
    'description' => 'Update your Interactive STEM Lab profile.',
    'robots' => 'noindex, nofollow',
    'displayName' => $displayName,
    'formError' => $formError,
]);
