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
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('terminal.css') }}">
    @include('partials.theme')
</head>
<body class="auth-page terminal-page platform-auth">
@include('partials.terminal-nav')

    <main>
        <div class="platform-auth-shell">
            <aside class="platform-auth-intro" aria-labelledby="auth-intro-title">
                <p class="platform-label">TradeSphere community</p>
                <h2 id="auth-intro-title">Build your trading skills with other traders.</h2>
                <p>Sign in to pick up where you left off and take part in the community.</p>
                <ul><li>Save and resume course progress</li><li>Ask questions and share trade reviews</li><li>Connect with trusted traders</li></ul>
            </aside>
        <section class="auth-card" aria-labelledby="auth-title">
            <nav class="platform-auth-tabs" aria-label="Account access">
                <a href="{{ route('login') }}" @unless($register) aria-current="page" @endunless>Sign in</a>
                <a href="{{ route('register') }}" @if($register) aria-current="page" @endif>Create account</a>
            </nav>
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
                        <label for="country">Your country<span aria-hidden="true">*</span></label>
                        <select id="country" autocomplete="country" required><option value="">Select your country</option></select>
                    </div>
                    <div class="auth-field">
                        <label for="phone">Phone<span aria-hidden="true">*</span></label>
                        <input id="phone" type="tel" autocomplete="tel" maxlength="30" required aria-describedby="phone-help">
                        <p id="phone-help" class="auth-note">Use a number from your selected country that can receive SMS. After confirming your email, verify your phone from your profile.</p>
                    </div>
                @endif
                <div class="auth-field auth-password">
                    <label for="password">Password<span aria-hidden="true">*</span></label>
                    <input id="password" type="password" autocomplete="{{ $register ? 'new-password' : 'current-password' }}" @if ($register) minlength="8" @endif required>
                </div>
                @unless ($register)
                    <p class="auth-switch"><a href="{{ route('password.request') }}">Forgot your password?</a></p>
                    <p class="auth-switch">Don't have an account? <a href="{{ route('register') }}">Sign up.</a></p>
                @endunless
                <button type="submit" id="auth-submit" disabled>{{ $register ? 'Register' : 'Log in' }}</button>
                @if ($register)
                    <p class="auth-switch auth-switch-bottom">Already have an account? <a href="{{ route('login') }}">Log in.</a></p>
                @endif
                <p class="auth-note" id="auth-note">{{ $register ? 'All fields are required. Use at least 8 characters for your password.' : 'Enter your email address and password.' }}</p>
                <p class="auth-divider">or</p>
                <button type="button" id="auth-google" class="auth-google" disabled>
                    <svg class="auth-google-icon" width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                        <path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.18v5.14h6.62c3.87-3.56 6.07-8.81 6.07-14.82Z"/>
                        <path fill="#34A853" d="M24 44c5.51 0 10.13-1.83 13.51-4.96l-6.62-5.14c-1.83 1.23-4.17 1.98-6.89 1.98-5.32 0-9.84-3.59-11.46-8.43H5.71v5.3A20 20 0 0 0 24 44Z"/>
                        <path fill="#FBBC05" d="M12.54 27.45A12 12 0 0 1 11.91 24c0-1.2.22-2.36.63-3.45v-5.3H5.71A20 20 0 0 0 4 24c0 3.22.77 6.27 2.13 8.97l6.41-5.52Z"/>
                        <path fill="#EA4335" d="M24 12.12c3 0 5.67 1.03 7.8 3.05l5.85-5.85C34.1 6.1 29.51 4 24 4A20 20 0 0 0 5.71 15.25l6.83 5.3c1.62-4.84 6.14-8.43 11.46-8.43Z"/>
                    </svg>
                    <span>Continue with Google</span>
                </button>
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
    </div>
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
