<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;

class ContactController extends Controller
{
    public function store(Request $request)
    {
        $values = $request->validate([
            'name' => ['required', 'string', 'max:100', 'not_regex:/[\r\n]/'],
            'email' => ['required', 'email', 'max:254'],
            'topic' => ['required', Rule::in(['General question', 'Platform support', 'Course suggestion', 'Feedback', 'Other'])],
            'other_topic' => ['exclude_unless:topic,Other', 'required', 'string', 'max:120', 'not_regex:/[\r\n]/'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
        ]);

        if ($values['topic'] === 'Other') {
            $values['topic'] = 'Other: '.$values['other_topic'];
        }

        try {
            if (in_array(config('mail.default'), ['log', 'array', 'failover'], true)) {
                throw new \RuntimeException('A delivering mail transport is required.');
            }
            Mail::raw("Name: {$values['name']}\nEmail: {$values['email']}\nTopic: {$values['topic']}\n\n{$values['message']}", function ($mail) use ($values) {
                $mail->to(config('mail.contact_to', 'tradesphere@info.com'))
                    ->replyTo($values['email'], $values['name'])
                    ->subject('TradeSphere contact: '.$values['topic']);
            });
        } catch (\Throwable $error) {
            report($error);
            return back()->withInput()->withErrors(['delivery' => 'Your message could not be sent. Please try again or email tradesphere@info.com directly.']);
        }

        $destination = $request->input('return_to') === 'about' ? url('/about-us#inquiry') : route('contact');

        return redirect()->to($destination)->with('contact_sent', true);
    }
}
