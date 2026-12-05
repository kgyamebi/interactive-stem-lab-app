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
<a class="skip-link" href="#main" data-i18n="skip">Skip to content</a>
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
            <nav class="site-nav" aria-label="Primary" data-i18n-aria="navPrimary">
                <div class="nav-labs">
                    <?php
                    $short = ['projectile' => 'Motion', 'orbital' => 'Orbits', 'gas' => 'Gas', 'sort' => 'Sort', 'search' => 'Search'];
                    $shortKey = ['projectile' => 'navMotion', 'orbital' => 'navOrbits', 'gas' => 'navGas', 'sort' => 'navSort', 'search' => 'navSearch'];
                    foreach ($labs as $item):
                    ?>
                        <a href="<?= e($item['href']) ?>"<?= nav_attr($item['href']) ?><?= isset($shortKey[$item['id']]) ? ' data-i18n="' . e($shortKey[$item['id']]) . '"' : '' ?>><?= e($short[$item['id']] ?? $item['title']) ?></a>
                    <?php endforeach; ?>
                    <a href="/course.php"<?= nav_attr('/course.php') ?> data-i18n="course">Course</a>
                </div>
                <details class="nav-details nav-details-compact">
                    <summary data-i18n="labs">Labs</summary>
                    <div class="nav-menu">
                        <?php foreach ($labs as $item): ?>
                            <a href="<?= e($item['href']) ?>"<?= nav_attr($item['href']) ?>><?= e($item['title']) ?></a>
                        <?php endforeach; ?>
                        <a href="/course.php"<?= nav_attr('/course.php') ?> data-i18n="mechanicsCourse">Mechanics course</a>
                    </div>
                </details>
                <div class="door-switch" role="group" aria-label="How much detail" data-i18n-aria="doorGroup">
                    <button class="door-btn" type="button" id="door-play" aria-pressed="false" data-i18n="play">Play</button>
                    <button class="door-btn" type="button" id="door-course" aria-pressed="true" data-i18n="doorCourse">Course</button>
                </div>
                <button class="tour-replay" type="button" id="access-open" aria-haspopup="dialog" aria-controls="access-dialog" aria-keyshortcuts="Alt+A">
                    <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="2.2"></circle><path d="M10 2.6v2M10 15.4v2M2.6 10h2M15.4 10h2M4.8 4.8l1.4 1.4M13.8 13.8l1.4 1.4M15.2 4.8l-1.4 1.4M6.2 13.8l-1.4 1.4"></path></svg>
                    <span data-i18n="access">Access</span>
                </button>
                <button class="tour-replay" type="button" id="command-open" aria-haspopup="dialog">
                    <span data-i18n="commands">Commands</span>
                </button>
                <button class="tour-replay" type="button" id="tour-replay">
                    <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"></circle><path d="M10 6.5v3.8l2.4 1.5"></path></svg>
                    <span data-i18n="tour">Tour</span>
                </button>
                <?php if ($user): ?>
                    <a href="/dashboard.php"<?= nav_attr('/dashboard.php') ?> data-i18n="bench">Bench</a>
                    <a href="/class.php"<?= nav_attr('/class.php') ?> data-i18n="classNav">Class</a>
                    <a href="/profile.php"<?= nav_attr('/profile.php') ?> data-i18n="profile">Profile</a>
                    <?php if (($user['role_slug'] ?? '') === 'admin'): ?>
                        <a href="/admin.php"<?= nav_attr('/admin.php') ?> data-i18n="admin">Admin</a>
                    <?php endif; ?>
                    <form class="inline-form" method="post" action="/logout.php">
                        <?= csrf_field() ?>
                        <button class="linkish" type="submit" data-i18n="logout">Log out</button>
                    </form>
                <?php else: ?>
                    <a class="nav-quiet" href="/login.php"<?= nav_attr('/login.php') ?> data-i18n="login">Log in</a>
                    <a class="btn btn-primary btn-small" href="/register.php" data-i18n="createAccount">Create account</a>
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
        <p class="noscript" data-i18n="noscript">Simulations use JavaScript for animation. Sign-in, registration, and consent forms on these pages still work without it.</p>
    </noscript>
    <?= $content ?>
</main>
<footer class="site-footer">
    <div class="wrap footer-inner">
        <p>Interactive STEM Lab · <?= e($year) ?></p>
        <nav aria-label="Legal" data-i18n-aria="legalNav">
            <button class="linkish" type="button" id="save-offline" data-i18n="saveOffline">Save for offline</button>
            <a href="/privacy.php"<?= nav_attr('/privacy.php') ?> data-i18n="privacy">Privacy</a>
            <a href="/terms.php"<?= nav_attr('/terms.php') ?> data-i18n="terms">Terms</a>
            <a href="/health.php" data-i18n="statusLink">Status</a>
        </nav>
    </div>
</footer>
<dialog id="access-dialog" class="access-dialog" aria-labelledby="access-title">
    <form id="access-form" class="access-card" method="dialog">
        <div class="access-head">
            <h2 id="access-title" data-i18n="accessTitle">Access and language</h2>
            <button class="btn btn-ghost btn-small" type="submit" data-i18n="close">Close</button>
        </div>
        <p class="hint" data-i18n="accessLead">These choices stay on this browser. The laboratories, seals, and marks stay the same.</p>
        <label><span data-i18n="language">Language</span>
            <select name="lang" id="access-lang">
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
            </select>
        </label>
        <label><span data-i18n="textSize">Text size</span>
            <select name="text">
                <option value="0" data-i18n="optionDefault">Default</option>
                <option value="1" data-i18n="optionLarge">Large</option>
                <option value="2" data-i18n="optionLarger">Larger</option>
                <option value="3" data-i18n="optionLargest">Largest</option>
            </select>
        </label>
        <label><span data-i18n="contrast">Contrast</span>
            <select name="contrast">
                <option value="0" data-i18n="optionDefault">Default</option>
                <option value="1" data-i18n="optionHigher">Higher</option>
            </select>
        </label>
        <label><span data-i18n="typeface">Typeface</span>
            <select name="readable">
                <option value="0" data-i18n="optionDefault">Default</option>
                <option value="1" data-i18n="optionReadable">Readable</option>
            </select>
        </label>
        <label><span data-i18n="links">Links</span>
            <select name="underline">
                <option value="0" data-i18n="optionDefault">Default</option>
                <option value="1" data-i18n="optionUnderlined">Underlined</option>
            </select>
        </label>
        <label><span data-i18n="targets">Targets</span>
            <select name="targets">
                <option value="0" data-i18n="optionDefault">Default</option>
                <option value="1" data-i18n="optionBigger">Larger</option>
            </select>
        </label>
        <label><span data-i18n="readout">Number readout</span>
            <select name="readout">
                <option value="0" data-i18n="optionScreen">Screen reader</option>
                <option value="1" data-i18n="optionVisible">Visible too</option>
            </select>
        </label>
        <label><span data-i18n="motion">Motion</span>
            <select name="motion" id="access-motion">
                <option value="system" data-i18n="optionSystem">Match this device</option>
                <option value="reduce" data-i18n="optionReduce">Reduce</option>
                <option value="allow" data-i18n="optionAllow">Allow the canvases</option>
            </select>
        </label>
        <label><span data-i18n="customary">Units beside the metres</span>
            <select name="customary">
                <option value="0" data-i18n="optionOff">Off</option>
                <option value="1" data-i18n="optionBeside">Yes, beside the metres</option>
            </select>
        </label>
        <p class="hint" data-i18n="accessCourse">Course wording and marked numbers stay in English and metres, so a sealed check means the same thing in every language.</p>
        <p class="hint" data-i18n="accessMotionNote">Canvas motion applies when the page loads.</p>
        <p class="hint" data-i18n="shortcutHint">Alt+A opens this panel. Ctrl+K opens commands.</p>
        <div class="btn-row">
            <button class="btn btn-ghost" type="button" id="access-note" data-i18n="copyNote">Copy a plain note</button>
            <button class="btn btn-ghost" type="button" id="access-reset" data-i18n="resetAccess">Reset</button>
        </div>
    </form>
</dialog>
<div id="toast" class="toast" role="status" aria-live="polite" hidden></div>
<?php if (!$consentSet && $csrf !== ''): ?>
    <aside class="consent" id="consent" aria-labelledby="consent-title">
        <form id="consent-form" method="post" action="/api/consent.php">
            <?= csrf_field() ?>
            <div class="consent-copy">
                <h2 id="consent-title" data-i18n="consentTitle">Cookies and privacy</h2>
                <p data-i18n="consentBody">Necessary cookies keep you signed in and protect forms. Preferences and analytics stay off unless you allow them. This build does not load third-party trackers.</p>
            </div>
            <div class="consent-actions">
                <button class="btn btn-primary" type="submit" name="choice" value="all" data-i18n="acceptAll">Accept all</button>
                <button class="btn btn-ghost" type="submit" name="choice" value="necessary" data-i18n="necessaryOnly">Necessary only</button>
            </div>
            <details class="consent-custom">
                <summary data-i18n="customize">Customize</summary>
                <fieldset>
                    <legend class="sr-only">Optional cookies</legend>
                    <label class="check"><input type="checkbox" name="preferences" value="1"> <span data-i18n="rememberPrefs">Remember lab display preferences</span></label>
                    <label class="check"><input type="checkbox" name="analytics" value="1"> <span data-i18n="allowMetrics">Allow anonymous usage metrics</span></label>
                    <button class="btn btn-ghost" type="submit" name="choice" value="custom" data-i18n="saveChoices">Save choices</button>
                </fieldset>
            </details>
        </form>
    </aside>
<?php endif; ?>
<script src="<?= e(asset('js/access.js')) ?>" defer></script>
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
