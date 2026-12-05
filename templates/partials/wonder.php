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
    'slope' => [
        'why' => 'The same throw, landing up a hill or down one.',
        'idle' => 'Tip the slope, or press Show me and watch the shell meet the incline.',
    ],
    'bounce' => [
        'why' => 'This is why a ball never quite returns to the hand that dropped it.',
        'idle' => 'Choose how springy the floor is, or press Show me for a drop.',
    ],
    'energy' => [
        'why' => 'This is why a tossed ball slows as it rises, then falls faster.',
        'idle' => 'Give it some upward speed, or press Show me and watch the bars trade.',
    ],
    'spring' => [
        'why' => 'This is the tick of a mass on a spring, and of many clocks.',
        'idle' => 'Pull it and release, or press Show me for one full swing.',
    ],
    'collision' => [
        'why' => 'This is two carts meeting on a track, and a cue ball finding another.',
        'idle' => 'Set the two speeds, or press Show me for an even exchange.',
    ],
];
$wonder = $wonderLines[$lab['id']] ?? ['why' => '', 'idle' => ''];
?>
<?php
$caseWeek = isset($_GET['week']) ? (int) $_GET['week'] : 0;
$case = $caseWeek > 0 ? \StemLab\Catalog::caseFor($caseWeek) : null;
?>
<section class="wonder" aria-label="In plain words">
    <?php if (is_array($case) && $case['line'] !== '' && $case['lab'] === (string) ($lab['id'] ?? '')): ?>
        <p class="hint case-line" lang="en"><?= e($case['line']) ?></p>
    <?php endif; ?>
    <div class="wonder-bar">
        <p class="wonder-kicker" data-i18n="plainWords">In plain words</p>
        <span class="wonder-actions">
            <button class="btn btn-ghost btn-small" type="button" id="copy-link" data-i18n="copyLink">Copy link</button>
            <button class="btn btn-ghost btn-small" type="button" id="share-card" data-i18n="card">Card</button>
            <button class="btn btn-primary btn-small" type="button" id="show-me" data-i18n="showMe">Show me</button>
        </span>
    </div>
    <p class="wonder-plain" id="plain" lang="en"><?= e($wonder['idle']) ?></p>
    <p class="wonder-why" lang="en"><?= e($wonder['why']) ?></p>
    <?php $limits = \StemLab\Catalog::limits((string) $lab['id']); ?>
    <?php $assume = \StemLab\Catalog::assume((string) $lab['id']); ?>
    <?php if ($limits !== '' || $assume !== ''): ?><p class="hint" id="model-limit" data-assume="<?= e($assume) ?>" data-full="<?= e($limits) ?>"><?= e($assume !== '' ? $assume : $limits) ?></p><?php endif; ?>
    <?php $breakPlain = \StemLab\Catalog::breakPlain((string) $lab['id']); ?>
    <?php if ($breakPlain !== ''): ?><p class="hint" id="model-break" data-plain="<?= e($breakPlain) ?>"><?= e($breakPlain) ?></p><?php endif; ?>
    <p class="bench-mark is-wait" id="bench-mark">The check starts with the first reading.</p>
    <div class="class-bar" id="class-bar" hidden>
        <p id="class-task"></p>
        <p class="outbox-state" id="outbox-state" hidden>Saved locally — syncing when online.</p>
        <button class="btn btn-primary btn-small" type="button" id="hand-in" disabled data-i18n="handIn">Hand in</button>
    </div>
    <div class="field" id="field">
        <div class="wonder-bar">
            <p class="wonder-kicker" data-i18n="fieldNotes">Field notes</p>
            <span class="wonder-actions">
                <button class="btn btn-ghost btn-small" type="button" id="pin-result" data-i18n="pin">Pin</button>
                <button class="btn btn-ghost btn-small" type="button" id="download-report" data-i18n="report">Report</button>
            </span>
        </div>
        <div id="idea-box" hidden>
            <p class="hint" id="idea-prompt"></p>
            <div class="btn-row" id="idea-options"></div>
        </div>
        <label for="predict" data-i18n="predictLabel">Predict before you run</label>
        <input id="predict" type="number" step="any" inputmode="decimal">
        <div class="btn-row">
            <button class="btn btn-primary btn-small" type="button" id="seal-prediction" data-i18n="seal">Seal prediction</button>
        </div>
        <p class="hint" id="predict-hint"></p>
        <p class="field-score" id="predict-score">Seal a prediction to open the mark.</p>
        <p class="field-score" id="diagnosis"></p>
        <p class="field-pin" id="pin-readout">Nothing pinned yet. Finish a run, then pin it to measure the next one against it.</p>
        <p class="field-sense" id="sensitivity"></p>
        <div class="ledger" id="ledger">
            <p class="wonder-kicker">Notebook</p>
            <p class="ledger-verdict" id="ledger-verdict">The independent check appears with the first reading.</p>
            <p class="ledger-detail" id="ledger-detail"></p>
            <p class="ledger-assume" id="ledger-assume"></p>
        </div>
        <ol class="missions" id="missions"></ol>
    </div>
    <div class="trials">
        <div class="wonder-bar">
            <p class="wonder-kicker" data-i18n="trials">Trials</p>
            <button class="btn btn-ghost btn-small" type="button" id="copy-trials" data-i18n="copyTrials">Copy trials</button>
        </div>
        <ol class="trial-log" id="trial-log"></ol>
    </div>
</section>
<div class="pause-screen" id="pause-screen" hidden role="status" aria-live="assertive">
    <p>Paused by the instructor.</p>
</div>
