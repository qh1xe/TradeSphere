<?php

namespace Tests\Feature;

use Tests\TestCase;

class DiscoverTradersTest extends TestCase
{
    public function test_community_links_to_the_trader_directory(): void
    {
        $this->withoutVite();
        $this->get('/community')->assertOk()->assertSee('/discover-traders')->assertDontSee('community-people');
        $this->get('/discover-traders')->assertOk()->assertSee('Discover Traders')
            ->assertSee('data-trader-directory')->assertSee('Search by name');
    }
}
