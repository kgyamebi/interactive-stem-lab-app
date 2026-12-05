<?php

declare(strict_types=1);

$signedIn = (bool) $user;
?>
<section class="preset-box" aria-labelledby="preset-heading">
    <h2 id="preset-heading">Bench notes</h2>
    <p class="hint"><?= $signedIn ? 'Save the current controls or log what this setup produced.' : 'Sign in to store presets and run history.' ?></p>
    <label for="preset-name">Preset name</label>
    <input id="preset-name" name="preset_name" type="text" maxlength="60" placeholder="Lab bench A" <?= $signedIn ? '' : 'disabled' ?>>
    <div class="btn-row">
        <button class="btn btn-primary" type="button" id="save-preset" data-i18n="savePreset" <?= $signedIn ? '' : 'disabled' ?>>Save preset</button>
        <button class="btn btn-ghost" type="button" id="log-run" data-i18n="logRun" <?= $signedIn ? '' : 'disabled' ?>>Log run</button>
    </div>
    <ul id="preset-list" class="preset-list" aria-live="polite"></ul>
</section>
