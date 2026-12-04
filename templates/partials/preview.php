<?php

declare(strict_types=1);

if ($user): ?>
    <p class="preview-banner">Signed in as <?= e((string) $user['display_name']) ?>. Presets and run logs stay on your dashboard.</p>
<?php else: ?>
    <p class="preview-banner">Guest preview. The simulation runs in your browser. <a href="/login.php?next=<?= e(rawurlencode(current_path())) ?>">Sign in</a> to save a preset or log a run.</p>
<?php endif; ?>
