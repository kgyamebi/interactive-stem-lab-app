<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-physics"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet">Week 3</span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">Drop a ball. The next apex is the drop height times the restitution, squared.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="A ball dropped onto a floor, with the next apex marked."></canvas>
            </div>
            <ul class="legend" aria-label="Scene legend">
                <li><span class="swatch swatch-compare"></span> Drop</li>
                <li><span class="swatch swatch-found"></span> Next apex</li>
            </ul>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Bounce controls">
            <div class="control">
                <div class="control-label"><label for="height">Drop height</label><output id="height-out" for="height">8.00</output><span>m</span></div>
                <input id="height" type="range" min="0.5" max="40" step="0.01" value="8">
            </div>
            <div class="control">
                <div class="control-label"><label for="restitution">Restitution</label><output id="restitution-out" for="restitution">0.80</output><span>e</span></div>
                <input id="restitution" type="range" min="0" max="1" step="0.01" value="0.8">
            </div>
            <div class="control">
                <div class="control-label"><label for="gravity">Gravity</label><output id="gravity-out" for="gravity">9.80665</output><span>m/s²</span></div>
                <input id="gravity" type="range" min="0.5" max="25" step="0.00001" value="9.80665">
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="launch" data-i18n="drop">Drop</button>
                <button class="btn btn-ghost" type="button" id="reset" data-i18n="reset">Reset</button>
            </div>
            <dl class="readouts">
                <div><dt>Next height</dt><dd id="stat-next">0.00 m</dd></div>
                <div><dt>Second apex</dt><dd id="stat-second">0.00 m</dd></div>
                <div><dt>Third apex</dt><dd id="stat-third">0.00 m</dd></div>
                <div><dt>Fall time</dt><dd id="stat-fall">0.00 s</dd></div>
                <div><dt>Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="formula">Next height = e² h. Fall time = √(2h / g). No air resistance, and the floor does not move. e = 1 returns to the same height. e = 0 stays on the floor.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Choose a drop and how springy the floor is.</li>
                    <li>Press Drop. The dashed line is the next apex, e² times the drop.</li>
                    <li>The notebook checks that height, and the time to reach the floor.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
