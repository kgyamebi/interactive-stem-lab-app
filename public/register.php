<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Csrf;
use StemLab\Validator;
use StemLab\View;

if (Auth::check()) {
    redirect('/dashboard.php');
}

$error = '';
$email = '';
$username = '';
$displayName = '';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    Csrf::requireValid();
    if (trim((string) ($_POST['company'] ?? '')) !== '') {
        $error = 'The account could not be created.';
    } else {
        $emailInput = Validator::email($_POST['email'] ?? null);
        $usernameInput = Validator::username($_POST['username'] ?? null);
        $displayInput = Validator::displayName($_POST['display_name'] ?? null);
        $password = Validator::password($_POST['password'] ?? null);
        $confirm = $_POST['confirm'] ?? '';
        $email = $emailInput ?? trim((string) ($_POST['email'] ?? ''));
        $username = $usernameInput ?? trim((string) ($_POST['username'] ?? ''));
        $displayName = $displayInput ?? trim((string) ($_POST['display_name'] ?? ''));
        if ($emailInput === null || $usernameInput === null || $displayInput === null || $password === null) {
            $error = 'Check the name, username, email, and password. Passwords need 10 characters, a letter, and a number.';
        } elseif (!is_string($confirm) || !hash_equals($password, $confirm)) {
            $error = 'The password confirmation does not match.';
        } else {
            $result = Auth::register($emailInput, $usernameInput, $displayInput, $password);
            if ($result['ok']) {
                flash('Your bench is ready.');
                redirect('/dashboard.php');
            }
            $error = $result['message'];
        }
    }
}

View::render('auth/register', [
    'title' => 'Create an account',
    'description' => 'Register a student account for Interactive STEM Lab.',
    'robots' => 'noindex, follow',
    'error' => $error,
    'email' => $email,
    'username' => $username,
    'displayName' => $displayName,
]);
