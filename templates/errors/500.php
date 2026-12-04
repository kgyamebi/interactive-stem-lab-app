<?php declare(strict_types=1); ?>
<section class="error-page">
    <p class="eyebrow">500</p>
    <h1>Something went wrong</h1>
    <p class="lede">The lab could not finish this request.</p>
    <?php if (!empty($reference)): ?>
        <p class="hint">Reference <?= e($reference) ?></p>
    <?php endif; ?>
    <a class="btn btn-primary" href="/">Try the home page</a>
</section>
