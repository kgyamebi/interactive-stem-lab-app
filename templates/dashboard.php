<?php declare(strict_types=1); ?>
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
                        <tr>
                            <td><?= e((string) $preset['name']) ?></td>
                            <td><?= e((string) $preset['simulation']) ?></td>
                            <td><time datetime="<?= e(iso_time((string) $preset['updated_at'])) ?>"><?= e(iso_time((string) $preset['updated_at'])) ?></time></td>
                            <td>
                                <form method="post" action="/api/presets.php">
                                    <?= csrf_field() ?>
                                    <input type="hidden" name="action" value="delete">
                                    <input type="hidden" name="id" value="<?= e((string) $preset['id']) ?>">
                                    <button class="linkish" type="submit">Delete</button>
                                </form>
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
                    <li>
                        <strong><?= e((string) $run['simulation']) ?></strong>
                        <time datetime="<?= e(iso_time((string) $run['created_at'])) ?>"><?= e(iso_time((string) $run['created_at'])) ?></time>
                        <span class="hint"><?= e(json_encode($run['results'], JSON_UNESCAPED_SLASHES) ?: '') ?></span>
                    </li>
                <?php endforeach; ?>
            </ul>
        <?php endif; ?>
    </div>
</section>
