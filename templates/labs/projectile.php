<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-physics"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet"><?= e($lab['topic']) ?></span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">A shell leaves the cannon with speed <span class="mono">v</span> at angle <span class="mono">θ</span>. With constant gravity it traces <span class="mono">y = x tanθ − g x² / (2 v² cos²θ)</span>.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="Cannon and predicted projectile arc. Press Launch to fire."></canvas>
            </div>
            <ul class="legend" aria-label="Scene legend" data-i18n-aria="sceneLegend">
                <li><span class="swatch swatch-compare"></span> <span data-i18n="predicted">Predicted path</span></li>
                <li><span class="swatch swatch-check"></span> <span data-i18n="flown">Flown path</span></li>
                <li><span class="swatch swatch-pivot"></span> <span data-i18n="previous">Previous flight</span></li>
                <li><span class="swatch swatch-found"></span> <span data-i18n="shell">Shell</span></li>
            </ul>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Projectile controls" data-i18n-aria="projectileControls">
            <div class="control">
                <div class="control-label"><label for="angle" data-i18n="launchAngle">Launch angle</label><output id="angle-out" for="angle">55.00</output><span>°</span></div>
                <input id="angle" type="range" min="0" max="90" step="0.01" value="55">
            </div>
            <div class="control">
                <div class="control-label"><label for="velocity" data-i18n="initialVelocity">Initial velocity</label><output id="velocity-out" for="velocity">28.00</output><span>m/s</span></div>
                <input id="velocity" type="range" min="5" max="120" step="0.01" value="28">
            </div>
            <div class="control">
                <div class="control-label"><label for="gravity" data-i18n="gravity">Gravity</label><output id="gravity-out" for="gravity">9.80665</output><span>m/s²</span></div>
                <input id="gravity" type="range" min="0.5" max="25" step="0.00001" value="9.80665">
            </div>
            <div class="chip-row" role="group" aria-label="Gravity presets" data-i18n-aria="gravityPresets">
                <button type="button" class="chip" data-gravity="9.80665" data-i18n="earth">Earth</button>
                <button type="button" class="chip" data-gravity="1.62" data-i18n="moon">Moon</button>
                <button type="button" class="chip" data-gravity="3.71" data-i18n="mars">Mars</button>
                <button type="button" class="chip" data-gravity="24.79" data-i18n="jupiter">Jupiter</button>
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="launch" data-i18n="launch">Launch</button>
                <button class="btn btn-ghost" type="button" id="reset" data-i18n="reset">Reset</button>
            </div>
            <dl class="readouts">
                <div><dt data-i18n="timeInAir">Time in air</dt><dd id="stat-time">0.00 s</dd></div>
                <div><dt data-i18n="maxHeight">Max height</dt><dd id="stat-height">0.00 m</dd></div>
                <div><dt data-i18n="distance">Distance</dt><dd id="stat-range">0.00 m</dd></div>
                <div><dt data-i18n="statusWord">Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="formula" lang="en">t = 2 v sinθ / g &nbsp;·&nbsp; h = v² sin²θ / 2g &nbsp;·&nbsp; R = v² sin(2θ) / g. Vacuum, flat ground, constant g. Earth uses standard gravity, 9.80665 m/s². The figures are that closed form.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Drag the sky to aim the cannon, or move the sliders.</li>
                    <li>Press Launch or Space. The readouts follow the shell, then settle on the full flight.</li>
                    <li>Fire again to compare the new arc with the violet trail of the last one.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
