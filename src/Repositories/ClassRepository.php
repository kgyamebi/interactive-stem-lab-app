<?php

declare(strict_types=1);

namespace StemLab\Repositories;

use PDOException;
use StemLab\Catalog;
use StemLab\Database;
use StemLab\Simulations\Formulas;
use StemLab\Validator;

final class ClassRepository
{
    private const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    /**
     * @return array{0: string, 1: string}|null
     */
    public static function metric(string $lab): ?array
    {
        return match ($lab) {
            'projectile' => ['distance', 'm'],
            'slope' => ['range', 'm'],
            'bounce' => ['next_height', 'm'],
            'energy' => ['total', 'J'],
            'spring' => ['period', 's'],
            'collision' => ['v2', 'm/s'],
            'gas' => ['theory', 'on this scale'],
            'orbital' => ['radius', 'units'],
            'sort' => ['comparisons', 'comparisons'],
            'search' => ['steps', 'checks'],
            default => null,
        };
    }

    public static function unitFor(string $metricKey): string
    {
        return match ($metricKey) {
            'distance', 'range', 'gap', 'flat', 'next_height', 'second_height', 'apex' => 'm',
            'total', 'stored' => 'J',
            'period' => 's',
            'v2' => 'm/s',
            'theory' => 'on this scale',
            'radius' => 'units',
            'comparisons' => 'comparisons',
            'steps' => 'checks',
            default => '',
        };
    }

    public static function ideaNote(bool $match, bool $later): string
    {
        if ($later) {
            return $match
                ? 'Later idea matched. Compare it with the first sitting.'
                : 'Later idea was the common miss. Compare it with the first sitting.';
        }
        return $match
            ? 'Idea matched. This is the first sitting.'
            : 'Idea was the common miss. This is the first sitting.';
    }

    public static function alias(int $userId): string
    {
        $names = ['Newton', 'Curie', 'Hypatia', 'Faraday', 'Noether', 'Lovelace', 'Maxwell', 'Meitner', 'Raman', 'Khayyam', 'Gauss', 'Hopper', 'Boyle', 'Mendel', 'Kepler', 'Herschel', 'Turing', 'Wu', 'Mirzakhani', 'Alhazen'];
        $name = $names[$userId % count($names)];
        $cycle = intdiv(max(0, $userId), count($names)) + 1;
        return $cycle === 1 ? $name : $name . ' ' . $cycle;
    }

    public static function attemptAllowed(int $used, int $max, bool $revision): bool
    {
        if ($max <= 0) {
            return true;
        }
        return $used < $max || $revision;
    }

    public static function keepResult(string $scoring, ?float $previousResidual, ?float $nextResidual): bool
    {
        if ($scoring !== 'best') {
            return true;
        }
        if ($nextResidual === null) {
            return $previousResidual === null;
        }
        if ($previousResidual === null) {
            return true;
        }
        return abs($nextResidual) <= abs($previousResidual);
    }

    public static function drifted(float $official, float $client): bool
    {
        return abs($official - $client) > 5e-4;
    }

    public static function gradedPrediction(?float $sealed, ?float $offered): ?float
    {
        unset($offered);
        return $sealed;
    }

    /**
     * @return array<string, float|string>|null
     */
    public static function pathFromNotebook(string $lab, ?string $json): ?array
    {
        if ($json === null || $json === '') {
            return null;
        }
        try {
            $data = json_decode($json, true, 8, JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            return null;
        }
        if (!is_array($data)) {
            return null;
        }
        $inputs = is_array($data['inputs'] ?? null) ? $data['inputs'] : [];
        if ($lab !== 'projectile' && $lab !== 'slope') {
            return ['kind' => $lab];
        }
        return [
            'kind' => $lab,
            'angle' => (float) ($inputs['angle'] ?? 0),
            'velocity' => (float) ($inputs['velocity'] ?? 0),
            'gravity' => (float) ($inputs['gravity'] ?? 9.80665),
            'incline' => (float) ($inputs['incline'] ?? 0),
        ];
    }

    public static function csvCell(string $value): string
    {
        if ($value !== '' && preg_match('/^[=+\-@\t\r]/', $value) === 1) {
            $value = "'" . $value;
        }
        return '"' . str_replace('"', '""', $value) . '"';
    }

    /**
     * @param list<string> $header
     * @param list<list<string>> $rows
     */
    public static function csv(array $header, array $rows): string
    {
        $lines = [implode(',', array_map(self::csvCell(...), $header))];
        foreach ($rows as $row) {
            $lines[] = implode(',', array_map(static fn (string $cell): string => self::csvCell($cell), $row));
        }
        return "\xEF\xBB\xBF" . implode("\r\n", $lines) . "\r\n";
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function create(int $ownerId, string $name): ?array
    {
        $name = self::label($name, 2, 80);
        if ($name === null) {
            return null;
        }
        for ($try = 0; $try < 8; $try++) {
            try {
                $id = Database::insert(
                    'INSERT INTO classes (owner_id, name, join_code) VALUES (:owner_id, :name, :join_code)',
                    [
                        'owner_id' => $ownerId,
                        'name' => $name,
                        'join_code' => self::code(),
                    ]
                );
                return self::find($id);
            } catch (PDOException $exception) {
                if ($exception->getCode() !== '23000' || $try === 7) {
                    throw $exception;
                }
            }
        }
        return null;
    }

    public static function join(int $userId, string $code): string
    {
        $class = self::findByCode($code);
        if ($class === null) {
            return 'missing';
        }
        if ((int) $class['owner_id'] === $userId) {
            return 'own';
        }
        if (self::member((int) $class['id'], $userId)) {
            return 'already';
        }
        Database::insert(
            'INSERT INTO class_members (class_id, user_id) VALUES (:class_id, :user_id)',
            ['class_id' => (int) $class['id'], 'user_id' => $userId]
        );
        return 'joined';
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function owned(int $userId): array
    {
        return Database::all(
            'SELECT id, owner_id, name, join_code, paused, anonymize, created_at FROM classes WHERE owner_id = :owner_id ORDER BY created_at DESC',
            ['owner_id' => $userId]
        );
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function joined(int $userId): array
    {
        return Database::all(
            'SELECT c.id, c.owner_id, c.name, c.join_code, c.created_at, u.display_name AS owner_name
             FROM class_members m
             JOIN classes c ON c.id = m.class_id
             JOIN users u ON u.id = c.owner_id
             WHERE m.user_id = :user_id
             ORDER BY m.joined_at DESC',
            ['user_id' => $userId]
        );
    }

    public static function memberCount(int $classId): int
    {
        $row = Database::one(
            'SELECT COUNT(*) AS members FROM class_members WHERE class_id = :class_id',
            ['class_id' => $classId]
        );
        return $row === null ? 0 : (int) $row['members'];
    }

    public static function owns(int $userId, int $classId): bool
    {
        $row = Database::one(
            'SELECT id FROM classes WHERE id = :id AND owner_id = :owner_id LIMIT 1',
            ['id' => $classId, 'owner_id' => $userId]
        );
        return $row !== null;
    }

    public static function addAssignment(int $ownerId, int $classId, string $lab, string $title, string $brief, ?float $min, ?float $max, string $door = 'course', int $maxAttempts = 0, string $scoring = 'latest', ?string $metricKey = null, ?int $weekNo = null, ?string $ideaKey = null): string
    {
        if (!self::owns($ownerId, $classId) || self::metric($lab) === null || Catalog::get($lab) === null) {
            return 'forbidden';
        }
        $title = self::label($title, 2, 80);
        $brief = self::label($brief, 0, 400);
        if ($title === null || $brief === null) {
            return 'invalid';
        }
        if ($min !== null && $max !== null && $min > $max) {
            return 'invalid';
        }
        if ($door !== 'play') {
            $door = 'course';
        }
        if (!in_array($maxAttempts, [0, 1, 3], true)) {
            $maxAttempts = 0;
        }
        if ($scoring !== 'best') {
            $scoring = 'latest';
        }
        $metric = $metricKey !== null && $metricKey !== '' ? $metricKey : (string) self::metric($lab)[0];
        if (!self::metricAllowed($lab, $metric)) {
            return 'invalid';
        }
        $idea = self::cleanIdea($ideaKey);
        $week = $weekNo !== null && $weekNo >= 1 && $weekNo <= 12 ? $weekNo : null;
        Database::insert(
            'INSERT INTO assignments (class_id, lab_id, title, brief, metric, target_min, target_max, door, max_attempts, scoring, week_no, idea_key)
             VALUES (:class_id, :lab_id, :title, :brief, :metric, :target_min, :target_max, :door, :max_attempts, :scoring, :week_no, :idea_key)',
            [
                'class_id' => $classId,
                'lab_id' => $lab,
                'title' => $title,
                'brief' => $brief,
                'metric' => $metric,
                'target_min' => $min,
                'target_max' => $max,
                'door' => $door,
                'max_attempts' => $maxAttempts,
                'scoring' => $scoring,
                'week_no' => $week,
                'idea_key' => $idea,
            ]
        );
        return 'ok';
    }

    /**
     * @return array{posted: int}|string
     */
    public static function postCourse(int $ownerId, int $classId): array|string
    {
        if (!self::owns($ownerId, $classId)) {
            return 'forbidden';
        }
        $posted = 0;
        foreach (Catalog::syllabus() as $week) {
            $title = 'Week ' . (int) $week['week'] . ' · ' . (string) $week['title'];
            $existing = Database::one(
                'SELECT id FROM assignments WHERE class_id = :class_id AND title = :title LIMIT 1',
                ['class_id' => $classId, 'title' => $title]
            );
            if ($existing !== null) {
                continue;
            }
            $status = self::addAssignment(
                $ownerId,
                $classId,
                (string) $week['lab'],
                $title,
                (string) $week['mark'],
                (float) $week['band_min'],
                (float) $week['band_max'],
                'course',
                3,
                'best',
                (string) $week['metric'],
                (int) $week['week'],
                (string) $week['idea']
            );
            if ($status !== 'ok') {
                return $status;
            }
            $posted++;
        }
        return ['posted' => $posted];
    }

    /**
     * @return array{joined: int, skipped: int, missing: int, limited: bool}|null
     */
    public static function importRoster(int $ownerId, int $classId, string $csv): ?array
    {
        if (!self::owns($ownerId, $classId)) {
            return null;
        }
        $csv = preg_replace('/^\xEF\xBB\xBF/', '', $csv) ?? $csv;
        $lines = preg_split('/\R/', $csv) ?: [];
        $joined = 0;
        $skipped = 0;
        $missing = 0;
        $seen = [];
        $count = 0;
        $limited = false;
        foreach ($lines as $index => $line) {
            if (trim($line) === '') {
                continue;
            }
            $cells = str_getcsv($line);
            $email = Validator::email((string) ($cells[0] ?? ''));
            if ($index === 0 && $email === null && preg_match('/email/i', (string) ($cells[0] ?? '')) === 1) {
                continue;
            }
            if ($email === null) {
                continue;
            }
            $count++;
            if ($count > 200) {
                $limited = true;
                break;
            }
            if (isset($seen[$email])) {
                $skipped++;
                continue;
            }
            $seen[$email] = true;
            $user = UserRepository::findByEmail($email);
            if ($user === null || (int) $user['is_active'] !== 1) {
                $missing++;
                continue;
            }
            $userId = (int) $user['id'];
            if ($userId === $ownerId || self::member($classId, $userId)) {
                $skipped++;
                continue;
            }
            Database::insert(
                'INSERT INTO class_members (class_id, user_id) VALUES (:class_id, :user_id)',
                ['class_id' => $classId, 'user_id' => $userId]
            );
            $joined++;
        }
        return ['joined' => $joined, 'skipped' => $skipped, 'missing' => $missing, 'limited' => $limited];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function assignments(int $classId): array
    {
        $rows = Database::all(
            'SELECT id, class_id, lab_id, title, brief, metric, target_min, target_max, door, max_attempts, scoring, week_no, created_at
             FROM assignments WHERE class_id = :class_id ORDER BY created_at DESC',
            ['class_id' => $classId]
        );
        foreach ($rows as &$row) {
            $row['target_min'] = self::nullableFloat($row['target_min']);
            $row['target_max'] = self::nullableFloat($row['target_max']);
            $lab = Catalog::get((string) $row['lab_id']);
            $row['lab_title'] = $lab['title'] ?? (string) $row['lab_id'];
            $href = (string) ($lab['href'] ?? '');
            if ($href !== '' && (int) ($row['week_no'] ?? 0) > 0) {
                $href .= (str_contains($href, '?') ? '&' : '?') . 'week=' . (int) $row['week_no'];
            }
            $row['href'] = $href;
            $row['unit'] = self::unitFor((string) $row['metric']);
            $row['door'] = (string) ($row['door'] ?? 'course') === 'play' ? 'play' : 'course';
            $attempts = (int) ($row['max_attempts'] ?? 0);
            $row['max_attempts'] = in_array($attempts, [0, 1, 3], true) ? $attempts : 0;
            $row['scoring'] = (string) ($row['scoring'] ?? 'latest') === 'best' ? 'best' : 'latest';
        }
        unset($row);
        return $rows;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function submissions(int $classId): array
    {
        $rows = Database::all(
            'SELECT s.assignment_id, s.user_id, s.display_name, s.prediction, s.result_value, s.residual, s.seed, s.verdict, s.attempt_count, s.revision_open, s.notebook_json, s.created_at, a.lab_id
             FROM submissions s
             JOIN assignments a ON a.id = s.assignment_id
             WHERE a.class_id = :class_id
             ORDER BY s.created_at DESC',
            ['class_id' => $classId]
        );
        foreach ($rows as &$row) {
            $row['prediction'] = self::nullableFloat($row['prediction']);
            $row['result_value'] = (float) $row['result_value'];
            $row['residual'] = self::nullableFloat($row['residual']);
            $row['seed'] = $row['seed'] === null ? null : (int) $row['seed'];
            $row['user_id'] = (int) ($row['user_id'] ?? 0);
            $row['attempt_count'] = (int) ($row['attempt_count'] ?? 1);
            $row['revision_open'] = (int) ($row['revision_open'] ?? 0) === 1;
            $row['path'] = self::pathFromNotebook((string) ($row['lab_id'] ?? ''), isset($row['notebook_json']) ? (string) $row['notebook_json'] : null);
            unset($row['notebook_json']);
        }
        unset($row);
        return $rows;
    }

    public static function marksCsv(int $ownerId, int $classId): ?string
    {
        if (!self::owns($ownerId, $classId)) {
            return null;
        }
        $byAssignment = [];
        foreach (self::assignments($classId) as $assignment) {
            $byAssignment[(int) $assignment['id']] = $assignment;
        }
        $rows = [];
        foreach (self::submissions($classId) as $submission) {
            $assignment = $byAssignment[(int) $submission['assignment_id']] ?? null;
            $rows[] = [
                (string) ($assignment['title'] ?? ''),
                (string) ($assignment['lab_title'] ?? ''),
                (string) $submission['display_name'],
                self::csvNumber($submission['prediction']),
                self::csvNumber($submission['result_value']),
                self::csvNumber($submission['residual']),
                $submission['seed'] === null ? '' : (string) $submission['seed'],
                (string) $submission['verdict'],
                (string) ($submission['attempt_count'] ?? 1),
                (string) $submission['created_at'],
            ];
        }
        return self::csv(
            ['Assignment', 'Laboratory', 'Name', 'Prediction', 'Result', 'Residual', 'Seed', 'Verdict', 'Attempts', 'Handed in'],
            $rows
        );
    }

    public static function rosterCsv(int $ownerId, int $classId): ?string
    {
        $people = self::roster($ownerId, $classId);
        if ($people === null) {
            return null;
        }
        $rows = [];
        foreach ($people as $person) {
            $rows[] = [(string) $person['display_name'], (string) $person['email']];
        }
        return self::csv(['Name', 'Email'], $rows);
    }

    public static function classroomCsv(int $ownerId, int $classId): ?string
    {
        $people = self::roster($ownerId, $classId);
        if ($people === null) {
            return null;
        }
        $rows = [];
        foreach ($people as $person) {
            $rows[] = [(string) $person['email']];
        }
        return self::csv(['Email Address'], $rows);
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function board(string $code): ?array
    {
        $class = self::findByCode($code);
        if ($class === null) {
            return null;
        }
        $assignment = Database::one(
            'SELECT id, lab_id, title, brief, metric, target_min, target_max
             FROM assignments WHERE class_id = :class_id ORDER BY created_at DESC LIMIT 1',
            ['class_id' => (int) $class['id']]
        );
        $rows = [];
        $unit = '';
        $task = null;
        if ($assignment !== null) {
            $metric = self::metric((string) $assignment['lab_id']);
            $unit = $metric[1] ?? '';
            $task = [
                'id' => (int) $assignment['id'],
                'title' => (string) $assignment['title'],
                'brief' => (string) $assignment['brief'],
                'lab' => (string) $assignment['lab_id'],
                'unit' => $unit,
                'min' => self::nullableFloat($assignment['target_min']),
                'max' => self::nullableFloat($assignment['target_max']),
            ];
            $submissions = Database::all(
                'SELECT user_id, display_name, prediction, result_value, residual, verdict, notebook_json
                 FROM submissions WHERE assignment_id = :assignment_id ORDER BY display_name ASC',
                ['assignment_id' => (int) $assignment['id']]
            );
            $closest = null;
            foreach ($submissions as $submission) {
                $residual = self::nullableFloat($submission['residual']);
                if ($residual !== null && ($closest === null || abs($residual) < $closest)) {
                    $closest = abs($residual);
                }
            }
            $hideNames = (int) ($class['anonymize'] ?? 0) === 1;
            foreach ($submissions as $submission) {
                $residual = self::nullableFloat($submission['residual']);
                $userId = (int) $submission['user_id'];
                $rows[] = [
                    'name' => $hideNames ? self::alias($userId) : (string) $submission['display_name'],
                    'prediction' => self::nullableFloat($submission['prediction']),
                    'result' => (float) $submission['result_value'],
                    'residual' => $residual,
                    'verdict' => (string) $submission['verdict'],
                    'closest' => $residual !== null && $closest !== null && abs(abs($residual) - $closest) < 1e-9,
                    'path' => self::pathFromNotebook((string) $assignment['lab_id'], (string) ($submission['notebook_json'] ?? '')),
                ];
            }
            usort($rows, static function (array $left, array $right): int {
                if ($left['residual'] === null) {
                    return 1;
                }
                if ($right['residual'] === null) {
                    return -1;
                }
                return abs($left['residual']) <=> abs($right['residual']);
            });
        }
        $inside = 0;
        foreach ($rows as $row) {
            if ($row['verdict'] === 'pass') {
                $inside++;
            }
        }
        return [
            'name' => (string) $class['name'],
            'assignment' => $task,
            'rows' => $rows,
            'handed' => count($rows),
            'in_band' => $inside,
            'paused' => (int) ($class['paused'] ?? 0) === 1,
            'anonymize' => (int) ($class['anonymize'] ?? 0) === 1,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function assignmentForLab(int $userId, string $lab, int $week = 0): ?array
    {
        if (Catalog::get($lab) === null) {
            return null;
        }
        $params = ['lab' => $lab, 'owner_id' => $userId, 'member_id' => $userId];
        $weekSql = '';
        if ($week > 0) {
            $weekSql = ' AND a.week_no = :week_no';
            $params['week_no'] = $week;
        }
        $row = Database::one(
            'SELECT a.id, a.title, a.brief, a.lab_id, a.metric, a.idea_key, a.target_min, a.target_max, a.door, a.max_attempts, a.scoring, c.join_code, c.paused
             FROM assignments a
             JOIN classes c ON c.id = a.class_id
             WHERE a.lab_id = :lab
               AND (c.owner_id = :owner_id OR EXISTS (
                    SELECT 1 FROM class_members m WHERE m.class_id = c.id AND m.user_id = :member_id
               ))' . $weekSql . '
             ORDER BY a.created_at DESC
             LIMIT 1',
            $params
        );
        if ($row === null) {
            return null;
        }
        $prior = Database::one(
            'SELECT prediction, result_value, residual, verdict, attempt_count, revision_open
             FROM submissions
             WHERE assignment_id = :prior_assignment AND user_id = :prior_user
             LIMIT 1',
            ['prior_assignment' => (int) $row['id'], 'prior_user' => $userId]
        );
        $attempts = (int) ($row['max_attempts'] ?? 0);
        $storedIdea = self::sealedIdea((int) $row['id'], $userId);
        $ideaKey = (string) ($row['idea_key'] ?? '');
        return [
            'id' => (int) $row['id'],
            'title' => (string) $row['title'],
            'brief' => (string) $row['brief'],
            'lab' => (string) $row['lab_id'],
            'metric' => (string) $row['metric'],
            'unit' => self::unitFor((string) $row['metric']),
            'idea_grade' => $ideaKey !== '' && $storedIdea !== null ? ($storedIdea === $ideaKey ? 'match' : 'miss') : null,
            'code' => (string) $row['join_code'],
            'door' => (string) ($row['door'] ?? 'course') === 'play' ? 'play' : 'course',
            'max_attempts' => in_array($attempts, [0, 1, 3], true) ? $attempts : 0,
            'scoring' => (string) ($row['scoring'] ?? 'latest') === 'best' ? 'best' : 'latest',
            'paused' => (int) ($row['paused'] ?? 0) === 1,
            'seed' => self::issueSeed((int) $row['id'], $userId),
            'sealed_prediction' => self::sealedValue((int) $row['id'], $userId),
            'attempts_used' => $prior === null ? 0 : (int) ($prior['attempt_count'] ?? 1),
            'revision_open' => $prior !== null && (int) ($prior['revision_open'] ?? 0) === 1,
            'min' => self::nullableFloat($row['target_min']),
            'max' => self::nullableFloat($row['target_max']),
            'prior' => $prior === null ? null : [
                'prediction' => self::nullableFloat($prior['prediction']),
                'result' => (float) $prior['result_value'],
                'residual' => self::nullableFloat($prior['residual']),
                'verdict' => (string) $prior['verdict'],
            ],
        ];
    }

    public static function watch(string $code): ?array
    {
        $class = self::findByCode($code);
        if ($class === null) {
            return null;
        }
        return ['paused' => (int) ($class['paused'] ?? 0) === 1];
    }

    public static function setFlag(int $ownerId, int $classId, string $flag, bool $on): string
    {
        if (!self::owns($ownerId, $classId) || ($flag !== 'paused' && $flag !== 'anonymize')) {
            return 'forbidden';
        }
        Database::execute(
            'UPDATE classes SET ' . $flag . ' = :on WHERE id = :id AND owner_id = :owner_id',
            ['on' => $on ? 1 : 0, 'id' => $classId, 'owner_id' => $ownerId]
        );
        return 'ok';
    }

    public static function grantRevision(int $ownerId, int $classId, int $studentId, int $assignmentId): string
    {
        if (!self::owns($ownerId, $classId) || $studentId < 1 || $assignmentId < 1) {
            return 'forbidden';
        }
        $updated = Database::execute(
            'UPDATE submissions s
             JOIN assignments a ON a.id = s.assignment_id
             SET s.revision_open = 1
             WHERE a.class_id = :class_id AND a.id = :assignment_id AND s.user_id = :student_id',
            ['class_id' => $classId, 'assignment_id' => $assignmentId, 'student_id' => $studentId]
        );
        if ($updated > 0 && $classId > 0) {
            self::markEvent($classId, $assignmentId, $studentId, 'revision', 'One more attempt opened.');
        }
        return $updated > 0 ? 'ok' : 'missing';
    }

    public static function seal(int $userId, int $assignmentId, float $prediction, ?string $idea = null): array|string
    {
        if (!is_finite($prediction) || abs($prediction) > 10000000) {
            return 'invalid';
        }
        $assignment = Database::one(
            'SELECT a.id, a.idea_key, c.owner_id FROM assignments a JOIN classes c ON c.id = a.class_id WHERE a.id = :id LIMIT 1',
            ['id' => $assignmentId]
        );
        if ($assignment === null) {
            return 'missing';
        }
        $classId = self::classIdForAssignment($assignmentId);
        if ((int) $assignment['owner_id'] !== $userId && ($classId === null || !self::member($classId, $userId))) {
            return 'forbidden';
        }
        $choice = self::cleanIdea($idea);
        $existing = self::sealedValue($assignmentId, $userId);
        if ($existing !== null) {
            if ($classId !== null) {
                self::markEvent($classId, $assignmentId, $userId, 'seal', 'A later seal stayed at the first number.');
            }
            return [
                'prediction' => $existing,
                'sealed' => true,
                'kept' => true,
                'idea_grade' => self::gradeStoredIdea(self::sealedIdea($assignmentId, $userId) ?? $choice, (string) ($assignment['idea_key'] ?? '')),
            ];
        }
        Database::insert(
            'INSERT INTO prediction_seals (assignment_id, user_id, prediction, idea, sealed_at) VALUES (:assignment_id, :user_id, :prediction, :idea, UTC_TIMESTAMP())',
            ['assignment_id' => $assignmentId, 'user_id' => $userId, 'prediction' => $prediction, 'idea' => $choice]
        );
        if ($classId !== null) {
            self::markEvent($classId, $assignmentId, $userId, 'seal', 'Sealed ' . number_format($prediction, 6, '.', '') . '.');
            $key = (string) ($assignment['idea_key'] ?? '');
            if ($choice !== null && $key !== '') {
                self::markEvent($classId, $assignmentId, $userId, 'idea', self::ideaNote($choice === $key, false));
            }
        }
        return [
            'prediction' => $prediction,
            'sealed' => true,
            'kept' => false,
            'idea_grade' => self::gradeStoredIdea($choice, (string) ($assignment['idea_key'] ?? '')),
        ];
    }

    public static function sealedValue(int $assignmentId, int $userId): ?float
    {
        $row = Database::one(
            'SELECT prediction FROM prediction_seals WHERE assignment_id = :seal_assignment AND user_id = :seal_user LIMIT 1',
            ['seal_assignment' => $assignmentId, 'seal_user' => $userId]
        );
        return $row === null ? null : (float) $row['prediction'];
    }

    private static function issueSeed(int $assignmentId, int $userId): int
    {
        $row = Database::one(
            'SELECT seed FROM assignment_seeds WHERE assignment_id = :assignment_id AND user_id = :user_id LIMIT 1',
            ['assignment_id' => $assignmentId, 'user_id' => $userId]
        );
        if ($row !== null) {
            return (int) $row['seed'];
        }
        $seed = random_int(1, 4294967294);
        Database::insert(
            'INSERT INTO assignment_seeds (assignment_id, user_id, seed) VALUES (:assignment_id, :user_id, :seed)',
            ['assignment_id' => $assignmentId, 'user_id' => $userId, 'seed' => $seed]
        );
        return $seed;
    }

    /**
     * @param array<string, mixed> $params
     * @return array{verdict: string, result: float, residual: float|null}|string
     */
    public static function submit(int $userId, string $displayName, int $assignmentId, ?float $prediction, ?int $seed, array $params, ?float $clientResult, ?string $idea = null): array|string
    {
        $assignment = Database::one(
            'SELECT a.id, a.lab_id, a.metric, a.idea_key, a.target_min, a.target_max, a.max_attempts, a.scoring, c.owner_id
             FROM assignments a
             JOIN classes c ON c.id = a.class_id
             WHERE a.id = :id
             LIMIT 1',
            ['id' => $assignmentId]
        );
        if ($assignment === null) {
            return 'missing';
        }
        $classId = self::classIdForAssignment($assignmentId);
        $ownerId = (int) $assignment['owner_id'];
        if ($ownerId !== $userId && ($classId === null || !self::member($classId, $userId))) {
            return 'forbidden';
        }
        $lab = (string) $assignment['lab_id'];
        $checked = Validator::params($lab, $params);
        if (!$checked['ok']) {
            return 'invalid';
        }
        $clean = $checked['params'];
        $serverSeed = self::issueSeed($assignmentId, $userId);
        if (in_array($lab, ['gas', 'sort', 'search'], true) && $seed !== $serverSeed) {
            if ($classId !== null) {
                self::markEvent($classId, $assignmentId, $userId, 'tamper', 'Hand-in refused. The seed did not match.');
            }
            return 'tamper';
        }
        $official = Formulas::mark($lab, $clean, (string) ($assignment['metric'] ?? ''));
        if ($official !== null) {
            if ($clientResult !== null && is_finite($clientResult) && self::drifted($official, $clientResult)) {
                if ($classId !== null) {
                    self::markEvent($classId, $assignmentId, $userId, 'tamper', 'Hand-in refused. The number did not match the formula.');
                }
                return 'tamper';
            }
            $result = $official;
        } elseif ($clientResult !== null && is_finite($clientResult) && abs($clientResult) <= 1000000) {
            $result = round($clientResult, 6);
        } else {
            return 'invalid';
        }
        if ($prediction !== null && (!is_finite($prediction) || abs($prediction) > 10000000)) {
            return 'invalid';
        }
        $prediction = self::gradedPrediction(self::sealedValue($assignmentId, $userId), $prediction);
        $existing = Database::one(
            'SELECT prediction, result_value, residual, verdict, notebook_json, attempt_count, revision_open
             FROM submissions WHERE assignment_id = :existing_assignment AND user_id = :existing_user LIMIT 1',
            ['existing_assignment' => $assignmentId, 'existing_user' => $userId]
        );
        $used = $existing === null ? 0 : (int) $existing['attempt_count'];
        $maxAttempts = (int) ($assignment['max_attempts'] ?? 0);
        $revision = $existing !== null && (int) $existing['revision_open'] === 1;
        if (!self::attemptAllowed($used, $maxAttempts, $revision)) {
            if ($classId !== null) {
                self::markEvent($classId, $assignmentId, $userId, 'locked', 'Hand-in refused. The attempt limit was reached.');
            }
            return 'locked';
        }
        $residual = $prediction === null ? null : round($result - $prediction, 6);
        $verdict = self::verdict($result, self::nullableFloat($assignment['target_min']), self::nullableFloat($assignment['target_max']));
        $storedSeed = $serverSeed;
        $scoring = (string) ($assignment['scoring'] ?? 'latest');
        $previousResidual = $existing === null ? null : self::nullableFloat($existing['residual']);
        $keep = $existing === null || self::keepResult($scoring, $previousResidual, $residual);
        if (!$keep && $existing !== null) {
            $result = (float) $existing['result_value'];
            $residual = $previousResidual;
            $verdict = (string) $existing['verdict'];
            $prediction = self::nullableFloat($existing['prediction']);
        }
        $name = self::label($displayName, 1, 80) ?? 'Student';
        $attempt = $used + 1;
        if (!$keep && $existing !== null) {
            $notebook = (string) $existing['notebook_json'];
        } else {
        $formula = Formulas::record($lab, $clean);
        if ($formula === null && $lab === 'gas') {
            $formula = ['theory' => $result];
        }
        $notebook = json_encode([
            'notebook' => 'stem-lab',
            'edition' => 1,
            'lab' => $lab,
            'inputs' => $clean,
            'formula' => $formula,
            'result' => $result,
            'prediction' => $prediction,
            'residual' => $residual,
            'verdict' => $verdict,
            'seed' => $storedSeed,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        if (strlen($notebook) > 20000) {
            $notebook = json_encode([
                'notebook' => 'stem-lab',
                'edition' => 1,
                'lab' => $lab,
                'result' => $result,
                'prediction' => $prediction,
                'residual' => $residual,
                'verdict' => $verdict,
                'truncated' => true,
            ], JSON_THROW_ON_ERROR);
        }
        }
        Database::execute(
            'INSERT INTO submissions
                (assignment_id, user_id, display_name, prediction, result_value, residual, seed, verdict, notebook_json, attempt_count, revision_open, created_at)
             VALUES
                (:assignment_id, :user_id, :display_name, :prediction, :result_value, :residual, :seed, :verdict, :notebook_json, :attempt_count, 0, UTC_TIMESTAMP())
             ON DUPLICATE KEY UPDATE
                display_name = VALUES(display_name),
                prediction = VALUES(prediction),
                result_value = VALUES(result_value),
                residual = VALUES(residual),
                seed = VALUES(seed),
                verdict = VALUES(verdict),
                notebook_json = VALUES(notebook_json),
                attempt_count = VALUES(attempt_count),
                revision_open = 0,
                created_at = UTC_TIMESTAMP()',
            [
                'assignment_id' => $assignmentId,
                'user_id' => $userId,
                'display_name' => $name,
                'prediction' => $prediction,
                'result_value' => $result,
                'residual' => $residual,
                'seed' => $storedSeed,
                'verdict' => $verdict,
                'notebook_json' => $notebook,
                'attempt_count' => $attempt,
            ]
        );
        if ($classId !== null) {
            $keptNote = $keep ? 'kept' : 'the earlier residual still stands';
            self::markEvent($classId, $assignmentId, $userId, 'handin', 'Hand-in ' . number_format($result, 6, '.', '') . ', ' . $keptNote . '.');
            self::recordSitting($classId, $assignmentId, $userId, self::cleanIdea($idea), (string) ($assignment['idea_key'] ?? ''), $revision);
        }
        return ['verdict' => $verdict, 'result' => $result, 'residual' => $residual, 'attempt' => $attempt, 'max_attempts' => $maxAttempts, 'kept' => $keep, 'idea_grade' => self::gradeStoredIdea(self::cleanIdea($idea) ?? self::sealedIdea($assignmentId, $userId), (string) ($assignment['idea_key'] ?? ''))];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function department(int $userId, bool $admin): array
    {
        if ($admin) {
            $rows = Database::all(
                'SELECT c.id, c.name, c.join_code, c.owner_id, u.display_name AS owner_name,
                    (SELECT COUNT(*) FROM class_members m WHERE m.class_id = c.id) AS members,
                    (SELECT COUNT(*) FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE a.class_id = c.id) AS submissions,
                    (SELECT COUNT(*) FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE a.class_id = c.id AND s.verdict = \'pass\') AS in_band
                 FROM classes c
                 JOIN users u ON u.id = c.owner_id
                 ORDER BY c.created_at DESC'
            );
        } else {
            $rows = Database::all(
                'SELECT c.id, c.name, c.join_code, c.owner_id, u.display_name AS owner_name,
                    (SELECT COUNT(*) FROM class_members m WHERE m.class_id = c.id) AS members,
                    (SELECT COUNT(*) FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE a.class_id = c.id) AS submissions,
                    (SELECT COUNT(*) FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE a.class_id = c.id AND s.verdict = \'pass\') AS in_band
                 FROM classes c
                 JOIN users u ON u.id = c.owner_id
                 WHERE c.owner_id = :owner_id
                    OR EXISTS (SELECT 1 FROM class_members m WHERE m.class_id = c.id AND m.user_id = :member_id)
                 ORDER BY c.created_at DESC',
                ['owner_id' => $userId, 'member_id' => $userId]
            );
        }
        foreach ($rows as &$row) {
            $owns = $admin || (int) $row['owner_id'] === $userId;
            $row['room'] = '/room.php?code=' . rawurlencode((string) $row['join_code']);
            if (!$owns) {
                $row['join_code'] = null;
            }
            $row['members'] = (int) $row['members'];
            $row['submissions'] = (int) $row['submissions'];
            $row['in_band'] = (int) $row['in_band'];
        }
        unset($row);
        return $rows;
    }

    /**
     * @return array<string, mixed>|null
     */
    private static function find(int $id): ?array
    {
        return Database::one(
            'SELECT id, owner_id, name, join_code, created_at FROM classes WHERE id = :id LIMIT 1',
            ['id' => $id]
        );
    }

    /**
     * @return array<string, mixed>|null
     */
    private static function findByCode(string $code): ?array
    {
        $code = self::normalizeCode($code);
        if ($code === null) {
            return null;
        }
        return Database::one(
            'SELECT id, owner_id, name, join_code, paused, anonymize, created_at FROM classes WHERE join_code = :join_code LIMIT 1',
            ['join_code' => $code]
        );
    }

    private static function member(int $classId, int $userId): bool
    {
        $row = Database::one(
            'SELECT class_id FROM class_members WHERE class_id = :class_id AND user_id = :user_id LIMIT 1',
            ['class_id' => $classId, 'user_id' => $userId]
        );
        return $row !== null;
    }

    /**
     * @return array{counts: array<string, int>, rows: list<array<string, mixed>>}
     */
    public static function events(int $ownerId, int $classId): array
    {
        $empty = ['counts' => [], 'rows' => []];
        if (!self::owns($ownerId, $classId)) {
            return $empty;
        }
        $counts = [];
        foreach (Database::all('SELECT kind, COUNT(*) AS total FROM marking_events WHERE class_id = :class_id GROUP BY kind', ['class_id' => $classId]) as $row) {
            $counts[(string) $row['kind']] = (int) $row['total'];
        }
        $rows = Database::all(
            'SELECT e.kind, e.note, e.created_at, u.display_name
             FROM marking_events e
             JOIN users u ON u.id = e.user_id
             WHERE e.class_id = :class_id
             ORDER BY e.id DESC
             LIMIT 40',
            ['class_id' => $classId]
        );
        return ['counts' => $counts, 'rows' => $rows];
    }

    private static function metricAllowed(string $lab, string $metric): bool
    {
        $allowed = [
            'projectile' => ['distance'],
            'slope' => ['range', 'gap'],
            'bounce' => ['next_height', 'second_height'],
            'energy' => ['total', 'apex'],
            'spring' => ['period', 'stored'],
            'collision' => ['v2'],
            'gas' => ['theory'],
            'orbital' => ['radius'],
            'sort' => ['comparisons'],
            'search' => ['steps'],
        ];
        return in_array($metric, $allowed[$lab] ?? [], true);
    }

    private static function cleanIdea(?string $idea): ?string
    {
        if ($idea === null) {
            return null;
        }
        $idea = strtolower(trim($idea));
        if (preg_match('/^[a-z][a-z0-9_]{0,23}$/', $idea) !== 1) {
            return null;
        }
        return $idea;
    }

    private static function sealedIdea(int $assignmentId, int $userId): ?string
    {
        $row = Database::one(
            'SELECT idea FROM prediction_seals WHERE assignment_id = :idea_assignment AND user_id = :idea_user LIMIT 1',
            ['idea_assignment' => $assignmentId, 'idea_user' => $userId]
        );
        if ($row === null || $row['idea'] === null || $row['idea'] === '') {
            return null;
        }
        return (string) $row['idea'];
    }

    private static function gradeStoredIdea(?string $choice, string $key): ?string
    {
        if ($choice === null || $choice === '' || $key === '') {
            return null;
        }
        return $choice === $key ? 'match' : 'miss';
    }

    private static function recordSitting(int $classId, int $assignmentId, int $userId, ?string $choice, string $key, bool $later): void
    {
        if ($choice === null || $key === '') {
            return;
        }
        if ($later) {
            self::markEvent($classId, $assignmentId, $userId, 'idea', self::ideaNote($choice === $key, true));
            return;
        }
        if (self::sealedIdea($assignmentId, $userId) !== null) {
            return;
        }
        Database::execute(
            'UPDATE prediction_seals SET idea = :sitting_idea WHERE assignment_id = :sitting_assignment AND user_id = :sitting_user AND idea IS NULL',
            ['sitting_idea' => $choice, 'sitting_assignment' => $assignmentId, 'sitting_user' => $userId]
        );
        self::markEvent($classId, $assignmentId, $userId, 'idea', self::ideaNote($choice === $key, false));
    }

    private static function markEvent(int $classId, int $assignmentId, int $userId, string $kind, string $note): void
    {
        if ($classId < 1 || $userId < 1 || !in_array($kind, ['seal', 'handin', 'tamper', 'locked', 'revision', 'idea'], true)) {
            return;
        }
        $note = self::label($note, 1, 160) ?? $kind;
        Database::insert(
            'INSERT INTO marking_events (class_id, assignment_id, user_id, kind, note) VALUES (:class_id, :assignment_id, :user_id, :kind, :note)',
            [
                'class_id' => $classId,
                'assignment_id' => $assignmentId > 0 ? $assignmentId : null,
                'user_id' => $userId,
                'kind' => $kind,
                'note' => $note,
            ]
        );
    }

    private static function classIdForAssignment(int $assignmentId): ?int
    {
        $row = Database::one(
            'SELECT class_id FROM assignments WHERE id = :id LIMIT 1',
            ['id' => $assignmentId]
        );
        return $row === null ? null : (int) $row['class_id'];
    }

    /**
     * @return list<array<string, mixed>>|null
     */
    private static function roster(int $ownerId, int $classId): ?array
    {
        if (!self::owns($ownerId, $classId)) {
            return null;
        }
        return Database::all(
            'SELECT u.display_name, u.email
             FROM class_members m
             JOIN users u ON u.id = m.user_id
             WHERE m.class_id = :class_id
             ORDER BY u.display_name ASC',
            ['class_id' => $classId]
        );
    }

    private static function verdict(float $result, ?float $min, ?float $max): string
    {
        if ($min === null && $max === null) {
            return 'in';
        }
        if ($min !== null && $result < $min) {
            return 'watch';
        }
        if ($max !== null && $result > $max) {
            return 'watch';
        }
        return 'pass';
    }

    private static function code(): string
    {
        $out = '';
        $max = strlen(self::ALPHABET) - 1;
        for ($i = 0; $i < 6; $i++) {
            $out .= self::ALPHABET[random_int(0, $max)];
        }
        return $out;
    }

    private static function normalizeCode(string $code): ?string
    {
        $code = strtoupper(trim($code));
        if (preg_match('/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/', $code) !== 1) {
            return null;
        }
        return $code;
    }

    private static function label(string $value, int $min, int $max): ?string
    {
        $value = trim(preg_replace('/\s+/', ' ', $value) ?? '');
        if (preg_match('/[\x00-\x1F\x7F]/', $value) === 1) {
            return null;
        }
        $length = function_exists('mb_strlen') ? mb_strlen($value) : strlen($value);
        if ($length < $min || $length > $max) {
            return null;
        }
        return $value;
    }

    private static function nullableFloat(mixed $value): ?float
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (!is_numeric($value)) {
            return null;
        }
        $number = (float) $value;
        return is_finite($number) ? $number : null;
    }

    private static function csvNumber(mixed $value): string
    {
        if ($value === null || $value === '') {
            return '';
        }
        return rtrim(rtrim(number_format((float) $value, 6, '.', ''), '0'), '.');
    }
}
