<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactPageTest extends TestCase
{
    public function test_contact_page_has_a_form(): void
    {
        $this->withoutVite();
        $this->get('/contact-us')->assertOk()->assertSee('What’s on your mind?')->assertSee('name="message"', false);
    }

    public function test_valid_contact_message_is_delivered(): void
    {
        config(['mail.default' => 'smtp']);
        Mail::shouldReceive('raw')->once()->withArgs(function ($body, $callback) {
            $this->assertStringContainsString('My question about the platform.', $body);
            $message = \Mockery::mock(\Illuminate\Mail\Message::class);
            $message->shouldReceive('to')->with('tradesphere@info.com')->once()->andReturnSelf();
            $message->shouldReceive('replyTo')->with('alex@example.com', 'Alex')->once()->andReturnSelf();
            $message->shouldReceive('subject')->with('TradeSphere contact: General question')->once()->andReturnSelf();
            $callback($message);
            return true;
        });
        $this->post('/contact-us', $this->message())->assertRedirect('/contact-us')->assertSessionHas('contact_sent');
    }

    public function test_invalid_message_is_rejected(): void
    {
        Mail::shouldReceive('raw')->never();
        $this->post('/contact-us', ['email' => 'invalid'])->assertSessionHasErrors(['name', 'email', 'topic', 'message']);
    }

    public function test_mail_failure_preserves_input_without_claiming_success(): void
    {
        config(['mail.default' => 'smtp']);
        Mail::shouldReceive('raw')->once()->andThrow(new \RuntimeException('Delivery failed'));
        $this->from('/contact-us')->post('/contact-us', $this->message())->assertRedirect('/contact-us')
            ->assertSessionHasErrors('delivery')->assertSessionHasInput('message')->assertSessionMissing('contact_sent');
    }

    public function test_other_topic_requires_a_description(): void
    {
        Mail::shouldReceive('raw')->never();
        $this->post('/contact-us', array_merge($this->message(), ['topic' => 'Other']))->assertSessionHasErrors('other_topic');
    }

    public function test_other_topic_is_included_in_the_email(): void
    {
        config(['mail.default' => 'smtp']);
        Mail::shouldReceive('raw')->once()->withArgs(function ($body, $callback) {
            $this->assertStringContainsString('Topic: Other: Partnership', $body);
            return true;
        });
        $this->post('/contact-us', array_merge($this->message(), ['topic' => 'Other', 'other_topic' => 'Partnership']))
            ->assertRedirect('/contact-us')->assertSessionHas('contact_sent');
    }

    private function message(): array
    {
        return ['name' => 'Alex', 'email' => 'alex@example.com', 'topic' => 'General question', 'message' => 'My question about the platform.'];
    }
}
