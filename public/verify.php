<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Catalog;
use StemLab\Simulations\Formulas;
use StemLab\Repositories\ClassRepository;
use StemLab\Validator;
use StemLab\View;

$lab = (string) ($_GET['lab'] ?? '');
$known = Catalog::get($lab);
$checked = $known === null ? ['ok' => false] : Validator::params($lab, $_GET);
$official = null;
$agrees = null;
$shown = null;
if ($checked['ok']) {
    $official = Formulas::mark($lab, $checked['params']);
    if ($official !== null && isset($_GET['shown']) && is_numeric($_GET['shown'])) {
        $shown = (float) $_GET['shown'];
        $agrees = !ClassRepository::drifted($official, $shown);
    }
}

View::render('verify', [
    'title' => 'Check a card',
    'description' => 'Recompute a shared result from the formula and the controls on the link.',
    'robots' => 'noindex, follow',
    'lab' => $known,
    'labId' => $lab,
    'checked' => $checked,
    'official' => $official,
    'shown' => $shown,
    'agrees' => $agrees,
]);
