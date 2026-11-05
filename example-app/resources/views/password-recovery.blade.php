<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $reset ? 'Set a new password' : 'Reset password' }} | TradeSphere</title>
    <link rel="stylesheet" href="{{ asset('main.css') }}"><link rel="stylesheet" href="{{ asset('auth.css') }}">
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}"><link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
</head>
<body class="auth-page">
<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('home') }}">
            <img src="{{ asset('pictures/tradesphere-logo-dark.svg') }}" alt="TradeSphere" class="navbar-logo">
        </a>
    </div>
 
    <ul class="navbar-links">
        <li><a href="{{ url('home') }}">Home</a></li>
        <li><a href="{{ url('community') }}">Community</a></li>
        <li><a href="{{ url('learn-to-trade') }}">Learn to Trade</a></li>
        <li><a href="{{ url('about-us') }}">About Us</a></li>
        <li><a data-account-link href="{{ url('login-register') }}">Login/Register</a></li>
    </ul>
</nav>
<main><section class="auth-card" aria-labelledby="recovery-title">
    <h1 id="recovery-title">{{ $reset ? 'Set a new password' : 'Reset password' }}</h1>
    <p>{{ $reset ? 'Choose a new password with at least 8 characters.' : 'Enter your account email and we’ll send you a password reset link.' }}</p>
    <form id="password-recovery-form" data-mode="{{ $reset ? 'reset' : 'request' }}" @if($reset) hidden @endif>
        @if($reset)
        <div class="auth-field"><label for="recovery-password">New password</label><input id="recovery-password" type="password" autocomplete="new-password" minlength="8" required></div>
        <div class="auth-field"><label for="recovery-confirm">Confirm new password</label><input id="recovery-confirm" type="password" autocomplete="new-password" minlength="8" required></div>
        @else
        <div class="auth-field"><label for="recovery-email">Email address</label><input id="recovery-email" type="email" autocomplete="email" required maxlength="254"></div>
        @endif
        <button type="submit" disabled>{{ $reset ? 'Save new password' : 'Send reset link' }}</button>
    </form>
    <p id="recovery-status" class="auth-status" role="status" aria-live="polite"></p>
    <p><a href="{{ route('password.request') }}" id="recovery-resend" hidden>Request a new reset link</a></p>
    <p><a href="{{ route('login') }}">Back to log in</a></p>
    <noscript>Enable JavaScript to reset your password.</noscript>
</section></main>
</body></html>
