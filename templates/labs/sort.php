<?php declare(strict_types=1); ?>
<article class="lab-page">
    <header class="lab-head">
        <p class="badges">
            <span class="badge badge-cs"><?= e($lab['subject']) ?></span>
            <span class="badge badge-quiet"><?= e($lab['topic']) ?></span>
        </p>
        <h1><?= e($lab['title']) ?></h1>
        <p class="lede">Each bar is a value in an array. Amber means a comparison, rose means a swap, violet marks the pivot, and green marks a value in its final place.</p>
    </header>
    <?php require STEM_ROOT . '/templates/partials/preview.php'; ?>
    <div class="lab-grid">
        <div class="stage-column">
            <div class="stage">
                <canvas id="stage" width="960" height="540" role="img" aria-label="Bar chart of an unsorted array. Start a sort to see comparisons and swaps."></canvas>
            </div>
            <ul class="legend" aria-label="Sort colors">
                <li><span class="swatch swatch-idle"></span> Unsorted</li>
                <li><span class="swatch swatch-compare"></span> Comparing</li>
                <li><span class="swatch swatch-swap"></span> Swapping</li>
                <li><span class="swatch swatch-pivot"></span> Pivot</li>
                <li><span class="swatch swatch-found"></span> Sorted</li>
            </ul>
            <?php require STEM_ROOT . '/templates/partials/wonder.php'; ?>
        </div>
        <aside class="panel" aria-label="Sorting controls">
            <div class="control">
                <label for="algorithm">Algorithm</label>
                <select id="algorithm">
                    <option value="bubble">Bubble sort · O(n²)</option>
                    <option value="insertion">Insertion sort · O(n²)</option>
                    <option value="quick" selected>Quick sort · O(n log n) average</option>
                </select>
            </div>
            <div class="control">
                <div class="control-label"><label for="size">Array size</label><output id="size-out" for="size">28</output></div>
                <input id="size" type="range" min="5" max="64" step="1" value="28">
            </div>
            <div class="control">
                <div class="control-label"><label for="speed">Animation speed</label><output id="speed-out" for="speed">70</output></div>
                <input id="speed" type="range" min="1" max="100" step="1" value="70">
            </div>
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
                <button class="btn btn-ghost" type="button" id="shuffle" data-i18n="shuffle">Shuffle</button>
            </div>
            <dl class="readouts">
                <div><dt>Comparisons</dt><dd id="stat-compare">0</dd></div>
                <div><dt>Swaps</dt><dd id="stat-swap">0</dd></div>
                <div><dt>Status</dt><dd id="stat-status">Ready</dd></div>
            </dl>
            <p class="hint">The seed redraws this exact row. A finished sort passes when the bars are in order and still the same values.</p>
            <?php require STEM_ROOT . '/templates/partials/presets.php'; ?>
            <details class="how">
                <summary data-i18n="howTo">How to use this lab</summary>
                <ol>
                    <li>Pick an algorithm, size, and speed. Switching the algorithm keeps the same bars.</li>
                    <li>Space plays or pauses. Right arrow steps one comparison or swap.</li>
                    <li>Click a bar to read its value. Shuffle builds a new random array.</li>
                </ol>
            </details>
        </aside>
    </div>
    <p id="live" class="sr-only" aria-live="polite"></p>
</article>
