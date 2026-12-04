<?php

declare(strict_types=1);

$fullTitle = $title === 'Interactive STEM Lab' ? $title : $title . ' · Interactive STEM Lab';
$ogImage = app_url() . '/assets/og.svg';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= e($fullTitle) ?></title>
    <meta name="description" content="<?= e($description) ?>">
    <meta name="robots" content="<?= e($robots) ?>">
    <meta name="theme-color" content="#070709">
    <link rel="canonical" href="<?= e($canonical) ?>">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Interactive STEM Lab">
    <meta property="og:title" content="<?= e($fullTitle) ?>">
    <meta property="og:description" content="<?= e($description) ?>">
    <meta property="og:url" content="<?= e($canonical) ?>">
    <meta property="og:image" content="<?= e($ogImage) ?>">
    <meta name="twitter:card" content="summary">
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="<?= e(asset('css/app.css')) ?>">
    <link rel="stylesheet" href="<?= e(asset('css/tutorial.css')) ?>">
    <?php if ($csrf !== ''): ?>
        <meta name="csrf-token" content="<?= e($csrf) ?>">
    <?php endif; ?>
</head>
<body class="<?= e(trim('site ' . $bodyClass)) ?>" data-auth="<?= $user ? '1' : '0' ?>"<?= $labId !== '' ? ' data-lab="' . e($labId) . '"' : '' ?>>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
    <div class="wrap">
        <div class="nav-pill">
            <a class="brand" href="/">
                <svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
                    <circle cx="24" cy="24" r="5"></circle>
                    <ellipse cx="24" cy="24" rx="18" ry="7"></ellipse>
                    <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(60 24 24)"></ellipse>
                    <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(120 24 24)"></ellipse>
                </svg>
                <span>STEM Lab</span>
            </a>
            <nav class="site-nav" aria-label="Primary">
                <div class="nav-labs">
                    <?php
                    $short = ['projectile' => 'Motion', 'orbital' => 'Orbits', 'gas' => 'Gas', 'sort' => 'Sort', 'search' => 'Search'];
                    foreach ($labs as $item):
                    ?>
                        <a href="<?= e($item['href']) ?>"<?= nav_attr($item['href']) ?>><?= e($short[$item['id']] ?? $item['title']) ?></a>
                    <?php endforeach; ?>
                    <a href="/course.php"<?= nav_attr('/course.php') ?>>Course</a>
                </div>
                <details class="nav-details nav-details-compact">
                    <summary>Labs</summary>
                    <div class="nav-menu">
                        <?php foreach ($labs as $item): ?>
                            <a href="<?= e($item['href']) ?>"<?= nav_attr($item['href']) ?>><?= e($item['title']) ?></a>
                        <?php endforeach; ?>
                        <a href="/course.php"<?= nav_attr('/course.php') ?>>Mechanics course</a>
                    </div>
                </details>
                <div class="door-switch" role="group" aria-label="How much detail">
                    <button class="door-btn" type="button" id="door-play" aria-pressed="false">Play</button>
                    <button class="door-btn" type="button" id="door-course" aria-pressed="true">Course</button>
                </div>
                <button class="tour-replay" type="button" id="command-open" aria-haspopup="dialog">
                    <span>Commands</span>
                </button>
                <button class="tour-replay" type="button" id="tour-replay">
                    <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"></circle><path d="M10 6.5v3.8l2.4 1.5"></path></svg>
                    <span>Tour</span>
                </button>
                <?php if ($user): ?>
                    <a href="/dashboard.php"<?= nav_attr('/dashboard.php') ?>>Bench</a>
                    <a href="/class.php"<?= nav_attr('/class.php') ?>>Class</a>
                    <a href="/profile.php"<?= nav_attr('/profile.php') ?>>Profile</a>
                    <?php if (($user['role_slug'] ?? '') === 'admin'): ?>
                        <a href="/admin.php"<?= nav_attr('/admin.php') ?>>Admin</a>
                    <?php endif; ?>
                    <form class="inline-form" method="post" action="/logout.php">
                        <?= csrf_field() ?>
                        <button class="linkish" type="submit">Log out</button>
                    </form>
                <?php else: ?>
                    <a class="nav-quiet" href="/login.php"<?= nav_attr('/login.php') ?>>Log in</a>
                    <a class="btn btn-primary btn-small" href="/register.php">Create account</a>
                <?php endif; ?>
            </nav>
        </div>
    </div>
</header>
<main id="main" class="wrap">
    <?php if (is_array($flashMessage)): ?>
        <p class="flash flash-<?= e($flashMessage['type']) ?>" role="status"><?= e($flashMessage['message']) ?></p>
    <?php endif; ?>
    <noscript>
        <p class="noscript">Simulations use JavaScript for animation. Sign-in, registration, and consent forms on these pages still work without it.</p>
    </noscript>
    <?= $content ?>
</main>
<footer class="site-footer">
    <div class="wrap footer-inner">
        <p>Interactive STEM Lab · <?= e($year) ?></p>
        <nav aria-label="Legal">
            <button class="linkish" type="button" id="save-offline">Save for offline</button>
            <a href="/privacy.php"<?= nav_attr('/privacy.php') ?>>Privacy</a>
            <a href="/terms.php"<?= nav_attr('/terms.php') ?>>Terms</a>
            <a href="/health.php">Status</a>
        </nav>
    </div>
</footer>
<div id="toast" class="toast" role="status" aria-live="polite" hidden></div>
<?php if (!$consentSet && $csrf !== ''): ?>
    <aside class="consent" id="consent" aria-labelledby="consent-title">
        <form id="consent-form" method="post" action="/api/consent.php">
            <?= csrf_field() ?>
            <div class="consent-copy">
                <h2 id="consent-title">Cookies and privacy</h2>
                <p>Necessary cookies keep you signed in and protect forms. Preferences and analytics stay off unless you allow them. This build does not load third-party trackers.</p>
            </div>
            <div class="consent-actions">
                <button class="btn btn-primary" type="submit" name="choice" value="all">Accept all</button>
                <button class="btn btn-ghost" type="submit" name="choice" value="necessary">Necessary only</button>
            </div>
            <details class="consent-custom">
                <summary>Customize</summary>
                <fieldset>
                    <legend class="sr-only">Optional cookies</legend>
                    <label class="check"><input type="checkbox" name="preferences" value="1"> Remember lab display preferences</label>
                    <label class="check"><input type="checkbox" name="analytics" value="1"> Allow anonymous usage metrics</label>
                    <button class="btn btn-ghost" type="submit" name="choice" value="custom">Save choices</button>
                </fieldset>
            </details>
        </form>
    </aside>
<?php endif; ?>
<script src="<?= e(asset('js/core.js')) ?>" defer></script>
<script src="<?= e(asset('js/motion.js')) ?>" defer></script>
<script src="<?= e(asset('js/wonder.js')) ?>" defer></script>
<?php foreach ($scripts as $script): ?>
    <?php if (is_string($script) && preg_match('/^[a-z0-9-]+\.js$/', $script)): ?>
        <script src="<?= e(asset('js/' . $script)) ?>" defer></script>
    <?php endif; ?>
<?php endforeach; ?>
<script src="<?= e(asset('js/tutorial.js')) ?>" defer></script>
</body>
</html>
