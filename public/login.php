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

$next = safe_path(is_string($_GET['next'] ?? null) ? $_GET['next'] : (is_string($_POST['next'] ?? null) ? $_POST['next'] : ''), '/dashboard.php');
$error = '';
$email = '';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    Csrf::requireValid();
    if (trim((string) ($_POST['company'] ?? '')) !== '') {
        $error = 'Invalid email or password.';
    } else {
        $email = Validator::email($_POST['email'] ?? null) ?? '';
        $password = $_POST['password'] ?? '';
        if ($email === '' || !is_string($password) || $password === '') {
            $error = 'Invalid email or password.';
        } else {
            $result = Auth::attempt($email, $password);
            if ($result === 'ok') {
                flash('Welcome back.');
                redirect($next);
            }
            $error = $result === 'locked'
                ? 'Too many attempts. Try again in 15 minutes.'
                : 'Invalid email or password.';
        }
    }
}

View::render('auth/login', [
    'title' => 'Log in',
    'description' => 'Sign in to Interactive STEM Lab to open saved presets and run history.',
    'robots' => 'noindex, follow',
    'error' => $error,
    'email' => $email,
    'next' => $next,
]);
