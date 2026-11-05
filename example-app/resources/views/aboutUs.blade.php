<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>About us | TradeSphere</title>
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('about.css') }}">
</head>
<body class="about-page">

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
        <li><a class="active" aria-current="page" href="{{ url('about-us') }}">About Us</a></li>
        <li><a data-account-link href="{{ url('login-register') }}">Login/Register</a></li>
    </ul>

</nav>

<main class="about-main">
  <header class="about-hero" aria-labelledby="about-title">
    <p class="about-eyebrow">THE STORY BEHIND TRADESPHERE</p>
    <h1 id="about-title">One trade means <em>nothing.</em><br>Consistency means <em>everything</em></h1>
    <div class="about-hero-bottom"><span>Our perspective. Our purpose.</span><a href="#our-story">Discover our story <span aria-hidden="true">↓</span></a></div>
  </header>

  <section class="about-origin about-container" id="our-story" aria-labelledby="about-origin-title">
    <div class="about-origin-visual">
      <img src="{{ asset('pictures/AboutUS1.jpg') }}" alt="A trading workspace with market charts" loading="lazy">
      <span class="about-image-label">Every journey starts somewhere.</span>
    </div>
    <div class="about-origin-copy">
      <p class="about-eyebrow">01 / WHERE IT STARTED</p>
      <h2 id="about-origin-title">We started exactly<br>where you did.</h2>
      <p>Learning to trade takes time, patience, and experience. We started TradeSphere because we’ve been through that process ourselves, and we wanted to make it easier for others to navigate.</p>
      <p>Our goal isn’t to shorten the journey, but to offer a place where you can ask questions, share perspectives, and learn alongside others who understand the challenges.</p>
      <p>Whether you’re just starting out or have been trading for years, you’re welcome here. Everyone follows their own path, but you don’t have to figure everything out alone.</p>
    </div>
  </section>

  <section class="about-purpose" aria-labelledby="about-purpose-title">
    <div class="about-container about-purpose-grid">
      <div class="about-purpose-copy">
        <p class="about-eyebrow">02 / WHY WE’RE HERE</p>
        <h2 id="about-purpose-title">A shared interest.<br>A place to connect.</h2>
        <blockquote>“We created TradeSphere to bring traders together. Share your experiences, discuss market developments, and connect with people who share your interest in trading.”</blockquote>
        <a class="about-button" href="{{ url('community') }}">Find your community <span aria-hidden="true">↗</span></a>
      </div>
      <img src="{{ asset('pictures/AboutUS2.png') }}" alt="A view of the financial markets" loading="lazy">
    </div>
  </section>
  <section class="about-next about-container" aria-labelledby="about-next-title">
    <p class="about-eyebrow">YOUR NEXT CHAPTER</p>
    <h2 id="about-next-title">You don’t have to figure it out alone.</h2>
    <div class="about-next-links"><a href="{{ url('learn-to-trade') }}">Explore the learning platform <span aria-hidden="true">↗</span></a><a href="{{ route('contact') }}">Get in touch <span aria-hidden="true">↗</span></a></div>
  </section>
</main>

<!-- Footer -->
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
