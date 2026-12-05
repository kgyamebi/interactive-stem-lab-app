<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-cs"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet"><?= e($lab['topic']) ?></span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">Linear search checks every cell. Binary search needs a sorted row and throws away half of the remaining cells after each probe. Amber is the cell being checked, dim bars are eliminated, and green is a match.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="Bar chart of the search space. Start a search to highlight the cells being checked."></canvas>
            </div>
            <ul class="legend" aria-label="Search colors">
                <li><span class="swatch swatch-idle"></span> Still possible</li>
                <li><span class="swatch swatch-compare"></span> Checking</li>
                <li><span class="swatch swatch-eliminated"></span> Eliminated</li>
                <li><span class="swatch swatch-found"></span> Found</li>
            </ul>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Search controls">
            <div class="control">
                <label for="algorithm">Algorithm</label>
                <select id="algorithm">
                    <option value="linear">Linear search · O(n)</option>
                    <option value="binary" selected>Binary search · O(log n)</option>
                </select>
            </div>
            <div class="control">
                <label for="target">Target value</label>
                <input id="target" type="number" min="0" max="999" step="1" value="24">
            </div>
            <div class="control">
                <div class="control-label"><label for="size">Array size</label><output id="size-out" for="size">21</output></div>
                <input id="size" type="range" min="5" max="48" step="1" value="21">
            </div>
            <div class="control">
                <div class="control-label"><label for="speed">Animation speed</label><output id="speed-out" for="speed">55</output></div>
                <input id="speed" type="range" min="1" max="100" step="1" value="55">
            </div>
            <label class="check"><input id="shuffle-order" type="checkbox"> Shuffle the row (linear search only)</label>
            <div class="btn-row">
                <button class="btn btn-primary" type="button" id="start">Start</button>
                <button class="btn btn-ghost" type="button" id="pause">Pause</button>
                <button class="btn btn-ghost" type="button" id="step">Step</button>
            </div>
            <div class="control">
                <div class="control-label"><label for="sample-seed">Sample seed</label><output id="seed-out" for="sample-seed">1</output></div>
                <input id="sample-seed" type="number" min="1" max="4294967295" step="1" value="1">
            </div>
            <div class="btn-row">
                <button class="btn btn-ghost" type="button" id="new-array" data-i18n="newArray">New array</button>
            </div>
            <dl class="readouts">
                <div><dt>Checks</dt><dd id="stat-steps">0</dd></div>
                <div><dt>Target</dt><dd id="stat-target">24</dd></div>
                <div><dt>Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="hint">Click a bar to use its value as the target. A number that is not in the row shows a full miss. The seed redraws this row, and the notebook checks the result with its own scan.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Choose linear or binary search and set a target. Click a bar to use its value.</li>
                    <li>Space starts or pauses. Right arrow checks one cell. Status counts the cells still in play.</li>
                    <li>Binary search sorts the row first, then probes the midpoint.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
