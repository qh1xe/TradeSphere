<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>TradeSphere</title>
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('home-hero.css') }}">
</head>
<body class="home-page">

<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('home') }}">
            <img src="{{ asset('pictures/tradesphere-logo-dark.svg') }}" alt="TradeSphere" class="navbar-logo">
        </a>
    </div>
 
    <ul class="navbar-links">
        <li><a class="active" aria-current="page" href="{{ url('home') }}">Home</a></li>
        <li><a href="{{ url('community') }}">Community</a></li>
        <li><a href="{{ url('learn-to-trade') }}">Learn to Trade</a></li>
        <li><a href="{{ url('about-us') }}">About Us</a></li>
        <li><a data-account-link href="{{ url('login-register') }}">Login/Register</a></li>
    </ul>
</nav>

 
<div class="home-quote-wrap">
  <section class="home-quote" aria-labelledby="home-quote-title">
    <div class="home-quote-orbit" aria-hidden="true"></div>
    <div class="home-quote-content">
      <p class="home-quote-eyebrow">A shared perspective on trading</p>
      <h1 id="home-quote-title">Patience is a<br><em>position too.</em></h1>
      <p class="home-quote-description">Take a breath. Find your perspective. Connect with a community of traders learning together.</p>
      <a class="home-quote-link" href="{{ url('community') }}">Explore the community <span aria-hidden="true">↗</span></a>
    </div>
    <div class="home-quote-bottom" aria-hidden="true"><span>TradeSphere / Learn. Share. Grow.</span><span>Take your time. ↓</span></div>
  </section>
</div>

<nav class="home-bridge-bar" aria-label="Explore TradeSphere">
  <div class="home-bridge-inner">
    <p>Your next step starts here.</p>
    <a href="{{ url('community') }}">Join the conversation <span aria-hidden="true">↗</span></a>
    <a href="{{ url('learn-to-trade') }}">Learn the basics <span aria-hidden="true">↗</span></a>
  </div>
</nav>

<main class="home-main">
  <section class="home-about home-container" aria-labelledby="home-about-title">
    <div class="home-about-visual">
      <img src="{{ asset('pictures/intro.jpg') }}" alt="A workspace for studying the markets" loading="lazy">
      <p class="home-image-caption">A place to learn. People to learn with.</p>
    </div>
    <div class="home-about-copy">
      <p class="home-kicker">01 / Who we are</p>
      <h2 id="home-about-title">Your journey.<br>Our shared perspective.</h2>
      <p>We’re a group of traders helping people find their feet in the markets. From your first question to your next breakthrough, there’s room for you here.</p>
      <p>Our goal is to make your journey easier, not shorter. Trading takes time. We believe that time is better spent learning together.</p>
      <a class="home-text-link" href="{{ url('about-us') }}">Get to know TradeSphere <span aria-hidden="true">↗</span></a>
    </div>
  </section>

  <section class="home-offer home-container" aria-labelledby="home-offer-title">
    <div class="home-section-heading">
      <p class="home-kicker">What we offer</p>
      <h2 id="home-offer-title">Two ways to move forward.</h2>
      <p>Build your understanding, then bring your perspective to the conversation.</p>
    </div>
    <div class="home-offer-grid">
      <a class="home-offer-item" href="{{ url('community') }}"><span class="home-offer-number">01</span><div><h3>A community to grow with</h3><p>Share ideas, ask questions, and talk with traders at every experience level.</p></div><span aria-hidden="true">↗</span></a>
      <a class="home-offer-item" href="{{ url('learn-to-trade') }}"><span class="home-offer-number">02</span><div><h3>Knowledge to build on</h3><p>Explore the basics through courses and resources curated by our trusted traders.</p></div><span aria-hidden="true">↗</span></a>
    </div>
  </section>

  <section class="home-community" aria-labelledby="home-community-title">
    <div class="home-container home-community-grid">
      <div class="home-community-copy">
        <p class="home-kicker">02 / Our community</p>
        <h2 id="home-community-title">The markets move.<br>The conversation keeps going.</h2>
        <p>A space for your questions, your trades, and the things you’re noticing in the markets. Everyone is welcome, whether you’re just starting out or have years of experience.</p>
        <a class="home-button" href="{{ url('community') }}">Explore the community <span aria-hidden="true">↗</span></a>
      </div>
      <div class="home-community-topics" aria-label="Ways to take part">
        <div><span>01</span><h3>Ask a question</h3><p>Bring something you’re working through.</p></div>
        <div><span>02</span><h3>Share your perspective</h3><p>Talk about a trade, an idea, or a lesson learned.</p></div>
        <div><span>03</span><h3>Find your people</h3><p>Connect with others who share your curiosity.</p></div>
      </div>
    </div>
  </section>

  <section class="home-learning home-container" aria-labelledby="home-learning-title">
    <div class="home-learning-copy">
      <p class="home-kicker">03 / Our learning courses</p>
      <h2 id="home-learning-title">Start with the basics.<br>Keep your curiosity.</h2>
      <p>Make sense of trading, one step at a time. Our trusted traders have curated courses to help new traders build their foundations, alongside resources they’ve used in their own learning journeys.</p>
      <a class="home-text-link" href="{{ url('learn-to-trade') }}">Explore the learning platform <span aria-hidden="true">↗</span></a>
    </div>
    <div class="home-learning-visual">
      <img src="{{ asset('pictures/offer-2.jpg') }}" alt="Learning about trading and the financial markets" loading="lazy">
      <div class="home-learning-note"><span>Keep building</span><strong>One idea at a time.</strong></div>
    </div>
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
