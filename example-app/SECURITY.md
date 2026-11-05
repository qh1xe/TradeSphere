# Security deployment notes

The application adds a script Content Security Policy outside the local environment,
denies framing and plugins, disables sensitive browser permissions, suppresses referrers,
and prevents caching of account pages. Google Fonts and the configured HTTPS Supabase
origin remain allowed. Inline styles remain allowed for the existing UI. Local development
uses a reduced CSP for Vite. These headers apply to Laravel responses; configure equivalent
headers for static files and errors served directly by the hosting server.

Production must use `APP_ENV=production`, `APP_DEBUG=false`, HTTPS, and
`SESSION_SECURE_COOKIE=true`. Production ignores APP_DEBUG=true and defaults session
cookies to Secure. Configure trusted proxies explicitly when TLS terminates at a proxy;
HSTS is emitted only for secure production requests. Serve only the `public` directory,
never the repository root. Build assets before deployment and remove a stale `public/hot`
file if present. Rebuild the Laravel config cache after changing environment settings.

The CSP uses VITE_SUPABASE_URL from Laravel configuration. Keep it consistent with the
value used to build the browser assets. Additional third-party scripts or image hosts
require an explicit policy review.

## Outstanding dependency upgrades (audit performed 2026-10-01)

`npm audit` reports vulnerable Vite/esbuild and the dependent Laravel Vite plugin.
`composer audit --locked` reports Laravel framework and league/commonmark advisories.
These are unresolved: upgrading the old framework/toolchain requires compatible major
versions and regression testing. Available disk space was below 100 MB during this work.
Free disk space, upgrade to supported patched releases, run both audits again, and run
the application tests and production build before deployment. Do not expose the Vite
development server publicly. Browser headers do not fix dependency vulnerabilities.

## Hosted Supabase controls

Laravel serves page shells; Supabase enforces access to private data. A Laravel session
cookie is not the Supabase login. Verify the SQL row-level security and storage policies
in the actual project, including anonymous access, cross-account writes, private messages,
and photo ownership. Local schema files do not prove the hosted policies are installed.
Enable email confirmation, secure email changes, appropriate Auth rate limits and bot
protection, and use exact production redirect URLs. Follow database/README.md for contact
verification. Never expose service-role keys or provider credentials in VITE variables.

These changes have not been deployed and hosted Supabase settings have not been changed.
