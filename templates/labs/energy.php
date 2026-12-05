<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-physics"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet">Week 4</span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">Kinetic and potential trade places. The total, and the highest point it can reach, stay in agreement.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="A mass tossed upward, with kinetic and potential energy shown as bars."></canvas>
            </div>
            <ul class="legend" aria-label="Scene legend">
                <li><span class="swatch swatch-compare"></span> Kinetic</li>
                <li><span class="swatch swatch-found"></span> Potential</li>
            </ul>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Energy controls">
            <div class="control">
                <div class="control-label"><label for="mass">Mass</label><output id="mass-out" for="mass">1.00</output><span>kg</span></div>
                <input id="mass" type="range" min="0.1" max="20" step="0.01" value="1">
            </div>
            <div class="control">
                <div class="control-label"><label for="speed">Upward speed</label><output id="speed-out" for="speed">8.00</output><span>m/s</span></div>
                <input id="speed" type="range" min="0" max="80" step="0.01" value="8">
            </div>
            <div class="control">
                <div class="control-label"><label for="height">Starting height</label><output id="height-out" for="height">2.00</output><span>m</span></div>
                <input id="height" type="range" min="0" max="40" step="0.01" value="2">
            </div>
            <div class="control">
                <div class="control-label"><label for="gravity">Gravity</label><output id="gravity-out" for="gravity">9.80665</output><span>m/s²</span></div>
                <input id="gravity" type="range" min="0.5" max="25" step="0.00001" value="9.80665">
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="launch" data-i18n="toss">Toss</button>
                <button class="btn btn-ghost" type="button" id="reset" data-i18n="reset">Reset</button>
            </div>
            <dl class="readouts">
                <div><dt>Kinetic</dt><dd id="stat-kinetic">0.00 J</dd></div>
                <div><dt>Potential</dt><dd id="stat-potential">0.00 J</dd></div>
                <div><dt>Total</dt><dd id="stat-total">0.00 J</dd></div>
                <div><dt>Apex</dt><dd id="stat-apex">0.00 m</dd></div>
                <div><dt>Kinetic now</dt><dd id="stat-now-ke">0.00 J</dd></div>
                <div><dt>Potential now</dt><dd id="stat-now-pe">0.00 J</dd></div>
                <div><dt>Sum now</dt><dd id="stat-now-sum">0.00 J</dd></div>
                <div><dt>Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="formula">KE = ½ m v². PE = m g h. Total = KE + PE. Apex = h + v² / (2g). At the apex the total equals m g times that height. No friction, and g is constant.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Set the mass, the upward speed, and the height it starts from.</li>
                    <li>Press Toss. The bars trade, and the total line stays put.</li>
                    <li>The notebook checks the total against m g times the apex.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
