<?php

$url = parse_url(env('VITE_SUPABASE_URL', ''));
$host = $url['host'] ?? '';

return [
    // Only an HTTPS origin may enter a production CSP, never paths or credentials.
    'supabase_origin' => ($url['scheme'] ?? '') === 'https'
        && preg_match('/^[a-z0-9.-]+$/i', $host)
        ? 'https://'.$host.(isset($url['port']) ? ':'.$url['port'] : '')
        : null,
];
