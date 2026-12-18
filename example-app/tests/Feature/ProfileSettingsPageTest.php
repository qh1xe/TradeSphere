<?php

namespace Tests\Feature;

use Tests\TestCase;

class ProfileSettingsPageTest extends TestCase
{
    public function test_profile_shows_public_profile_editor_and_links_to_account_settings(): void
    {
        $this->withoutVite();
        $this->get('/profile')->assertOk()
            ->assertSee(route('profile.settings'), false)
            ->assertSee('data-profile-activity', false)
            ->assertSee('data-profile-learning', false)
            ->assertSee('id="profile-form"', false)
            ->assertSee('Make yourself known')
            ->assertSee('id="profile-username"', false)
            ->assertSee('id="profile-name"', false)
            ->assertSee('id="profile-bio"', false)
            ->assertSee('id="profile-interests"', false)
            ->assertDontSee('id="social-links-form"', false)
            ->assertDontSee('id="account-security"', false)
            ->assertDontSee('id="contact-settings"', false);
    }

    public function test_settings_page_keeps_social_and_contact_forms_and_links_to_profile_editor(): void
    {
        $this->withoutVite();
        $this->get('/profile/settings')->assertOk()
            ->assertSee('Back to my profile')
            ->assertDontSee('id="profile-form"', false)
            ->assertDontSee('Make yourself known')
            ->assertSee(route('profile').'#profile-form', false)
            ->assertSee('id="social-links-form"', false)
            ->assertSee('id="account-security"', false)
            ->assertSee('Microsoft Authenticator')
            ->assertSee('Authenticator app (other)')
            ->assertSee('Sign out of all devices')
            ->assertSee('id="contact-email-form"', false)
            ->assertSee('id="contact-phone-form"', false)
            ->assertSee('id="contact-verify-form"', false)
            ->assertSee(route('password.request'), false)
            ->assertDontSee('data-profile-activity', false);
    }
}
