<?php declare(strict_types=1); ?>
<div class="home-stage">
    <canvas id="sky" class="sky" aria-hidden="true"></canvas>
    <div class="home-aurora" aria-hidden="true"></div>
    <section class="hero-center">
        <p class="eyebrow" data-i18n="heroEyebrow">Twelve weeks, five open laboratories</p>
        <h1><span data-i18n="heroTitle">The experiment</span><br><em data-i18n="heroEm">answers back.</em></h1>
        <p class="lede" data-i18n="heroLede">Change one thing and the model answers. In the course, the measured figures stay closed until you seal a prediction.</p>
        <p class="sky-live" id="sky-caption" aria-hidden="true"><span class="sky-dot"></span><span>A shell under gravity</span></p>
        <div class="btn-row">
            <a class="btn btn-primary" href="/simulations/projectile.php" data-i18n="startMotion">Start with motion</a>
            <?php if ($user): ?>
                <a class="btn btn-ghost" href="/dashboard.php" data-i18n="openBench">Open your bench</a>
            <?php else: ?>
                <a class="btn btn-ghost" href="/register.php" data-i18n="createFree">Create a free account</a>
            <?php endif; ?>
        </div>
    </section>

    <section class="launcher" aria-label="Find a laboratory">
        <div class="launcher-bar">
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.25"></circle><path d="M12.5 12.5 17 17"></path></svg>
            <label class="sr-only" for="lab-filter" data-i18n="findLab">Find a laboratory</label>
            <input id="lab-filter" type="search" placeholder="Find a laboratory" data-i18n="findLab" autocomplete="off" enterkeyhint="search">
            <kbd aria-hidden="true">/</kbd>
        </div>
        <ul class="launcher-list">
            <?php foreach ($labs as $index => $item): ?>
                <li>
                    <a href="<?= e($item['href']) ?>" data-index="<?= e((string) ($index + 1)) ?>" data-hay="<?= e(strtolower($item['title'] . ' ' . $item['subject'] . ' ' . $item['topic'] . ' ' . $item['summary'])) ?>">
                        <span class="lab-mark lab-mark-<?= e($item['badge']) ?>" aria-hidden="true"></span>
                        <span class="launcher-copy">
                            <strong><?= e($item['title']) ?></strong>
                            <span><?= e($item['subject']) ?> · <?= e($item['topic']) ?></span>
                        </span>
                        <kbd><?= e((string) ($index + 1)) ?></kbd>
                    </a>
                </li>
            <?php endforeach; ?>
        </ul>
        <p id="lab-empty" class="empty launcher-empty" hidden data-i18n="labEmpty">No laboratory matches that.</p>
    </section>
</div>

<section class="fan" aria-label="Preview of each laboratory">
    <?php
    $scenes = [
        'projectile' => '<svg viewBox="0 0 160 120" aria-hidden="true"><path d="M18 96h124"></path><path class="arc" pathLength="1" d="M28 96c22-58 58-78 104-78"></path><circle class="shell" r="4"></circle></svg>',
        'orbital' => '<svg viewBox="0 0 160 120" aria-hidden="true"><circle cx="80" cy="60" r="7"></circle><ellipse cx="80" cy="60" rx="46" ry="18"></ellipse><ellipse cx="80" cy="60" rx="28" ry="46"></ellipse><g class="orbit-spin"><circle cx="124" cy="60" r="3.5"></circle></g></svg>',
        'gas' => '<svg viewBox="0 0 160 120" aria-hidden="true"><rect class="chamber" x="28" y="18" width="104" height="84" rx="8"></rect><circle class="mote" cx="58" cy="46" r="3"></circle><circle class="mote mote-2" cx="92" cy="40" r="3"></circle><circle class="mote mote-3" cx="74" cy="68" r="3"></circle><circle class="mote mote-4" cx="108" cy="72" r="3"></circle><circle class="mote mote-5" cx="48" cy="82" r="3"></circle></svg>',
        'sort' => '<svg viewBox="0 0 160 120" aria-hidden="true"><rect class="bar b1" x="28" y="62" width="14" height="36"></rect><rect class="bar b2" x="50" y="40" width="14" height="58"></rect><rect class="bar b3" x="72" y="74" width="14" height="24"></rect><rect class="bar b4" x="94" y="28" width="14" height="70"></rect><rect class="bar b5" x="116" y="52" width="14" height="46"></rect></svg>',
        'search' => '<svg viewBox="0 0 160 120" aria-hidden="true"><rect class="bar" x="24" y="70" width="12" height="28"></rect><rect class="bar" x="42" y="58" width="12" height="40"></rect><rect class="bar" x="60" y="46" width="12" height="52"></rect><rect class="bar hit" x="78" y="34" width="12" height="64"></rect><rect class="bar" x="96" y="40" width="12" height="58"></rect><rect class="bar" x="114" y="28" width="12" height="70"></rect></svg>',
    ];
    foreach ($labs as $index => $item):
    ?>
        <a class="lesson tilt-<?= e((string) $index) ?>" href="<?= e($item['href']) ?>">
            <span class="lesson-art"><?= $scenes[$item['id']] ?? '' ?></span>
            <span class="lesson-copy">
                <span class="lesson-kicker"><?= e($item['subject']) ?></span>
                <strong><?= e($item['title']) ?></strong>
            </span>
        </a>
    <?php endforeach; ?>
</section>

<section class="proof" aria-label="What the bench includes">
    <div><strong>12</strong><span data-i18n="proofWeeks">Course weeks, each with a band</span></div>
    <div><strong>60</strong><span data-i18n="proofFrames">Frames a second on the canvas</span></div>
    <div><strong>1</strong><span data-i18n="proofBench">Bench for presets and run history</span></div>
    <div><strong>0</strong><span data-i18n="proofAccount">Account required to try a lab</span></div>
</section>

<section class="instrument" aria-labelledby="who-title">
    <div class="instrument-copy">
        <h2 id="who-title">Who the bench is for</h2>
        <p>A class where the number has to be written down before the bench shows it. Moving a slider until the figure looks right never asks whether the model was understood.</p>
    </div>
    <div class="instrument-grid">
        <article>
            <h3>The student</h3>
            <p>Seals a prediction, runs the bench, and hands that sealed number to the class. A number typed after the mark does not replace the seal.</p>
        </article>
        <article>
            <h3>The teacher</h3>
            <p>Posts the twelve weeks, reads best and latest, asks for a revision, and exports the marks. The mark uses the sealed prediction.</p>
        </article>
        <article>
            <h3>The guest</h3>
            <p>Runs any bench with no account. Presets, run history, and class marks stay closed until someone signs in.</p>
        </article>
    </div>
</section>

<section class="spectacle" aria-labelledby="course-title">
    <div class="instrument-copy">
        <h2 id="course-title" data-i18n="courseTitle">The mechanics course</h2>
        <p data-i18n="courseIntro">Twelve weeks on the six mechanics benches. Each week names a band the opening controls miss. The measured digits stay on the bench until a prediction is sealed.</p>
    </div>
    <ol class="course-list">
        <?php foreach ($syllabus as $week): ?>
            <li>
                <a href="<?= e((string) $week['href']) ?>">
                    <span><strong>Week <?= e((string) $week['week']) ?> · <?= e((string) $week['title']) ?></strong><span lang="en"><?= e((string) $week['summary']) ?> Band: <?= e(\StemLab\Catalog::bandPhrase($week)) ?>.</span></span>
                    <span class="course-week" data-i18n="courseOpen">Open</span>
                </a>
            </li>
        <?php endforeach; ?>
    </ol>
</section>

<section class="spectacle" aria-labelledby="spectacle-title">
    <div class="instrument-copy">
        <h2 id="spectacle-title" data-i18n="spectacleTitle">Start with a spectacle</h2>
        <p data-i18n="spectacleLede">No account, and no formulas, required. Each one opens a laboratory and plays a single moment. The precise numbers stay beside the picture.</p>
    </div>
    <div class="spectacle-grid">
        <a class="spectacle-card" href="/simulations/projectile.php?demo=1">
            <span class="lesson-kicker" data-i18n="specMotionK">Motion</span>
            <strong data-i18n="specMotionT">One throw, two worlds</strong>
            <span data-i18n="specMotionD">Earth, then the same throw on the Moon</span>
        </a>
        <a class="spectacle-card" href="/simulations/orbital.php?demo=1">
            <span class="lesson-kicker" data-i18n="specOrbitK">Orbits</span>
            <strong data-i18n="specOrbitT">Five worlds</strong>
            <span data-i18n="specOrbitD">Each one misses the star on purpose</span>
        </a>
        <a class="spectacle-card" href="/simulations/gas.php?demo=1">
            <span class="lesson-kicker" data-i18n="specGasK">Gas</span>
            <strong data-i18n="specGasT">Cold, then hot</strong>
            <span data-i18n="specGasD">The same particles, suddenly faster</span>
        </a>
        <a class="spectacle-card" href="/simulations/sort.php?demo=1">
            <span class="lesson-kicker" data-i18n="specSortK">Sort</span>
            <strong data-i18n="specSortT">Order appears</strong>
            <span data-i18n="specSortD">Bars walk into place, the way a contact list does</span>
        </a>
        <a class="spectacle-card" href="/simulations/search.php?demo=1">
            <span class="lesson-kicker" data-i18n="specSearchK">Search</span>
            <strong data-i18n="specSearchT">Half the row, gone</strong>
            <span data-i18n="specSearchD">Find one value without reading every cell</span>
        </a>
    </div>
</section>

<section class="seen" aria-labelledby="seen-title">
    <div class="instrument-copy">
        <h2 id="seen-title" data-i18n="seenTitle">What this device has noticed</h2>
        <p data-i18n="seenLede">Kept in this browser only. A Show me is enough to leave a mark.</p>
    </div>
    <ul class="seen-log" id="seen-log">
        <li class="empty">Nothing yet. Open any laboratory and press Show me.</li>
    </ul>
</section>

<section class="seen" aria-labelledby="mission-title">
    <div class="instrument-copy">
        <h2 id="mission-title" data-i18n="missionTitle">Missions this browser has finished</h2>
        <p id="mission-count">Each laboratory holds three. They stay on this device until you clear its storage.</p>
    </div>
</section>

<section class="instrument">
    <div class="instrument-copy">
        <h2 data-i18n="benchTitle">A bench, not a slideshow.</h2>
        <p data-i18n="benchLede">Each laboratory is a model you can disturb. The readout beside it is the same quantity the picture is drawing, so the picture and the number cannot drift apart.</p>
    </div>
    <div class="instrument-grid">
        <article>
            <h3 data-i18n="changeTitle">Change one variable</h3>
            <p data-i18n="changeBody">Angle, star mass, temperature, or the algorithm. Everything else on the bench stays still so you can see what that one change did.</p>
        </article>
        <article>
            <h3 data-i18n="watchTitle">Watch the model</h3>
            <p data-i18n="watchBody">A parabola, an orbit, a chamber of particles, or a row of bars. Color means a specific action: comparing, swapping, eliminating, or found.</p>
        </article>
        <article>
            <h3 data-i18n="keepTitle">Keep the setup</h3>
            <p data-i18n="keepBody">Sign in when you want the sliders back tomorrow. Guests can run every laboratory without an account.</p>
        </article>
    </div>
</section>
