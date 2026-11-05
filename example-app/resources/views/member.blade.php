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
</head>
<body>
<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('/') }}">
            <img src="{{ asset('pictures/tradesphere-logo-dark.svg') }}" alt="TradeSphere" class="navbar-logo">
        </a>
    </div>

     <ul class="navbar-links">
        <li><a href="{{ url('home') }}">Home</a></li>
        <li><a class="active" aria-current="page" href="{{ url('community') }}">Community</a></li>
        <li><a href="{{ url('learn-to-trade') }}">Learn to Trade</a></li>
        <li><a href="{{ url('about-us') }}">About Us</a></li>
        <li><a data-account-link href="{{ url('login-register') }}">Login/Register</a></li>
    </ul>

</nav>
<main id="member-profile-page" class="member-page" data-member-id="{{ $member }}" aria-labelledby="member-profile-title">
<a class="member-back" href="{{ url('community') }}">← Back to community</a>
<section class="member-profile-card">
<header class="member-profile-heading">
    <span data-member-avatar class="account-picture" aria-hidden="true"></span>
    <div class="member-heading-details">
        <p class="member-eyebrow">Community member</p>
        <h1 id="member-profile-title">Member profile</h1>
        <p data-member-handle></p>
        <span data-member-badge></span>
        <div class="member-profile-actions">
            <button type="button" data-member-follow hidden>Follow</button>
            <a data-member-message hidden href="{{ route('messages', ['member' => $member]) }}">Message</a>
        </div>
    </div>
</header>
<div class="member-profile-details">
    <dl class="member-stats" data-member-stats hidden aria-label="Member community stats" aria-live="polite">
        <div><dt>Followers</dt><dd data-profile-stat="followers">…</dd></div>
        <div><dt>Following</dt><dd data-profile-stat="following">…</dd></div>
        <div><dt>Likes</dt><dd data-profile-stat="likes" title="Likes received on their posts">…</dd></div>
    </dl>
    <section data-member-about hidden class="member-about">
        <p data-member-bio class="member-profile-bio"></p>
        <section hidden><h3>Trading interests</h3><p data-member-interests class="member-profile-bio"></p></section>
        <nav data-member-socials class="member-socials" aria-label="Social profiles" hidden></nav>
    </section>
</div>
</section>
<div data-member-content hidden>@include('partials.profile-activity')</div>
<p role="status" aria-live="polite">Loading profile…</p>
<dialog id="member-signin-dialog" aria-labelledby="member-signin-title" aria-describedby="member-signin-description">
  <h2 id="member-signin-title">Log in or register</h2>
  <p id="member-signin-description">Log in or register to follow traders or interact with their profile.</p>
  <div class="signin-dialog-actions">
    <a href="{{ url('login-register') }}">Log in / Register</a>
    <button type="button" id="close-member-signin">Keep browsing</button>
  </div>
</dialog>

</main>
<footer class="site-footer">
  <div class="footer-top">
    <div class="footer-brand">
      <div class="logo"></div>
      <p>Connecting traders through ideas, questions, and conversation.</p>
    </div>

    <div class="footer-links">
      <h4>Explore</h4>
      <a href="#">Home</a>
      <a href="#">Community</a>
      <a href="{{ url('learn-to-trade') }}">Learn to Trade</a>
      <a href="#">About us</a>
    </div>

    <div class="footer-links">
      <h4>Support</h4>
      <a href="{{ route('contact') }}">Contact us</a>
      <a href="{{ route('faq') }}">FAQ</a>
    </div>

    <div class="footer-links">
      <h4>Follow</h4>
      <a href="#">Twitter / X</a>
      <a href="#">Instagram</a>
      <a href="#">YouTube</a>
    </div>
  </div>

  <div class="footer-bottom">
    <p>&copy; 2026 TradeSphere. All rights reserved.</p>
    <div class="footer-legal">
      <a href="#">Privacy Policy</a>
      <a href="#">Terms of Service</a>
    </div>
  </div>
</footer>
</body>
</html>
