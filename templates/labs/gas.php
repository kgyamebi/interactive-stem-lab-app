<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-chem"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet"><?= e($lab['topic']) ?></span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">The chamber volume and molecule count stay fixed while you change temperature. Particle speed scales with <span class="mono">√T</span>, so wall impacts — and pressure — rise with <span class="mono">T</span>, as <span class="mono">PV = nRT</span> predicts.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="Gas chamber. Particles move faster as temperature increases."></canvas>
            </div>
            <ul class="legend" aria-label="Particle legend">
                <li><span class="swatch swatch-check"></span> Cooler, slower</li>
                <li><span class="swatch swatch-swap"></span> Hotter, faster</li>
            </ul>
        </div>
        <aside class="panel" aria-label="Gas controls">
            <div class="control">
                <div class="control-label"><label for="temperature">Temperature</label><output id="temp-out" for="temperature">300</output><span>K</span></div>
                <input id="temperature" type="range" min="80" max="900" step="1" value="300">
            </div>
            <div class="control">
                <div class="control-label"><label for="particles">Molecules</label><output id="particles-out" for="particles">220</output></div>
                <input id="particles" type="range" min="80" max="360" step="10" value="220">
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="toggle-motion">Pause</button>
                <button class="btn btn-ghost" type="button" id="reset-gas">Reshuffle</button>
            </div>
            <dl class="readouts">
                <div><dt>Mean speed</dt><dd id="stat-speed">—</dd></div>
                <div><dt>Pressure index</dt><dd id="stat-pressure">—</dd></div>
                <div><dt>Ideal P / P₀</dt><dd id="stat-ratio">1.00</dd></div>
                <div><dt>Motion</dt><dd id="stat-status">Running</dd></div>
            </dl>
            <p class="formula">P₀ is the pressure expected at 300 K. The index counts wall impulses over the last second.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary>How to use this lab</summary>
                <ol>
                    <li>Drag temperature and watch the color and speed of the particles.</li>
                    <li>Compare the pressure index with the ideal ratio T / 300.</li>
                    <li>Pause the motion if you prefer a still chamber.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
