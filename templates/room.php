<?php declare(strict_types=1);
$format = static function (mixed $value): string {
    if ($value === null || $value === '') {
        return '—';
    }
    return number_format((float) $value, 6, '.', '');
};
?>
<header class="page-head">
    <p class="eyebrow">The room</p>
    <h1><?= $board === null ? 'Class board' : e((string) $board['name']) ?></h1>
    <?php if ($board === null): ?>
        <p class="lede">Enter the six-letter code to project this class.</p>
    <?php elseif (is_array($board['assignment'])): ?>
        <p class="lede" id="room-task"><?= e((string) $board['assignment']['title']) ?><?= (string) $board['assignment']['brief'] !== '' ? ' · ' . e((string) $board['assignment']['brief']) : '' ?></p>
    <?php else: ?>
        <p class="lede" id="room-task">No assignment posted yet.</p>
    <?php endif; ?>
</header>
<?php if ($board === null): ?>
    <?php if (!empty($unavailable)): ?>
        <p class="flash flash-error" role="status">The class board is not reachable right now.</p>
    <?php elseif ($code !== ''): ?>
        <p class="flash flash-error" role="status">That class code was not found.</p>
    <?php endif; ?>
    <form class="panel" method="get" action="/room.php">
        <label for="room-code">Class code</label>
        <input id="room-code" name="code" type="text" maxlength="6" minlength="6" required autocapitalize="characters" value="<?= e($code) ?>">
        <div class="btn-row">
            <button class="btn btn-primary" type="submit">Open the board</button>
        </div>
    </form>
<?php else: ?>
    <section id="room" data-code="<?= e($code) ?>" aria-live="polite">
        <p class="room-summary" id="room-summary"><?php
            $closest = [];
            foreach ($board['rows'] as $row) {
                if (!empty($row['closest'])) {
                    $closest[] = (string) $row['name'];
                }
            }
            $unit = is_array($board['assignment'] ?? null) ? (string) ($board['assignment']['unit'] ?? '') : '';
            $band = '';
            if (is_array($board['assignment'] ?? null) && ($board['assignment']['min'] !== null || $board['assignment']['max'] !== null)) {
                $band = ' · band ' . $format($board['assignment']['min']) . ' to ' . $format($board['assignment']['max']) . ($unit !== '' ? ' ' . $unit : '');
            }
            $paused = !empty($board['paused']) ? 'Paused. ' : '';
            $aliases = !empty($board['anonymize']) ? ' Names on this board are aliases.' : '';
            echo e((int) ($board['handed'] ?? 0) === 0
                ? $paused . 'Waiting for the first hand-in.' . $aliases
                : $paused . (int) $board['handed'] . ' handed in · ' . (int) $board['in_band'] . ' inside the band' . $band . ($closest === [] ? '' : ' · closest ' . implode(', ', $closest)) . $aliases);
        ?></p>
        <canvas class="room-stage" id="room-stage" width="960" height="280" aria-label="Handed-in paths"></canvas>
        <div class="table-wrap">
            <table class="room-board">
                <thead>
                    <tr><th>Name</th><th>Prediction</th><th>Result</th><th>Residual</th><th>Verdict</th></tr>
                </thead>
                <tbody id="room-rows">
                <?php if ($board['rows'] === []): ?>
                    <tr><td colspan="5">Waiting for the first hand-in.</td></tr>
                <?php else: ?>
                    <?php foreach ($board['rows'] as $row): ?>
                        <tr class="<?= !empty($row['closest']) ? 'is-closest' : '' ?>">
                            <td class="room-name"><?= e((string) $row['name']) ?><?= !empty($row['closest']) ? ' · closest' : '' ?></td>
                            <?php
                            $unit = is_array($board['assignment'] ?? null) ? (string) ($board['assignment']['unit'] ?? '') : '';
                            $withUnit = static function (mixed $value) use ($format, $unit): string {
                                $text = $format($value);
                                return $text === '—' || $unit === '' ? $text : $text . ' ' . $unit;
                            };
                            ?>
                            <td><?= e($withUnit($row['prediction'])) ?></td>
                            <td><?= e($withUnit($row['result'])) ?></td>
                            <td><?= e($withUnit($row['residual'])) ?></td>
                            <?php $verdict = in_array((string) $row['verdict'], ['pass', 'watch', 'in'], true) ? (string) $row['verdict'] : 'in'; ?>
                            <td class="verdict-<?= e($verdict) ?>"><?= e($verdict) ?></td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
                </tbody>
            </table>
        </div>
        <p class="hint" id="room-updated">This board refreshes every few seconds.</p>
    </section>
<?php endif; ?>
