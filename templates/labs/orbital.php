<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-astro"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet"><?= e($lab['topic']) ?></span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">Each planet accelerates toward the star with <span class="mono">a = GM / r²</span>. A click places a body on a circular orbit at <span class="mono">v = √(GM / r)</span>. Raising the star’s mass pulls those paths into new shapes.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" tabindex="0" role="img" aria-label="Star field. Click empty space to add a planet, or use Add planet."></canvas>
            </div>
            <p class="hint">Click empty space to spawn a planet. Click a planet to inspect it. Keyboard users can use Add planet.</p>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Orbit controls">
            <div class="control">
                <div class="control-label"><label for="star-mass">Star mass</label><output id="mass-out" for="star-mass">280.0</output></div>
                <input id="star-mass" type="range" min="80" max="900" step="0.1" value="280">
            </div>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="add-planet" data-i18n="addPlanet">Add planet</button>
                <button class="btn btn-ghost" type="button" id="toggle-motion">Pause</button>
            </div>
            <div class="btn-row">
                <button class="btn btn-ghost" type="button" id="remove-planet" data-i18n="removeSelected">Remove selected</button>
                <button class="btn btn-ghost" type="button" id="clear-planets" data-i18n="clear">Clear</button>
            </div>
            <dl class="readouts">
                <div><dt>Planets</dt><dd id="stat-count">0</dd></div>
                <div><dt>Selected speed</dt><dd id="stat-speed">—</dd></div>
                <div><dt>Selected radius</dt><dd id="stat-radius">—</dd></div>
                <div><dt>Energy drift</dt><dd id="stat-energy">—</dd></div>
                <div><dt>Motion</dt><dd id="stat-status">Running</dd></div>
            </dl>
            <p class="formula">Point masses and an inverse-square force. Velocity Verlet advances at 1/600 s. Energy drift is the relative change in ½v² − GM/r since the orbit was set.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Add a planet with the button, the A key, or a click away from the star.</li>
                    <li>Drag a planet to a new distance and release. A green ring sets a circular orbit. A red ring snaps it back.</li>
                    <li>Space pauses the sky. Delete removes the selected planet.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
