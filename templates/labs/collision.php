<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-physics"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet">Week 6</span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">Two masses meet on a straight line. Momentum is unchanged. Restitution decides how the speeds are shared.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="Two blocks colliding on a straight line."></canvas>
            </div>
            <ul class="legend" aria-label="Scene legend">
                <li><span class="swatch swatch-compare"></span> First mass</li>
                <li><span class="swatch swatch-found"></span> Second mass</li>
            </ul>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Collision controls">
            <div class="control">
                <div class="control-label"><label for="m1">First mass</label><output id="m1-out" for="m1">1.00</output><span>kg</span></div>
                <input id="m1" type="range" min="0.1" max="20" step="0.01" value="1">
            </div>
            <div class="control">
                <div class="control-label"><label for="u1">First speed</label><output id="u1-out" for="u1">4.00</output><span>m/s</span></div>
                <input id="u1" type="range" min="-20" max="20" step="0.01" value="4">
            </div>
            <div class="control">
                <div class="control-label"><label for="m2">Second mass</label><output id="m2-out" for="m2">2.00</output><span>kg</span></div>
                <input id="m2" type="range" min="0.1" max="20" step="0.01" value="2">
            </div>
            <div class="control">
                <div class="control-label"><label for="u2">Second speed</label><output id="u2-out" for="u2">0.00</output><span>m/s</span></div>
                <input id="u2" type="range" min="-20" max="20" step="0.01" value="0">
            </div>
            <div class="control">
                <div class="control-label"><label for="restitution">Restitution</label><output id="restitution-out" for="restitution">1.00</output><span>e</span></div>
                <input id="restitution" type="range" min="0" max="1" step="0.01" value="1">
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="launch" data-i18n="collide">Collide</button>
                <button class="btn btn-ghost" type="button" id="reset" data-i18n="reset">Reset</button>
            </div>
            <dl class="readouts">
                <div><dt>First speed after</dt><dd id="stat-v1">0.00 m/s</dd></div>
                <div><dt>Second speed after</dt><dd id="stat-v2">0.00 m/s</dd></div>
                <div><dt>Momentum before</dt><dd id="stat-momentum">0.00</dd></div>
                <div><dt>Momentum after</dt><dd id="stat-after">0.00</dd></div>
                <div><dt>Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="formula">v₁ = (m₁u₁ + m₂u₂ − m₂ e (u₁ − u₂)) / (m₁ + m₂). v₂ = (m₁u₁ + m₂u₂ + m₁ e (u₁ − u₂)) / (m₁ + m₂). Momentum m₁u₁ + m₂u₂ is the same before and after. One dimension, no friction.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Set both masses and the speeds they have before they meet. Rightward is positive.</li>
                    <li>Press Collide. Equal masses with e = 1 exchange their speeds.</li>
                    <li>The notebook checks the second speed and that momentum is unchanged.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
