<?php declare(strict_types=1);
$labById = [];
foreach (array_merge($labs, $course ?? []) as $item) {
    $labById[(string) $item['id']] = $item;
}
$runLabels = [
    'time' => 'Time',
    'height' => 'Height',
    'max_height' => 'Height',
    'distance' => 'Distance',
    'planetCount' => 'Planets',
    'planet_count' => 'Planets',
    'comparisons' => 'Comparisons',
    'swaps' => 'Swaps',
    'status' => 'Status',
    'temperature' => 'Temperature',
    'meanSpeed' => 'Mean speed',
    'mean_speed' => 'Mean speed',
    'meanSem' => 'Std. error',
    'mean_sem' => 'Std. error',
    'seed' => 'Seed',
    'pressureIndex' => 'Wall impulse',
    'pressure_index' => 'Wall impulse',
    'steps' => 'Checks',
    'found' => 'Found',
    'range' => 'Range',
    'horizontal' => 'Along the ground',
    'flat' => 'Same throw, flat',
    'gap' => 'Slope minus flat',
    'next_height' => 'Next height',
    'second_height' => 'Second apex',
    'third_height' => 'Third apex',
    'fall_time' => 'Fall time',
    'kinetic' => 'Kinetic',
    'potential' => 'Potential',
    'total' => 'Total',
    'apex' => 'Apex',
    'period' => 'Period',
    'energy' => 'Energy',
    'v1' => 'First speed',
    'v2' => 'Second speed',
    'momentum' => 'Momentum',
    'momentum_after' => 'Momentum after',
];
?>
<header class="page-head">
    <p class="eyebrow"><?= e((string) $user['role_name']) ?></p>
    <h1>Hello, <?= e((string) $user['display_name']) ?></h1>
    <p class="lede">Pick up a laboratory, reopen a preset, or review the runs you logged.</p>
</header>
<div class="card-grid card-grid-compact">
    <?php foreach ($labs as $item): ?>
        <article class="card">
            <p class="badges"><span class="badge badge-<?= e($item['badge']) ?>"><?= e($item['subject']) ?></span></p>
            <h2><a href="<?= e($item['href']) ?>"><?= e($item['title']) ?></a></h2>
            <a class="text-link" href="<?= e($item['href']) ?>">Open lab</a>
        </article>
    <?php endforeach; ?>
    <?php foreach ($course ?? [] as $item): ?>
        <article class="card">
            <p class="badges"><span class="badge badge-<?= e($item['badge']) ?>"><?= e($item['subject']) ?> · Week <?= e((string) $item['week']) ?></span></p>
            <h2><a href="<?= e($item['href']) ?>"><?= e($item['title']) ?></a></h2>
            <a class="text-link" href="<?= e($item['href']) ?>">Open lab</a>
        </article>
    <?php endforeach; ?>
</div>
<section class="split" aria-labelledby="preset-history">
    <div>
        <h2 id="preset-history">Saved presets</h2>
        <?php if ($presets === []): ?>
            <p class="empty">No presets yet. Open a lab and save the controls you want to reuse.</p>
        <?php else: ?>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Name</th><th>Lab</th><th>Updated</th><th><span class="sr-only">Actions</span></th></tr></thead>
                    <tbody>
                    <?php foreach ($presets as $preset): ?>
                        <?php
                        $sim = (string) $preset['simulation'];
                        $labItem = $labById[$sim] ?? null;
                        $openPayload = json_encode(
                            ['simulation' => $sim, 'params' => $preset['params']],
                            JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
                        ) ?: '';
                        ?>
                        <tr>
                            <td><?= e((string) $preset['name']) ?></td>
                            <td><?= e((string) ($labItem['title'] ?? $sim)) ?></td>
                            <td><time datetime="<?= e(iso_time((string) $preset['updated_at'])) ?>"><?= e(iso_time((string) $preset['updated_at'])) ?></time></td>
                            <td>
                                <div class="row-actions">
                                    <?php if ($labItem !== null): ?>
                                        <a class="text-link" href="<?= e((string) $labItem['href']) ?>" data-open-preset="<?= e($openPayload) ?>">Open</a>
                                    <?php endif; ?>
                                    <form method="post" action="/api/presets.php">
                                        <?= csrf_field() ?>
                                        <input type="hidden" name="action" value="delete">
                                        <input type="hidden" name="id" value="<?= e((string) $preset['id']) ?>">
                                        <button class="linkish" type="submit">Delete</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </div>
    <div>
        <h2>Recent runs</h2>
        <?php if ($runs === []): ?>
            <p class="empty">No runs logged yet. Use Log run inside a laboratory.</p>
        <?php else: ?>
            <ul class="run-list">
                <?php foreach ($runs as $run): ?>
                    <?php
                    $sim = (string) $run['simulation'];
                    $bits = [];
                    foreach ((array) $run['results'] as $key => $value) {
                        $label = $runLabels[(string) $key] ?? null;
                        if ($label === null || !is_scalar($value)) {
                            continue;
                        }
                        if (is_bool($value)) {
                            $shown = $value ? 'yes' : 'no';
                        } elseif (is_float($value)) {
                            $shown = rtrim(rtrim(number_format($value, 2, '.', ''), '0'), '.');
                        } else {
                            $shown = (string) $value;
                        }
                        $bits[] = $label . ' ' . $shown;
                    }
                    ?>
                    <li>
                        <strong><?= e((string) ($labById[$sim]['title'] ?? $sim)) ?></strong>
                        <time datetime="<?= e(iso_time((string) $run['created_at'])) ?>"><?= e(iso_time((string) $run['created_at'])) ?></time>
                        <span class="hint"><?= e(implode(' · ', $bits)) ?></span>
                    </li>
                <?php endforeach; ?>
            </ul>
        <?php endif; ?>
    </div>
</section>
