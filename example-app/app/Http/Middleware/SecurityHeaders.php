<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        // Generate a fresh nonce for each response, including long-running workers.
        Vite::useCspNonce();
        $response = $next($request);
        $policy = "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'";

        // Vite's local development server needs its own scripts and WebSocket.
        if (! app()->environment('local')) {
            $origin = config('security.supabase_origin');
            $connect = "'self'";
            $images = "'self' data: blob:";
            if ($origin) {
                $connect .= ' '.$origin.' '.preg_replace('/^https:/', 'wss:', $origin);
                $images .= ' '.$origin;
            }
            $policy .= "; default-src 'self'; script-src 'self' 'nonce-".Vite::cspNonce()."'; "
                ."style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
                ."font-src 'self' https://fonts.gstatic.com; img-src ".$images.'; connect-src '.$connect;
        }

        $response->headers->set('Content-Security-Policy', $policy);
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'no-referrer');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        if (app()->environment('production') && $request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000');
        }
        if ($request->is(
            'login', 'register', 'login-register', 'forgot-password', 'reset-password',
            'profile', 'profile/settings', 'messages', 'messages/*', 'api/user'
        )) {
            $response->headers->set('Cache-Control', 'no-store, private');
        }

        return $response;
    }
}
