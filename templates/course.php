<?php declare(strict_types=1); ?>
<header class="page-head">
    <p class="eyebrow">Mechanics</p>
    <h1>One course, twelve weeks</h1>
    <p class="lede">Two passes over the same six benches. The notebook beside each one recomputes the formula on its own and says whether the reading agrees.</p>
</header>
<ol class="course-list">
    <?php foreach ($syllabus as $week): ?>
        <li>
            <a href="<?= e((string) $week['href']) ?>">
                <span><strong>Week <?= e((string) $week['week']) ?> · <?= e((string) $week['title']) ?></strong><span><?= e((string) $week['summary']) ?> <?= e(stem_opening((string) $week['lab'])) ?></span></span>
                <span class="course-week">Open</span>
            </a>
        </li>
    <?php endforeach; ?>
</ol>
