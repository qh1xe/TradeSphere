<?php

namespace Tests\Feature;

use Tests\TestCase;

class MemberProfilePageTest extends TestCase
{
    public function test_member_profile_has_its_own_page(): void
    {
        $this->withoutVite();
        $this->get('/members/11111111-1111-4111-8111-111111111111')->assertOk()
            ->assertSee('data-member-id="11111111-1111-4111-8111-111111111111"', false)
            ->assertSee('data-member-bio', false)->assertSee('data-activity-posts', false)
            ->assertSee('data-activity-tab="reposts"', false)
            ->assertSee('id="member-signin-dialog"', false)
            ->assertSee('data-member-follow', false);
    }

    public function test_invalid_member_id_is_not_a_profile_page(): void
    {
        $this->get('/members/not-a-user')->assertNotFound();
    }
}
