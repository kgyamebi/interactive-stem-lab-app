<?php declare(strict_types=1); ?>
<section class="auth-card">
    <p class="eyebrow">Student account</p>
    <h1>Create your bench</h1>
    <p class="lede">A student account can save presets and keep a history of simulation runs.</p>
    <?php if (!empty($error)): ?>
        <p class="flash flash-error" role="alert"><?= e($error) ?></p>
    <?php endif; ?>
    <form method="post" action="/register.php" novalidate>
        <?= csrf_field() ?>
        <div class="hp" aria-hidden="true">
            <label>Company <input name="company" type="text" tabindex="-1" autocomplete="off"></label>
        </div>
        <label for="display_name">Display name</label>
        <input id="display_name" name="display_name" type="text" autocomplete="nickname" required maxlength="80" value="<?= e($displayName) ?>">
        <label for="username">Username</label>
        <input id="username" name="username" type="text" autocomplete="username" required spellcheck="false" value="<?= e($username) ?>">
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="email" required maxlength="255" value="<?= e($email) ?>">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="new-password" required>
        <label for="confirm">Confirm password</label>
        <input id="confirm" name="confirm" type="password" autocomplete="new-password" required>
        <button class="btn btn-primary btn-block" type="submit">Create account</button>
    </form>
    <p class="hint">Already registered? <a href="/login.php">Log in</a>.</p>
</section>
