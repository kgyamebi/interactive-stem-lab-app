<?php declare(strict_types=1); ?>
<header class="page-head">
    <p class="eyebrow">Verification</p>
    <h1>Check this card</h1>
    <p class="lede">This page recomputes the closed form from the controls in the link. It does not trust the number printed on the card.</p>
</header>
<section class="panel">
    <?php if ($lab === null): ?>
        <p>That laboratory is not on this bench.</p>
    <?php elseif (!$checked['ok']): ?>
        <p>The link is missing the controls this formula needs.</p>
    <?php elseif ($official === null): ?>
        <p><?= e((string) $lab['title']) ?> keeps its own record. This page only recomputes a closed form.</p>
    <?php else: ?>
        <p>The formula gives <strong><?= e(number_format((float) $official, 6, '.', '')) ?></strong> for <?= e((string) $lab['title']) ?>.</p>
        <?php if ($shown === null): ?>
            <p class="hint">Add <span class="mono">shown</span> to the link to compare it with a printed card.</p>
        <?php elseif ($agrees): ?>
            <p class="flash flash-ok" role="status">The printed <?= e(number_format((float) $shown, 6, '.', '')) ?> matches the formula.</p>
        <?php else: ?>
            <p class="flash flash-error" role="status">The printed <?= e(number_format((float) $shown, 6, '.', '')) ?> does not match the formula.</p>
        <?php endif; ?>
        <ul class="course-list">
            <?php foreach ($checked['params'] as $key => $value): ?>
                <li>
                    <span><strong><?= e((string) $key) ?></strong><span><?= e(is_scalar($value) ? (string) $value : '') ?></span></span>
                </li>
            <?php endforeach; ?>
        </ul>
    <?php endif; ?>
</section>
