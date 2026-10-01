<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My profile | TradeSphere</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="stylesheet" href="{{ asset('auth.css') }}">
    <link rel="stylesheet" href="{{ asset('profile.css') }}">
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
</head>
<body class="auth-page">
<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('home') }}">
            <img src="{{ asset('pictures/tradesphere-logo.svg') }}" alt="TradeSphere" class="navbar-logo">
        </a>
    </div>
 
    <ul class="navbar-links">
        <li><a href="{{ url('home') }}">Home</a></li>
        <li><a href="{{ url('community') }}">Community</a></li>
        <li><a href="{{ url('learn-to-trade') }}">Learn to Trade</a></li>
        <li><a href="{{ url('about-us') }}">About Us</a></li>
        <li><a data-account-link href="{{ url('login-register') }}" class="active" aria-current="page">Login/Register</a></li>
    </ul>
</nav>

    <main>
        <section class="profile-shell" aria-labelledby="page-title">
            <p class="profile-eyebrow">YOUR TRADESPHERE</p>
            <h1 id="page-title">My profile</h1>
            <p id="profile-status" role="status">Loading your profile…</p>
            <noscript><p>Enable JavaScript to view your profile. <a href="/login">Log in</a></p></noscript>
            <div id="profile-content" class="profile-grid" hidden>
                <aside class="profile-summary">
                    <div id="profile-avatar" class="profile-avatar" aria-hidden="true"></div>
                    <h2 id="profile-heading"></h2>
                    <p id="profile-handle" style="overflow-wrap: anywhere"></p>
                    <p class="profile-member">TradeSphere member</p>
                    <div class="profile-email"><span>Account email · Only visible to you</span><p id="profile-email"></p></div>
                    <a class="profile-community" href="{{ url('community') }}">Explore the community &rarr;</a>
                    <button id="profile-signout" type="button" class="profile-logout">Log out</button>
                </aside>
                <form id="profile-form" class="profile-editor">
                    <h2>Make yourself known</h2>
                    <p class="profile-intro" id="profile-note">Your username, display name, bio and trading interests are visible to other signed-in members. Display names do not have to be unique.</p>
                    <div class="auth-field"><label for="profile-username">Username</label><input id="profile-username" autocomplete="username" maxlength="50" required aria-describedby="profile-username-note" autocapitalize="none" spellcheck="false"><p id="profile-username-note" class="profile-intro"></p></div>
                    <div class="auth-field"><label for="profile-name">Display name</label><input id="profile-name" autocomplete="nickname" maxlength="255" required></div>
                    <div class="auth-field"><label for="profile-bio">About you</label><textarea id="profile-bio" rows="4" maxlength="2000" placeholder="Tell the community a little about yourself…" aria-describedby="profile-note"></textarea></div>
                    <div class="auth-field"><label for="profile-interests">Trading interests</label><textarea id="profile-interests" rows="2" maxlength="1000" placeholder="For example: forex, stocks, technical analysis"></textarea></div>
                    <button id="profile-save" type="submit" disabled>Save changes</button>
                </form>
            </div>
        </section>
    </main>

<footer class="site-footer">
  <div class="footer-top">
    <div class="footer-brand">
      <div class="logo"></div>
      <p>Connecting traders through ideas, questions, and conversation.</p>
    </div>

    <div class="footer-links">
      <h4>Explore</h4>
      <a href="{{ url('home') }}">Home</a>
      <a href="{{ url('community') }}">Community</a>
      <a href="{{ url('learn-to-trade') }}">Learn to Trade</a>
      <a href="{{ url('about-us') }}">About us</a>
    </div>

    <div class="footer-links">
      <h4>Support</h4>
      <a href="#">Help centre</a>
      <a href="#">Contact us</a>
      <a href="#">FAQ</a>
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

