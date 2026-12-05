<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-physics"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet">Week 5</span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">One oscillation takes 2π times the square root of mass over stiffness. The energy depends on the amplitude, not on where the bob is.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="A mass on an ideal spring."></canvas>
            </div>
            <ul class="legend" aria-label="Scene legend">
                <li><span class="swatch swatch-check"></span> Spring</li>
                <li><span class="swatch swatch-found"></span> Mass</li>
            </ul>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Spring controls">
            <div class="control">
                <div class="control-label"><label for="mass">Mass</label><output id="mass-out" for="mass">1.00</output><span>kg</span></div>
                <input id="mass" type="range" min="0.1" max="20" step="0.01" value="1">
            </div>
            <div class="control">
                <div class="control-label"><label for="stiffness">Stiffness</label><output id="stiffness-out" for="stiffness">20.00</output><span>N/m</span></div>
                <input id="stiffness" type="range" min="0.5" max="200" step="0.01" value="20">
            </div>
            <div class="control">
                <div class="control-label"><label for="amplitude">Amplitude</label><output id="amplitude-out" for="amplitude">0.40</output><span>m</span></div>
                <input id="amplitude" type="range" min="0.05" max="3" step="0.01" value="0.4">
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="launch" data-i18n="release">Release</button>
                <button class="btn btn-ghost" type="button" id="reset" data-i18n="reset">Reset</button>
            </div>
            <dl class="readouts">
                <div><dt>Period</dt><dd id="stat-period">0.00 s</dd></div>
                <div><dt>Energy</dt><dd id="stat-energy">0.00 J</dd></div>
                <div><dt>Position</dt><dd id="stat-position">0.00 m</dd></div>
                <div><dt>Energy now</dt><dd id="stat-live">0.00 J</dd></div>
                <div><dt>Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="formula">T = 2π √(m / k). Energy = ½ k A². Ideal spring, Hooke’s law, no friction.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Choose the mass, the stiffness, and how far you pull it.</li>
                    <li>Press Release. The bob passes the centre and returns.</li>
                    <li>The notebook checks the period and the stored energy.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
