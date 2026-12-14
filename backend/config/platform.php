<?php

return [
    // Base domain used for auto-generated subdomains, e.g. "advyat.com"
    'base_domain' => env('PLATFORM_BASE_DOMAIN', 'advyat.local'),

    // Fallback tenant slug used when host cannot be resolved (e.g. localhost dev).
    // Set to null/empty to disable the fallback and show "site not found" instead.
    'default_tenant' => env('PLATFORM_DEFAULT_TENANT', 'umeed'),

    // Reserved subdomain labels that cannot be registered
    'reserved_slugs' => [
        'www', 'admin', 'api', 'app', 'mail', 'ftp', 'cpanel', 'webmail',
        'super', 'root', 'support', 'status', 'blog', 'docs', 'cdn',
    ],
];
