<?php

namespace Tests\Feature;

use Tests\TestCase;

class SecurityHeadersTest extends TestCase
{
    public function test_pages_restrict_scripts_and_use_fresh_matching_nonces(): void
    {
        $this->withoutVite();
        config(['security.supabase_origin' => 'https://example.supabase.co']);
        $first = $this->get('/');
        $first->assertOk()->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'no-referrer');
        $policy = $first->headers->get('Content-Security-Policy');
        $this->assertStringContainsString("frame-ancestors 'none'", $policy);
        $this->assertStringContainsString('connect-src \'self\' https://example.supabase.co wss://example.supabase.co', $policy);
        preg_match("/script-src 'self' 'nonce-([^']+)'/", $policy, $matches);
        $this->assertNotEmpty($matches[1] ?? null);
        $first->assertSee('nonce="'.$matches[1].'"', false);
        $second = $this->get('/');
        $this->assertNotSame($policy, $second->headers->get('Content-Security-Policy'));
    }

    public function test_account_pages_cannot_be_cached(): void
    {
        $this->withoutVite();
        foreach ([
            '/login', '/register', '/login-register', '/forgot-password', '/reset-password',
            '/profile', '/profile/settings', '/messages', '/messages/11111111-1111-4111-8111-111111111111',
        ] as $path) {
            $response = $this->get($path)->assertOk();
            $this->assertTrue($response->headers->hasCacheControlDirective('no-store'));
        }
    }

    public function test_hsts_only_on_secure_production_requests(): void
    {
        $this->app->instance('env', 'production');
        $this->get('https://localhost/')->assertHeader('Strict-Transport-Security', 'max-age=31536000');
        $this->get('http://localhost/')->assertHeaderMissing('Strict-Transport-Security');
    }

    public function test_local_development_does_not_block_vite(): void
    {
        $this->app->instance('env', 'local');
        $policy = $this->get('/')->headers->get('Content-Security-Policy');
        $this->assertStringNotContainsString('script-src', $policy);
        $this->assertStringContainsString("frame-ancestors 'none'", $policy);
    }
}
