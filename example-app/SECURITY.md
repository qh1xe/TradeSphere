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

## Dependency maintenance

Run `npm audit` and `composer audit --locked` before deployment. Install from the
lockfiles, run the application tests and production build, and serve the built
assets. The build toolchain requires Node.js 20.19+ or 22.12+. Laravel requires PHP
8.2 or newer. Do not expose the Vite development server publicly.

## Hosted Supabase controls

Laravel serves page shells; Supabase enforces access to private data. A Laravel session
cookie is not the Supabase login. Verify the SQL row-level security and storage policies
in the actual project, including anonymous access, cross-account writes, private messages,
and photo ownership. Local schema files do not prove the hosted policies are installed.
Enable email confirmation, secure email changes, appropriate Auth rate limits and bot
protection, and use exact production redirect URLs. Follow database/README.md for contact
verification. Never expose service-role keys or provider credentials in VITE variables.

Deploy the updated frontend with the steps in database/README.md. That guide covers
the MFA migration, hosted Auth settings, and verification using dedicated test accounts.
