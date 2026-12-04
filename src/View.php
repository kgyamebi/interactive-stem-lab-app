<?php

declare(strict_types=1);

namespace StemLab;

final class View
{
    public static function render(string $template, array $data = [], int $status = 200): void
    {
        stem_render($template, $data, $status);
    }
}
