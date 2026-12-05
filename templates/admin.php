<?php declare(strict_types=1); ?>
<header class="page-head">
    <p class="eyebrow">Administration</p>
    <h1>Lab operations</h1>
    <p class="lede">Membership, recent runs, and a sample of endpoint latency from the last day.</p>
</header>
<?php if (!empty($notice)): ?>
    <p class="flash flash-error" role="alert"><?= e($notice) ?></p>
<?php endif; ?>
<section aria-labelledby="metrics-heading">
    <h2 id="metrics-heading">Performance sample</h2>
    <dl class="readouts">
        <div><dt>Samples</dt><dd><?= e((string) $metrics['samples']) ?></dd></div>
        <div><dt>Average</dt><dd><?= e((string) $metrics['avg_ms']) ?> ms</dd></div>
        <div><dt>p95</dt><dd><?= e((string) $metrics['p95_ms']) ?> ms</dd></div>
        <div><dt>p99</dt><dd><?= e((string) $metrics['p99_ms']) ?> ms</dd></div>
    </dl>
    <p class="hint">A sample of recent page timing for this installation.</p>
    <?php if ($metrics['routes'] !== []): ?>
        <div class="table-wrap">
            <table>
                <thead><tr><th>Route</th><th>Samples</th><th>Avg ms</th><th>Max ms</th></tr></thead>
                <tbody>
                <?php foreach ($metrics['routes'] as $route): ?>
                    <tr>
                        <td><?= e((string) $route['route']) ?></td>
                        <td><?= e((string) $route['count']) ?></td>
                        <td><?= e((string) $route['avg']) ?></td>
                        <td><?= e((string) $route['max']) ?></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</section>
<section aria-labelledby="members-heading">
    <h2 id="members-heading">Members</h2>
    <div class="table-wrap">
        <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last login</th><th><span class="sr-only">Actions</span></th></tr></thead>
            <tbody>
            <?php foreach ($members as $member): ?>
                <tr>
                    <td><?= e((string) $member['display_name']) ?></td>
                    <td><?= e((string) $member['email']) ?></td>
                    <td><?= e((string) $member['role_name']) ?></td>
                    <td><?= (int) $member['is_active'] === 1 ? 'Active' : 'Inactive' ?></td>
                    <td><?php if (!empty($member['last_login_at'])): ?><time datetime="<?= e(iso_time((string) $member['last_login_at'])) ?>"><?= e(iso_time((string) $member['last_login_at'])) ?></time><?php else: ?>—<?php endif; ?></td>
                    <td>
                        <?php if ((int) $member['id'] !== (int) $user['id']): ?>
                            <form method="post" action="/admin.php">
                                <?= csrf_field() ?>
                                <input type="hidden" name="user_id" value="<?= e((string) $member['id']) ?>">
                                <label class="sr-only" for="role-<?= e((string) $member['id']) ?>">Role</label>
                                <select id="role-<?= e((string) $member['id']) ?>" name="role">
                                    <?php foreach (['student' => 'Student', 'teacher' => 'Teacher', 'admin' => 'Administrator'] as $slug => $label): ?>
                                        <option value="<?= e($slug) ?>"<?= ($member['role_slug'] ?? '') === $slug ? ' selected' : '' ?>><?= e($label) ?></option>
                                    <?php endforeach; ?>
                                </select>
                                <button class="linkish" type="submit">Set role</button>
                            </form>
                            <form method="post" action="/admin.php">
                                <?= csrf_field() ?>
                                <input type="hidden" name="user_id" value="<?= e((string) $member['id']) ?>">
                                <input type="hidden" name="active" value="<?= (int) $member['is_active'] === 1 ? '0' : '1' ?>">
                                <button class="linkish" type="submit"><?= (int) $member['is_active'] === 1 ? 'Deactivate' : 'Activate' ?></button>
                            </form>
                        <?php else: ?>
                            <span class="hint">You</span>
                        <?php endif; ?>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</section>
<section aria-labelledby="all-runs-heading">
    <h2 id="all-runs-heading">Latest runs</h2>
    <?php if ($runs === []): ?>
        <p class="empty">No runs have been logged.</p>
    <?php else: ?>
        <div class="table-wrap">
            <table>
                <thead><tr><th>When</th><th>Member</th><th>Lab</th><th>Result</th></tr></thead>
                <tbody>
                <?php foreach ($runs as $run): ?>
                    <tr>
                        <td><time datetime="<?= e(iso_time((string) $run['created_at'])) ?>"><?= e(iso_time((string) $run['created_at'])) ?></time></td>
                        <td><?= e((string) ($run['display_name'] ?? 'Unknown')) ?></td>
                        <td><?= e((string) $run['simulation']) ?></td>
                        <td class="clip"><?= e(json_encode($run['results'], JSON_UNESCAPED_SLASHES) ?: '') ?></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</section>
