<?php

declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';

use StemLab\Database;

$sql = file_get_contents(dirname(__DIR__) . '/sql/schema.sql');
if (!is_string($sql)) {
    fwrite(STDERR, "Could not read sql/schema.sql\n");
    exit(1);
}

$statements = [];
$buffer = [];
foreach (preg_split('/\R/', $sql) ?: [] as $line) {
    $trim = trim($line);
    if ($trim === '' || str_starts_with($trim, '--')) {
        continue;
    }
    $buffer[] = $line;
    if (str_ends_with(rtrim($line), ';')) {
        $statement = trim(implode("\n", $buffer));
        $statements[] = rtrim($statement, "; \t");
        $buffer = [];
    }
}

$pdo = Database::pdo();
foreach ($statements as $statement) {
    if ($statement === '') {
        continue;
    }
    try {
        $pdo->exec($statement);
    } catch (PDOException $error) {
        $code = (int) ($error->errorInfo[1] ?? 0);
        if ($code !== 1060) {
            throw $error;
        }
    }
}

fwrite(STDOUT, 'Schema is ready (' . count($statements) . " statements).\n");
