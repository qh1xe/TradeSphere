<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>FAQ | TradeSphere</title>
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('faq.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
</head>
<body class="faq-page">

<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('/') }}">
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

<main class="faq-shell">
  <header class="faq-heading">
    <p class="faq-eyebrow">A LITTLE CLARITY</p>
    <h1>Frequently asked questions</h1>
    <p>Questions about TradeSphere? Start here.</p>
    <p class="faq-placeholder-note">Placeholder content — these questions and answers will be updated soon.</p>
  </header>
  <section class="faq-questions" aria-labelledby="faq-questions-title">
    <h2 id="faq-questions-title">Your questions, answered</h2>
    @foreach (['How do I get started with TradeSphere?', 'Where can I find the trading courses?', 'How do I update my profile?', 'How can I join a community conversation?', 'Where can I get more help?'] as $question)
    <details class="faq-item">
      <summary>{{ $question }}</summary>
      <p>This is a placeholder answer. More information about this topic will be added here soon.</p>
    </details>
    @endforeach
  </section>
  <aside class="faq-contact">
    <div><h2>Still have a question?</h2><p>We would love to hear from you.</p></div>
    <a href="{{ route('contact') }}">Contact us &rarr;</a>
  </aside>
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
