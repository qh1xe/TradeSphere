<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $register ? 'Register' : 'Log in' }} | TradeSphere</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="stylesheet" href="{{ asset('auth.css') }}">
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
        <section class="auth-card" aria-labelledby="auth-title">
            <h1 id="auth-title">{{ $register ? 'Register' : 'Log in' }}</h1>
            <form id="auth-form" data-mode="{{ $register ? 'register' : 'login' }}" aria-describedby="auth-note">
                @if ($register)
                <div class="auth-field">
                    <label for="name">Your name<span aria-hidden="true">*</span></label>
                    <input id="name" type="text" autocomplete="name" maxlength="255" required>
                </div>
                @endif
                <div class="auth-field">
                    <label for="email">Email address<span aria-hidden="true">*</span></label>
                    <input id="email" type="email" autocomplete="email" maxlength="320" aria-describedby="email-error" required>
                    <p id="email-error" class="auth-field-error" role="alert" hidden></p>
                </div>
                @if ($register)
                    <div class="auth-field">
                        <label for="phone">Phone<span aria-hidden="true">*</span></label>
                        <input id="phone" type="tel" autocomplete="tel" maxlength="30" required>
                    </div>
                @endif
                <div class="auth-field auth-password">
                    <label for="password">Password<span aria-hidden="true">*</span></label>
                    <input id="password" type="password" autocomplete="{{ $register ? 'new-password' : 'current-password' }}" @if ($register) minlength="8" @endif required>
                </div>
                @unless ($register)
                    <p class="auth-switch">Don't have an account? <a href="{{ route('register') }}">Sign up.</a></p>
                @endunless
                <button type="submit" id="auth-submit" disabled>{{ $register ? 'Register' : 'Log in' }}</button>
                @if ($register)
                    <p class="auth-switch auth-switch-bottom">Already have an account? <a href="{{ route('login') }}">Log in.</a></p>
                @endif
                <p class="auth-note" id="auth-note">{{ $register ? 'All fields are required. Use at least 8 characters for your password.' : 'Enter your email address and password.' }}</p>
                <noscript><p>Enable JavaScript to sign in or create an account.</p></noscript>
            </form>
            <p class="auth-status" id="auth-status" role="status" hidden></p>
            <div id="auth-session" hidden>
                <p>You are signed in as <strong id="auth-user-email"></strong>.</p>
                <p><a href="{{ route('profile') }}">View your profile &rarr;</a></p>
                <p><a href="{{ url('community') }}">Continue to the community &rarr;</a></p>
                <button type="button" id="auth-signout">Log out</button>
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
