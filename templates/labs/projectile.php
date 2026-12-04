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
            <ul class="legend" aria-label="Scene legend">
                <li><span class="swatch swatch-compare"></span> Predicted path</li>
                <li><span class="swatch swatch-check"></span> Flown path</li>
                <li><span class="swatch swatch-found"></span> Shell</li>
            </ul>
        </div>
        <aside class="panel" aria-label="Projectile controls">
            <div class="control">
                <div class="control-label"><label for="angle">Launch angle</label><output id="angle-out" for="angle">55</output><span>°</span></div>
                <input id="angle" type="range" min="0" max="90" step="1" value="55">
            </div>
            <div class="control">
                <div class="control-label"><label for="velocity">Initial velocity</label><output id="velocity-out" for="velocity">28</output><span>m/s</span></div>
                <input id="velocity" type="range" min="5" max="120" step="1" value="28">
            </div>
            <div class="control">
                <div class="control-label"><label for="gravity">Gravity</label><output id="gravity-out" for="gravity">9.81</output><span>m/s²</span></div>
                <input id="gravity" type="range" min="0.5" max="25" step="0.01" value="9.81">
            </div>
            <div class="chip-row" role="group" aria-label="Gravity presets">
                <button type="button" class="chip" data-gravity="9.81">Earth</button>
                <button type="button" class="chip" data-gravity="1.62">Moon</button>
                <button type="button" class="chip" data-gravity="3.72">Mars</button>
                <button type="button" class="chip" data-gravity="24.79">Jupiter</button>
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="launch">Launch</button>
                <button class="btn btn-ghost" type="button" id="reset">Reset</button>
            </div>
            <dl class="readouts">
                <div><dt>Time in air</dt><dd id="stat-time">0.00 s</dd></div>
                <div><dt>Max height</dt><dd id="stat-height">0.00 m</dd></div>
                <div><dt>Distance</dt><dd id="stat-range">0.00 m</dd></div>
                <div><dt>Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="formula">t = 2 v sinθ / g &nbsp;·&nbsp; h = v² sin²θ / 2g &nbsp;·&nbsp; R = v² sin(2θ) / g</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary>How to use this lab</summary>
                <ol>
                    <li>Move the sliders, or pick a planet’s gravity.</li>
                    <li>Press Launch and watch the shell follow the predicted arc.</li>
                    <li>Sign in to save the setup or log the calculated flight.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
