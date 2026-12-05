<?php
declare(strict_types=1);
$format = static function (mixed $value): string {
    if ($value === null || $value === '') {
        return '—';
    }
    return number_format((float) $value, 6, '.', '');
};
?>
<header class="page-head">
    <p class="eyebrow">Class</p>
    <h1>One job, one table</h1>
    <p class="lede">Share a join code, post the result you want, and download every hand-in. Formula labs are marked again on the server.</p>
    <p><a class="text-link" href="/department.php">Department view</a></p>
</header>
<div class="split">
    <?php if (!empty($canMark)): ?>
    <form class="panel" method="post" action="/class.php">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="create">
        <h2>Open a class</h2>
        <label for="class-name">Name</label>
        <input id="class-name" name="name" type="text" maxlength="80" required placeholder="Period 2">
        <div class="btn-row">
            <button class="btn btn-primary" type="submit">Create class</button>
        </div>
    </form>
    <?php endif; ?>
    <form class="panel" method="post" action="/class.php">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="join">
        <h2>Join with a code</h2>
        <label for="join-code">Code</label>
        <input id="join-code" name="code" type="text" maxlength="6" minlength="6" required placeholder="AB23CD" autocapitalize="characters">
        <div class="btn-row">
            <button class="btn btn-ghost" type="submit">Join</button>
        </div>
    </form>
</div>
<?php if ($owned === [] && $joined === []): ?>
    <p class="empty"><?= !empty($canMark) ? 'No class yet. Create one, then give the six-letter code to the room.' : 'No class yet. Join with the six-letter code from your teacher.' ?></p>
<?php endif; ?>
<?php foreach ($owned as $class): ?>
    <section class="panel class-block" aria-labelledby="class-<?= e((string) $class['id']) ?>">
        <h2 id="class-<?= e((string) $class['id']) ?>"><?= e((string) $class['name']) ?></h2>
        <p class="lede">Join code <span class="mono"><?= e((string) $class['join_code']) ?></span> · <?= e((string) $class['member_count']) ?> students · <a href="/room.php?code=<?= e((string) $class['join_code']) ?>">Open the board</a></p>
        <div class="btn-row">
            <button class="btn btn-ghost btn-small" type="button" data-copy="<?= e((string) $class['join_code']) ?>">Copy code</button>
        </div>
        <form method="post" action="/class.php">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="pause">
            <input type="hidden" name="class_id" value="<?= e((string) $class['id']) ?>">
            <input type="hidden" name="on" value="<?= (int) ($class['paused'] ?? 0) === 1 ? '0' : '1' ?>">
            <button class="btn btn-ghost btn-small" type="submit"><?= (int) ($class['paused'] ?? 0) === 1 ? 'Resume the class' : 'Pause the class' ?></button>
        </form>
        <form method="post" action="/class.php">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="anonymize">
            <input type="hidden" name="class_id" value="<?= e((string) $class['id']) ?>">
            <input type="hidden" name="on" value="<?= (int) ($class['anonymize'] ?? 0) === 1 ? '0' : '1' ?>">
            <button class="btn btn-ghost btn-small" type="submit"><?= (int) ($class['anonymize'] ?? 0) === 1 ? 'Show names on the board' : 'Anonymize the board' ?></button>
        </form>
        <p class="hint">
            <a href="/class.php?download=marks&amp;class=<?= e((string) $class['id']) ?>">Download marks</a>
            · <a href="/class.php?download=roster&amp;class=<?= e((string) $class['id']) ?>">Download roster</a>
            · <a href="/class.php?download=classroom&amp;class=<?= e((string) $class['id']) ?>">Classroom email file</a>
        </p>
        <?php $record = is_array($class['events'] ?? null) ? $class['events'] : ['counts' => [], 'rows' => []]; ?>
        <h3 class="marking-record">Marking record</h3>
        <p class="hint">This is the record of seals, ideas, hand-ins, and refusals. A matching idea scores the question that was asked. It shows a change in thinking only when the same student has a first sitting and a later one.</p>
        <?php
        $laterSittings = 0;
        foreach ($record['rows'] as $event) {
            if ((string) ($event['kind'] ?? '') === 'idea' && str_contains((string) ($event['note'] ?? ''), 'Later idea')) {
                $laterSittings++;
            }
        }
        ?>
        <dl class="readouts">
            <div><dt>Seals</dt><dd><?= e((string) ($record['counts']['seal'] ?? 0)) ?></dd></div>
            <div><dt>Ideas</dt><dd><?= e((string) ($record['counts']['idea'] ?? 0)) ?></dd></div>
            <div><dt>Hand-ins</dt><dd><?= e((string) ($record['counts']['handin'] ?? 0)) ?></dd></div>
            <div><dt>Refused</dt><dd><?= e((string) (($record['counts']['tamper'] ?? 0) + ($record['counts']['locked'] ?? 0))) ?></dd></div>
            <div><dt>Revisions</dt><dd><?= e((string) ($record['counts']['revision'] ?? 0)) ?></dd></div>
            <div><dt>Later sittings</dt><dd><?= e((string) $laterSittings) ?></dd></div>
        </dl>
        <?php if ($laterSittings === 0): ?><p class="hint">No later sitting is in this record. A first idea is not yet a change in what anyone thought.</p><?php endif; ?>
        <?php if (($record['rows'] ?? []) === []): ?>
            <p class="empty">No marking event yet.</p>
        <?php else: ?>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>When</th><th>Who</th><th>Event</th><th>Note</th></tr></thead>
                    <tbody>
                    <?php foreach ($record['rows'] as $event): ?>
                        <tr>
                            <td><?= e((string) $event['created_at']) ?></td>
                            <td><?= e((string) $event['display_name']) ?></td>
                            <td><?= e((string) $event['kind']) ?></td>
                            <td><?= e((string) $event['note']) ?></td>
                        </tr>
                    <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
        <form class="post-course" method="post" action="/class.php">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="course">
            <input type="hidden" name="class_id" value="<?= e((string) $class['id']) ?>">
            <h3>Post the twelve-week standard</h3>
            <p class="hint">Each week gets the band from the course, three attempts, and the best residual. The opening controls miss every band. Sorting and search stay off this list.</p>
            <div class="btn-row">
                <button class="btn btn-primary btn-small" type="submit">Post the twelve weeks</button>
            </div>
        </form>
        <form method="post" action="/class.php">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="assign">
            <input type="hidden" name="class_id" value="<?= e((string) $class['id']) ?>">
            <h3>Post a job</h3>
            <p class="hint">The throw, slope, bounce, energy, spring, collision, and gas theory are marked again on the server. Orbits, sorting, and search keep the number from the student’s bench.</p>
            <label for="lab-<?= e((string) $class['id']) ?>">Laboratory</label>
            <select id="lab-<?= e((string) $class['id']) ?>" name="lab_id">
                <?php foreach ($stations as $station): ?>
                    <?php $metric = \StemLab\Repositories\ClassRepository::metric((string) $station['id']); ?>
                    <?php $unit = is_array($metric) ? (string) $metric[1] : ''; ?>
                    <option value="<?= e((string) $station['id']) ?>" data-unit="<?= e($unit) ?>"><?= e((string) $station['title']) ?><?= $unit !== '' ? ' · ' . e($unit) : '' ?></option>
                <?php endforeach; ?>
            </select>
            <p class="hint" data-unit-hint></p>
            <label for="title-<?= e((string) $class['id']) ?>">Title</label>
            <input id="title-<?= e((string) $class['id']) ?>" name="title" type="text" maxlength="80" required placeholder="Land between 100 and 110 m">
            <label for="brief-<?= e((string) $class['id']) ?>">What to do</label>
            <textarea id="brief-<?= e((string) $class['id']) ?>" name="brief" maxlength="400" rows="3" placeholder="Predict the distance, run the throw, then hand it in."></textarea>
            <div class="split">
                <div>
                    <label for="min-<?= e((string) $class['id']) ?>">Target from</label>
                    <input id="min-<?= e((string) $class['id']) ?>" name="target_min" type="number" step="any" placeholder="100">
                </div>
                <div>
                    <label for="max-<?= e((string) $class['id']) ?>">Target to</label>
                    <input id="max-<?= e((string) $class['id']) ?>" name="target_max" type="number" step="any" placeholder="110">
                </div>
            </div>
            <label for="door-<?= e((string) $class['id']) ?>">Door</label>
            <select id="door-<?= e((string) $class['id']) ?>" name="door">
                <option value="course">Course. Formula, prediction, and residual.</option>
                <option value="play">Play. One sentence, formulas hidden.</option>
            </select>
            <label for="attempts-<?= e((string) $class['id']) ?>">Attempts</label>
            <select id="attempts-<?= e((string) $class['id']) ?>" name="max_attempts">
                <option value="0">Unlimited</option>
                <option value="1">One</option>
                <option value="3">Three</option>
            </select>
            <label for="scoring-<?= e((string) $class['id']) ?>">Score</label>
            <select id="scoring-<?= e((string) $class['id']) ?>" name="scoring">
                <option value="latest">Latest attempt</option>
                <option value="best">Best, the smallest residual</option>
            </select>
            <div class="btn-row">
                <button class="btn btn-primary" type="submit">Post assignment</button>
            </div>
        </form>
        <form method="post" action="/class.php" enctype="multipart/form-data">
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="import">
            <input type="hidden" name="class_id" value="<?= e((string) $class['id']) ?>">
            <h3>Add students from a CSV</h3>
            <p class="hint">One email address per row. Only people who already have an account are added. The Classroom file is a column of those emails, for a teacher to import by hand.</p>
            <label for="roster-<?= e((string) $class['id']) ?>">Roster file</label>
            <input id="roster-<?= e((string) $class['id']) ?>" name="roster" type="file" accept=".csv,text/csv">
            <div class="btn-row">
                <button class="btn btn-ghost" type="submit">Import roster</button>
            </div>
        </form>
        <?php
        $grouped = [];
        foreach ($class['submissions'] as $submission) {
            $grouped[(int) $submission['assignment_id']][] = $submission;
        }
        ?>
        <?php if ($class['assignments'] === []): ?>
            <p class="empty">No assignment yet.</p>
        <?php endif; ?>
        <?php foreach ($class['assignments'] as $assignment): ?>
            <h3><?= e((string) $assignment['title']) ?></h3>
            <p class="hint"><?php if ((string) $assignment['href'] !== ''): ?><a href="<?= e((string) $assignment['href']) ?>"><?= e((string) $assignment['lab_title']) ?></a><?php else: ?><?= e((string) $assignment['lab_title']) ?><?php endif; ?> · <?= e((string) $assignment['door']) ?> door · <?= (int) $assignment['max_attempts'] === 0 ? 'unlimited attempts' : e((string) $assignment['max_attempts']) . ' attempt' . ((int) $assignment['max_attempts'] === 1 ? '' : 's') ?> · <?= e((string) $assignment['scoring']) ?> score<?php if ($assignment['target_min'] !== null || $assignment['target_max'] !== null): ?> · band <?= e($format($assignment['target_min'])) ?> to <?= e($format($assignment['target_max'])) ?> <?= e((string) $assignment['unit']) ?><?php endif; ?><?php if ((string) $assignment['brief'] !== ''): ?> · <?= e((string) $assignment['brief']) ?><?php endif; ?></p>
            <?php $rows = $grouped[(int) $assignment['id']] ?? []; ?>
            <?php if ($rows === []): ?>
                <p class="empty">No one has handed this in yet.</p>
            <?php else: ?>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Name</th><th>Prediction</th><th>Result</th><th>Residual</th><th>Seed</th><th>Attempts</th><th>Verdict</th><th>Replay</th></tr>
                        </thead>
                        <tbody>
                        <?php foreach ($rows as $row): ?>
                            <tr<?php if (is_array($row['path'] ?? null)): ?> class="is-replay" data-replay="<?= e((string) $row['path']['kind']) ?>" data-angle="<?= e((string) ($row['path']['angle'] ?? '')) ?>" data-velocity="<?= e((string) ($row['path']['velocity'] ?? '')) ?>" data-gravity="<?= e((string) ($row['path']['gravity'] ?? '')) ?>" data-incline="<?= e((string) ($row['path']['incline'] ?? '')) ?>" data-prediction="<?= e($row['prediction'] === null ? '' : (string) $row['prediction']) ?>" data-result="<?= e((string) $row['result_value']) ?>" data-unit="<?= e((string) $assignment['unit']) ?>" data-student="<?= e((string) $row['display_name']) ?>" data-min="<?= e($assignment['target_min'] === null ? '' : (string) $assignment['target_min']) ?>" data-max="<?= e($assignment['target_max'] === null ? '' : (string) $assignment['target_max']) ?>"<?php endif; ?>>
                                <td><?= e((string) $row['display_name']) ?></td>
                                <td><?= e($format($row['prediction'])) ?></td>
                                <td><?= e($format($row['result_value'])) ?></td>
                                <td><?= e($format($row['residual'])) ?></td>
                                <td><?= e($row['seed'] === null ? '—' : (string) $row['seed']) ?></td>
                                <td><?= e((string) ($row['attempt_count'] ?? 1)) ?><?= !empty($row['revision_open']) ? ' · revision open' : '' ?></td>
                                <?php $verdict = in_array((string) $row['verdict'], ['pass', 'watch', 'in'], true) ? (string) $row['verdict'] : 'in'; ?>
                                <td class="verdict-<?= e($verdict) ?>"><?= e($verdict) ?></td>
                                <td>
                                    <?php if (is_array($row['path'] ?? null)): ?>
                                        <button class="btn btn-ghost btn-small" type="button">Replay</button>
                                    <?php else: ?>—<?php endif; ?>
                                    <form method="post" action="/class.php">
                                        <?= csrf_field() ?>
                                        <input type="hidden" name="action" value="revision">
                                        <input type="hidden" name="class_id" value="<?= e((string) $class['id']) ?>">
                                        <input type="hidden" name="student_id" value="<?= e((string) $row['user_id']) ?>">
                                        <input type="hidden" name="assignment_id" value="<?= e((string) $row['assignment_id']) ?>">
                                        <button class="btn btn-ghost btn-small" type="submit">Request revision</button>
                                    </form>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            <?php endif; ?>
        <?php endforeach; ?>
    </section>
<?php endforeach; ?>
<?php if ($joined !== []): ?>
    <section aria-labelledby="joined-title">
        <h2 id="joined-title">Classes you joined</h2>
        <ul class="course-list">
            <?php foreach ($joined as $class): ?>
                <li>
                    <a href="/room.php?code=<?= e((string) $class['join_code']) ?>">
                        <span><strong><?= e((string) $class['name']) ?></strong><span>Taught by <?= e((string) $class['owner_name']) ?></span></span>
                        <span class="course-week">Board</span>
                    </a>
                </li>
            <?php endforeach; ?>
            </ul>
        </section>
<?php endif; ?>
<div class="replay" id="replay" hidden>
    <div class="replay-card" role="dialog" aria-modal="true" aria-labelledby="replay-title">
        <h2 id="replay-title">Replay</h2>
        <canvas id="replay-stage" width="640" height="280" aria-label="The handed-in path"></canvas>
        <p id="replay-caption" class="hint"></p>
        <button class="btn btn-ghost" type="button" id="replay-close">Close</button>
    </div>
</div>
