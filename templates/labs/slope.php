<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-physics"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet">Week 2</span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">The same throw, aimed up a straight slope. The notebook’s distance is measured along the slope, not along the ground.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="A throw landing on a straight incline."></canvas>
            </div>
            <ul class="legend" aria-label="Scene legend">
                <li><span class="swatch swatch-pivot"></span> Same throw, flat</li>
                <li><span class="swatch swatch-compare"></span> Path</li>
                <li><span class="swatch swatch-check"></span> Slope</li>
                <li><span class="swatch swatch-found"></span> Shell</li>
            </ul>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Slope controls">
            <div class="control">
                <div class="control-label"><label for="angle">Launch angle</label><output id="angle-out" for="angle">45.00</output><span>°</span></div>
                <input id="angle" type="range" min="0" max="85" step="0.01" value="45">
            </div>
            <div class="control">
                <div class="control-label"><label for="velocity">Initial velocity</label><output id="velocity-out" for="velocity">28.00</output><span>m/s</span></div>
                <input id="velocity" type="range" min="5" max="80" step="0.01" value="28">
            </div>
            <div class="control">
                <div class="control-label"><label for="incline">Incline</label><output id="incline-out" for="incline">15.00</output><span>°</span></div>
                <input id="incline" type="range" min="-30" max="60" step="0.01" value="15">
            </div>
            <div class="control">
                <div class="control-label"><label for="gravity">Gravity</label><output id="gravity-out" for="gravity">9.80665</output><span>m/s²</span></div>
                <input id="gravity" type="range" min="0.5" max="25" step="0.00001" value="9.80665">
            </div>
            <div class="chip-row" role="group" aria-label="Gravity presets">
                <button type="button" class="chip" data-gravity="9.80665" data-i18n="earth">Earth</button>
                <button type="button" class="chip" data-gravity="1.62" data-i18n="moon">Moon</button>
                <button type="button" class="chip" data-gravity="3.71" data-i18n="mars">Mars</button>
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="launch" data-i18n="launch">Launch</button>
                <button class="btn btn-ghost" type="button" id="reset" data-i18n="reset">Reset</button>
            </div>
            <dl class="readouts">
                <div><dt>Time in air</dt><dd id="stat-time">0.00 s</dd></div>
                <div><dt>Along the ground</dt><dd id="stat-horizontal">0.00 m</dd></div>
                <div><dt>Along the slope</dt><dd id="stat-range">0.00 m</dd></div>
                <div><dt>Same throw, flat</dt><dd id="stat-flat">0.00 m</dd></div>
                <div><dt>Slope minus flat</dt><dd id="stat-gap">0.00 m</dd></div>
                <div><dt>Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="formula">t = 2 (v sinθ − v cosθ tanα) / g, while the launch clears the slope. Range along the slope = (v cosθ · t) / cosα. When α is 0 this is the ordinary flat-ground range. Vacuum, straight slope, constant g.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Set the launch and the incline. A positive incline rises in front of the cannon.</li>
                    <li>Press Launch or Space. The shell follows the arc and meets the slope.</li>
                    <li>The notebook recomputes the range on its own. Flat ground should match Week 1.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
