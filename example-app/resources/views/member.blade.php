<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Member profile | TradeSphere</title>
<link rel="stylesheet" href="{{ asset('main.css') }}">
<link rel="stylesheet" href="{{ asset('community.css') }}">
<link rel="stylesheet" href="{{ asset('site-theme.css') }}">
<link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
<link rel="stylesheet" href="{{ asset('profile-stats.css') }}">
<link rel="stylesheet" href="{{ asset('profile-activity.css') }}">
@vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
<link rel="stylesheet" href="{{ asset('member.css') }}">
    <link rel="stylesheet" href="{{ asset('terminal.css') }}">
    @include('partials.theme')
</head>
<body class="terminal-page terminal-info">
@include('partials.terminal-nav')
<main id="member-profile-page" class="member-page" data-member-id="{{ $member }}" aria-labelledby="member-profile-title">
<a class="member-back" href="{{ url('community') }}">← Back to community</a>
<div class="member-layout">
    <section class="member-profile-card" aria-labelledby="member-profile-title">
        <span data-member-avatar class="account-picture" aria-hidden="true"></span>
        <h1 id="member-profile-title">Member profile</h1>
        <p data-member-handle></p>
        <div data-member-badge></div>
        <div class="member-profile-actions">
            <button type="button" data-member-follow hidden>Follow</button>
            <a data-member-message hidden href="{{ route('messages', ['member' => $member]) }}">Message</a>
        </div>
        <dl class="member-stats" data-member-stats hidden aria-label="Member community stats" aria-live="polite">
            <div><dt>Followers</dt><dd data-profile-stat="followers">…</dd></div>
            <div><dt>Following</dt><dd data-profile-stat="following">…</dd></div>
            <div><dt>Likes</dt><dd data-profile-stat="likes" title="Likes received on their posts">…</dd></div>
        </dl>
        <nav data-member-socials class="member-socials" aria-label="Social profiles" hidden></nav>
    </section>
    <div class="member-feed">
        <section data-member-about hidden class="member-about" aria-labelledby="member-about-title">
            <h2 id="member-about-title">About</h2>
            <p data-member-bio class="member-profile-bio"></p>
            <section hidden><h3>Trading interests</h3><p data-member-interests class="member-profile-bio"></p></section>
        </section>
        <div data-member-content hidden>@include('partials.profile-activity')</div>
    </div>
</div>
<p data-member-status role="status" aria-live="polite"></p>
<dialog id="member-signin-dialog" aria-labelledby="member-signin-title" aria-describedby="member-signin-description">
  <h2 id="member-signin-title">Log in or register</h2>
  <p id="member-signin-description">Log in or register to follow traders or interact with their profile.</p>
  <div class="signin-dialog-actions">
    <a href="{{ url('login-register') }}">Log in / Register</a>
    <button type="button" id="close-member-signin">Keep browsing</button>
  </div>
</dialog>

</main>
@include('partials.site-footer')
</body>
</html>
