<?php
declare(strict_types=1);
$wonderLines = [
    'projectile' => [
        'why' => 'The same idea aims a ball, a fountain, or a firework.',
        'idle' => 'Drag the sky to aim, or press Show me. One throw on Earth, then the same throw on the Moon.',
    ],
    'orbital' => [
        'why' => 'A moon, a space station, and the satellites that carry a map all stay up this way.',
        'idle' => 'Click empty sky to add a world, or press Show me for five at once.',
    ],
    'gas' => [
        'why' => 'This is why a sealed bottle feels tighter after it sits in the sun.',
        'idle' => 'Warm the chamber, or press Show me and watch cold become hot.',
    ],
    'sort' => [
        'why' => 'This is how a phone puts a contact list in order.',
        'idle' => 'Press start, or press Show me and watch the bars walk into place.',
    ],
    'search' => [
        'why' => 'This is how you find a word in a dictionary without reading every page.',
        'idle' => 'Pick a target, or press Show me and watch half the row disappear at a time.',
    ],
];
$wonder = $wonderLines[$lab['id']] ?? ['why' => '', 'idle' => ''];
?>
<section class="wonder" aria-label="In plain words">
    <div class="wonder-bar">
        <p class="wonder-kicker">In plain words</p>
        <span class="wonder-actions">
            <button class="btn btn-ghost btn-small" type="button" id="copy-link">Copy link</button>
            <button class="btn btn-primary btn-small" type="button" id="show-me">Show me</button>
        </span>
    </div>
    <p class="wonder-plain" id="plain"><?= e($wonder['idle']) ?></p>
    <p class="wonder-why"><?= e($wonder['why']) ?></p>
    <div class="field" id="field">
        <div class="wonder-bar">
            <p class="wonder-kicker">Field notes</p>
            <span class="wonder-actions">
                <button class="btn btn-ghost btn-small" type="button" id="pin-result">Pin</button>
                <button class="btn btn-ghost btn-small" type="button" id="download-report">Report</button>
            </span>
        </div>
        <label for="predict">Predict before you run</label>
        <input id="predict" type="number" step="any" inputmode="decimal">
        <p class="hint" id="predict-hint"></p>
        <p class="field-score" id="predict-score">The difference appears after the run.</p>
        <p class="field-pin" id="pin-readout">Nothing pinned yet. Finish a run, then pin it to measure the next one against it.</p>
        <p class="field-sense" id="sensitivity"></p>
        <ol class="missions" id="missions"></ol>
    </div>
    <div class="trials">
        <div class="wonder-bar">
            <p class="wonder-kicker">Trials</p>
            <button class="btn btn-ghost btn-small" type="button" id="copy-trials">Copy trials</button>
        </div>
        <ol class="trial-log" id="trial-log"></ol>
    </div>
</section>
