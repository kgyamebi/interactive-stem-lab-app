<?php declare(strict_types=1); ?>
<header class="page-head">
    <p class="eyebrow" data-i18n="coursePageEyebrow">Mechanics</p>
    <h1 data-i18n="coursePageTitle">One course, twelve weeks</h1>
    <p class="lede" data-i18n="coursePageLede">Two passes over the same six benches. Each week has a band the opening controls miss. The measured digits stay closed until the prediction is sealed.</p>
</header>
<ol class="course-list">
    <?php foreach ($syllabus as $week): ?>
        <li>
            <a href="<?= e((string) $week['href']) ?>">
                <span><strong>Week <?= e((string) $week['week']) ?> · <?= e((string) $week['title']) ?></strong><span lang="en"><?= e(\StemLab\Catalog::weekPublic($week)) ?></span><span class="case-line" lang="en"><?= e(\StemLab\Catalog::caseFor((int) $week['week'])['line']) ?></span></span>
                <span class="course-week" data-i18n="courseOpen">Open</span>
            </a>
        </li>
    <?php endforeach; ?>
</ol>
