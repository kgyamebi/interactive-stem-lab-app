<?php

declare(strict_types=1);

$body = @file_get_contents('http://127.0.0.1/health.php');
exit(is_string($body) && str_contains($body, '"database":"ok"') ? 0 : 1);
