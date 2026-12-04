<?php declare(strict_types=1); ?>
<header class="page-head">
    <p class="eyebrow"><?= $schoolwide ? 'School' : 'Your classes' ?></p>
    <h1>Department</h1>
    <p class="lede"><?= $schoolwide ? 'Every class on this bench, with membership and hand-ins.' : 'Classes you teach or have joined.' ?></p>
    <p><a class="text-link" href="/class.php">Back to class</a></p>
</header>
<?php if ($classes === []): ?>
    <p class="empty">No classes yet.</p>
<?php else: ?>
    <div class="table-wrap">
        <table>
            <thead>
                <tr><th>Class</th><th>Teacher</th><th>Students</th><th>Hand-ins</th><th>Inside the band</th><th>Code</th></tr>
            </thead>
            <tbody>
            <?php foreach ($classes as $class): ?>
                <tr>
                    <td><?= e((string) $class['name']) ?></td>
                    <td><?= e((string) $class['owner_name']) ?></td>
                    <td><?= e((string) $class['members']) ?></td>
                    <td><?= e((string) $class['submissions']) ?></td>
                    <td><?= e((string) $class['in_band']) ?></td>
                    <td>
                        <?php if ($class['join_code'] !== null): ?>
                            <a href="<?= e((string) $class['room']) ?>"><?= e((string) $class['join_code']) ?></a>
                        <?php else: ?>
                            <a href="<?= e((string) $class['room']) ?>">Board</a>
                        <?php endif; ?>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
<?php endif; ?>
