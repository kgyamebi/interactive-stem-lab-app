<?php declare(strict_types=1); ?>
<section class="auth-card">
    <p class="eyebrow">Welcome back</p>
    <h1>Log in</h1>
    <p class="lede">Open your saved presets and the runs you have logged.</p>
    <?php if (!empty($error)): ?>
        <p class="flash flash-error" role="alert"><?= e($error) ?></p>
    <?php endif; ?>
    <form method="post" action="/login.php" novalidate>
        <?= csrf_field() ?>
        <input type="hidden" name="next" value="<?= e($next) ?>">
        <div class="hp" aria-hidden="true">
            <label>Company <input name="company" type="text" tabindex="-1" autocomplete="off"></label>
        </div>
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="username" required maxlength="255" value="<?= e($email) ?>">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>
        <button class="btn btn-primary btn-block" type="submit">Log in</button>
    </form>
    <p class="hint">New here? <a href="/register.php">Create an account</a>. Guests can still <a href="/simulations/projectile.php">preview a lab</a>.</p>
</section>
