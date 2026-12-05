<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Auth;
use StemLab\Catalog;
use StemLab\Csrf;
use StemLab\Rbac;
use StemLab\Repositories\ClassRepository;
use StemLab\View;

if (!Auth::check()) {
    redirect('/login.php?next=' . rawurlencode('/class.php'));
}

$uid = (int) Auth::id();
$canMark = Rbac::allows(Auth::role(), 'class.manage');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    Csrf::requireValid();
    $action = (string) ($_POST['action'] ?? '');
    if (in_array($action, ['create', 'assign', 'pause', 'anonymize', 'revision', 'import', 'course'], true) && !$canMark) {
        flash('Opening and marking a class is a teacher action.', 'error');
        redirect('/class.php');
    }
    if ($action === 'create') {
        $class = ClassRepository::create($uid, (string) ($_POST['name'] ?? ''));
        flash($class === null ? 'Use a class name between 2 and 80 characters.' : 'Class open. Share the code ' . (string) $class['join_code'] . '.', $class === null ? 'error' : 'ok');
    } elseif ($action === 'join') {
        $status = ClassRepository::join($uid, (string) ($_POST['code'] ?? ''));
        $message = match ($status) {
            'joined' => 'You joined the class.',
            'already' => 'You are already in that class.',
            'own' => 'You teach that class.',
            default => 'That class code was not found.',
        };
        flash($message, $status === 'missing' ? 'error' : 'ok');
    } elseif ($action === 'assign') {
        $classId = (int) ($_POST['class_id'] ?? 0);
        $min = band_value($_POST['target_min'] ?? null);
        $max = band_value($_POST['target_max'] ?? null);
        if ($min === false || $max === false) {
            flash('The target band needs ordinary numbers.', 'error');
        } else {
            $attempts = (int) ($_POST['max_attempts'] ?? 0);
            if (!in_array($attempts, [0, 1, 3], true)) {
                $attempts = 0;
            }
            $status = ClassRepository::addAssignment(
                $uid,
                $classId,
                (string) ($_POST['lab_id'] ?? ''),
                (string) ($_POST['title'] ?? ''),
                (string) ($_POST['brief'] ?? ''),
                $min,
                $max,
                (string) ($_POST['door'] ?? 'course'),
                $attempts,
                (string) ($_POST['scoring'] ?? 'latest')
            );
            flash(match ($status) {
                'ok' => 'Assignment posted.',
                'invalid' => 'Give the job a short title, and keep the lower target at or below the upper one.',
                default => 'That class is not open to this account.',
            }, $status === 'ok' ? 'ok' : 'error');
        }
    } elseif ($action === 'pause' || $action === 'anonymize') {
        $status = ClassRepository::setFlag($uid, (int) ($_POST['class_id'] ?? 0), $action === 'pause' ? 'paused' : 'anonymize', (string) ($_POST['on'] ?? '') === '1');
        flash($status === 'ok' ? ($action === 'pause' ? 'The pause switch is updated.' : 'The name switch is updated.') : 'That class is not open to this account.', $status === 'ok' ? 'ok' : 'error');
    } elseif ($action === 'revision') {
        $status = ClassRepository::grantRevision($uid, (int) ($_POST['class_id'] ?? 0), (int) ($_POST['student_id'] ?? 0), (int) ($_POST['assignment_id'] ?? 0));
        flash($status === 'ok' ? 'One more attempt is open for that student.' : 'That hand-in was not found.', $status === 'ok' ? 'ok' : 'error');
    } elseif ($action === 'course') {
        $result = ClassRepository::postCourse($uid, (int) ($_POST['class_id'] ?? 0));
        if ($result === 'forbidden') {
            flash('That class is not open to this account.', 'error');
        } elseif (is_array($result) && (int) $result['posted'] === 0) {
            flash('Those twelve weeks are already posted.', 'ok');
        } elseif (is_array($result)) {
            flash('Posted ' . (int) $result['posted'] . ' weeks. Each band is one the opening controls miss.', 'ok');
        } else {
            flash('The twelve weeks could not be posted.', 'error');
        }
    } elseif ($action === 'import') {
        $classId = (int) ($_POST['class_id'] ?? 0);
        $file = $_FILES['roster'] ?? null;
        $tmp = is_array($file) ? (string) ($file['tmp_name'] ?? '') : '';
        $size = is_array($file) ? (int) ($file['size'] ?? 0) : 0;
        $error = is_array($file) ? (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE) : UPLOAD_ERR_NO_FILE;
        if ($error !== UPLOAD_ERR_OK || !is_uploaded_file($tmp) || $size < 1 || $size > 100000) {
            flash('Choose a CSV under 100 KB.', 'error');
        } else {
            $text = file_get_contents($tmp);
            $result = is_string($text) ? ClassRepository::importRoster($uid, $classId, $text) : null;
            if ($result === null) {
                flash('That class is not open to this account.', 'error');
            } elseif ($result['joined'] === 0 && $result['skipped'] === 0 && $result['missing'] === 0) {
                flash('No email addresses were found in that file.', 'error');
            } else {
                $note = 'Joined ' . $result['joined'] . '. ' . $result['missing'] . ' emails have no account on this bench. ' . $result['skipped'] . ' were already in.';
                if ($result['limited']) {
                    $note .= ' Only the first 200 rows were read.';
                }
                flash($note, 'ok');
            }
        }
    }
    redirect('/class.php');
}

$download = (string) ($_GET['download'] ?? '');
if ($download !== '' && !$canMark) {
    flash('The marking record belongs to the teacher.', 'error');
    redirect('/class.php');
}
if ($download !== '') {
    $classId = (int) ($_GET['class'] ?? 0);
    $body = match ($download) {
        'marks' => ClassRepository::marksCsv($uid, $classId),
        'roster' => ClassRepository::rosterCsv($uid, $classId),
        'classroom' => ClassRepository::classroomCsv($uid, $classId),
        default => null,
    };
    if ($body === null) {
        flash('That download is not available.', 'error');
        redirect('/class.php');
    }
    $name = 'stem-lab-class-' . $classId . '-' . $download . '.csv';
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $name . '"');
    header('Cache-Control: no-store');
    echo $body;
    exit;
}

$stations = [];
$projectile = Catalog::get('projectile');
if ($projectile !== null) {
    $stations[] = $projectile;
}
foreach (Catalog::course() as $station) {
    $stations[] = $station;
}
foreach (Catalog::all() as $station) {
    if ($station['id'] === 'projectile') {
        continue;
    }
    $stations[] = $station;
}

$owned = [];
foreach (ClassRepository::owned($uid) as $class) {
    $classId = (int) $class['id'];
    $class['assignments'] = ClassRepository::assignments($classId);
    $class['submissions'] = ClassRepository::submissions($classId);
    $class['member_count'] = ClassRepository::memberCount($classId);
    $class['events'] = ClassRepository::events($uid, $classId);
    $owned[] = $class;
}

View::render('class', [
    'bodyClass' => 'class-page',
    'title' => 'Class',
    'description' => 'Open a class, post a job, and collect one notebook from each student.',
    'robots' => 'noindex, nofollow',
    'owned' => $owned,
    'canMark' => $canMark,
    'joined' => ClassRepository::joined($uid),
    'stations' => $stations,
    'scripts' => ['class.js'],
]);

/**
 * @return float|null|false
 */
function band_value(mixed $raw): float|null|false
{
    if (!is_string($raw) || trim($raw) === '') {
        return null;
    }
    if (!is_numeric($raw)) {
        return false;
    }
    $number = (float) $raw;
    if (!is_finite($number) || abs($number) > 10000000) {
        return false;
    }
    return $number;
}
