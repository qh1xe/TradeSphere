<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>Learn to Trade | TradeSphere</title>
    <link rel="stylesheet" href="{{ asset('learning.css') }}">
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
</head>
<body class="learn-intro-page">

<nav class="navbar">
    <div class="navbar-brand">
        <a href="{{ url('home') }}">
            <img src="{{ asset('pictures/tradesphere-logo.svg') }}" alt="TradeSphere" class="navbar-logo">
        </a>
    </div>

    <ul class="navbar-links">
        <li><a href="{{ url('home') }}">Home</a></li>
        <li><a href="{{ url('community') }}">Community</a></li>
        <li><a class="active" aria-current="page" href="{{ url('learn-to-trade') }}">Learn to Trade</a></li>
        <li><a href="{{ url('about-us') }}">About Us</a></li>
        <li><a data-account-link href="{{ url('login-register') }}">Login/Register</a></li>
    </ul>
</nav>






<main class="learning-shell learn-intro">
    <header class="learn-intro-hero">
        <p class="learn-eyebrow">TradeSphere learning</p>
        <h1>Learn to trade</h1>
        <p class="learn-intro-lead">Build your knowledge. Find your own pace.</p>
        <p>New to trading? Start with the foundations. Get familiar with financial markets, explore how charts work, and discover why managing risk belongs in every trading plan.</p>
        <a class="learning-action" href="{{ route('courses') }}">Go to the learning platform <span aria-hidden="true">&rarr;</span></a>
    </header>

    <section class="learn-approach" aria-labelledby="learn-purpose-title">
        <div>
            <p class="learn-eyebrow">Our goal</p>
            <h2 id="learn-purpose-title">Why we started TradeSphere</h2>
        </div>
        <p>
          We at TradeSphere have created a learning platform so we can make your journey of learning to trade easier.
          Our goal is to not shorten the learning process, but to make it easier. We have gone thru the struggles with wasting our time following
          guides that ended up not being trustworthy at all. And we want to make sure you dont go thru that aswell
        </p>
    </section>

    <section class="learn-topics" aria-labelledby="learn-topics-title">
        <p class="learn-eyebrow">Start with the essentials</p>
        <h2 id="learn-topics-title">What you will learn</h2>
        <div class="learn-topic-grid">
            <article class="learn-topic-card">
                <span class="learn-topic-number" aria-hidden="true">01</span>
                <h3>Trading basics</h3>
                <p>Get to know the language of trading, different types of markets, and how buying and selling work.</p>
            </article>
            <article class="learn-topic-card">
                <span class="learn-topic-number" aria-hidden="true">02</span>
                <h3>Understanding charts</h3>
                <p>Explore price charts, candlesticks, and trends so you can start making sense of market movements.</p>
            </article>
            <article class="learn-topic-card">
                <span class="learn-topic-number" aria-hidden="true">03</span>
                <h3>Risk and planning</h3>
                <p>Learn about risk, trading plans, and the role of discipline before putting your knowledge into practice.</p>
            </article>
        </div>
    </section>

    <section class="learn-approach" aria-labelledby="learn-approach-title">
        <div>
            <p class="learn-eyebrow">One step at a time</p>
            <h2 id="learn-approach-title">Learn at your own pace</h2>
        </div>
        <p>Work through short lessons, check your understanding with knowledge checks, and revisit topics whenever you need a refresher. You do not need any previous trading experience to get started.</p>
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
