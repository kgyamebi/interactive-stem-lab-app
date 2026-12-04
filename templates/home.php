<?php declare(strict_types=1); ?>
<section class="hero">
    <div>
        <p class="eyebrow">Five live laboratories</p>
        <h1>Interactive STEM Lab</h1>
        <p class="lede">Launch a projectile, drop a planet into orbit, heat a gas, and watch sorting and search algorithms move their data in real time.</p>
        <div class="btn-row">
            <a class="btn btn-primary" href="/simulations/projectile.php">Start with motion</a>
            <?php if ($user): ?>
                <a class="btn btn-ghost" href="/dashboard.php">Open your dashboard</a>
            <?php else: ?>
                <a class="btn btn-ghost" href="/register.php">Create a free account</a>
            <?php endif; ?>
        </div>
    </div>
    <div class="hero-orb" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
    </div>
</section>
<section class="feature-row" aria-label="What you can do">
    <article>
        <h2>Guest preview</h2>
        <p>Every simulation runs without an account. Signing in adds saved setups and a history of runs.</p>
    </article>
    <article>
        <h2>Live readouts</h2>
        <p>Time of flight, orbital speed, wall pressure, comparisons, and search steps update while you work.</p>
    </article>
    <article>
        <h2>Your bench</h2>
        <p>Students keep their own presets. Administrators can review membership and lab-wide activity.</p>
    </article>
</section>
<section aria-labelledby="labs-heading">
    <div class="section-head">
        <h2 id="labs-heading">Choose a laboratory</h2>
    </div>
    <div class="card-grid">
        <?php foreach ($labs as $item): ?>
            <article class="card">
                <p class="badges">
                    <span class="badge badge-<?= e($item['badge']) ?>"><?= e($item['subject']) ?></span>
                    <span class="badge badge-quiet"><?= e($item['topic']) ?></span>
                </p>
                <h3><a href="<?= e($item['href']) ?>"><?= e($item['title']) ?></a></h3>
                <p><?= e($item['summary']) ?></p>
                <a class="text-link" href="<?= e($item['href']) ?>">Open lab</a>
            </article>
        <?php endforeach; ?>
    </div>
</section>
