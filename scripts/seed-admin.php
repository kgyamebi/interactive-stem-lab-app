<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Env;
use StemLab\Repositories\UserRepository;
use StemLab\Validator;

$email = Validator::email(Env::get('ADMIN_EMAIL'));
$password = Env::get('ADMIN_PASSWORD');
if ($email === null || Validator::password($password) === null) {
    fwrite(STDERR, "Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 10 characters with a letter and a number.\n");
    exit(1);
}

if (UserRepository::findByEmail($email) !== null) {
    fwrite(STDOUT, "Admin account already exists.\n");
    exit(0);
}

$username = 'admin';
if (UserRepository::findByUsername($username) !== null) {
    $username = 'labadmin';
}

try {
    UserRepository::create($email, $username, 'Lab Admin', $password, 'admin');
} catch (Throwable $exception) {
    fwrite(STDERR, "Could not create the admin account.\n");
    exit(1);
}

fwrite(STDOUT, "Admin account created for {$email}.\n");
