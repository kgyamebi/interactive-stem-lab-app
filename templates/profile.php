<?php declare(strict_types=1); ?>
<header class="page-head">
    <p class="eyebrow">Account</p>
    <h1>Profile</h1>
    <p class="lede"><?= e((string) $user['email']) ?> · @<?= e((string) $user['username']) ?> · <?= e((string) $user['role_name']) ?></p>
</header>
<div class="split">
    <form class="panel" method="post" action="/profile.php">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="profile">
        <h2>Display name</h2>
        <?php if (($formError['profile'] ?? '') !== ''): ?>
            <p class="flash flash-error" role="alert"><?= e($formError['profile']) ?></p>
        <?php endif; ?>
        <label for="display_name">Name shown on your dashboard</label>
        <input id="display_name" name="display_name" type="text" required maxlength="80" value="<?= e($displayName) ?>">
        <button class="btn btn-primary" type="submit">Save name</button>
    </form>
    <form class="panel" method="post" action="/profile.php">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="password">
        <h2>Password</h2>
        <?php if (($formError['password'] ?? '') !== ''): ?>
            <p class="flash flash-error" role="alert"><?= e($formError['password']) ?></p>
        <?php endif; ?>
        <label for="current_password">Current password</label>
        <input id="current_password" name="current_password" type="password" autocomplete="current-password" required>
        <label for="new_password">New password</label>
        <input id="new_password" name="new_password" type="password" autocomplete="new-password" required minlength="10">
        <p class="hint">At least 10 characters, with one letter and one number.</p>
        <button class="btn btn-primary" type="submit">Change password</button>
    </form>
</div>
