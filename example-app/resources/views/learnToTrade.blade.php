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
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('learn-intro-layout.css') }}">
</head>
<body class="learn-intro-page">

<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('home') }}">
            <img src="{{ asset('pictures/tradesphere-logo-dark.svg') }}" alt="TradeSphere" class="navbar-logo">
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
        <p>Start Trading Basics for Complete Beginners. Learn what trading is, how candlesticks work, and how to read your first price chart with examples from stocks and crypto.</p>
        <a class="learning-action" href="{{ route('course.library') }}">Browse all courses &rarr;</a>
        <a class="learning-action" data-beginner-course href="{{ route('courses') }}">Start the beginner course <span aria-hidden="true">&rarr;</span></a>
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
                <h3>Read your first chart</h3>
                <p>Understand bullish and bearish movements, practise reading a chart, and check what you have learned.</p>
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
    <section class="learn-topics" aria-labelledby="available-courses-title">
        <p class="learn-eyebrow">Your course library</p>
        <h2 id="available-courses-title"><a class="course-library-heading-link" href="{{ route('course.library') }}">Available courses <span aria-hidden="true">&rarr;</span></a></h2>
        <p class="course-library-hint" id="course-library-hint">Scroll sideways to explore all courses &rarr;</p>
        <div class="learn-topic-grid course-library-track" tabindex="0" role="region" aria-labelledby="available-courses-title" aria-describedby="course-library-hint">
            @foreach(config('courses') as $courseId => $course)
            <article class="learn-topic-card">
                <h3>{{ $course['title'] }}</h3>
                <p>{{ $course['description'] }}</p>
                <a class="learning-action" href="{{ route('course.show', ['courseId' => $courseId]) }}">Open course &rarr;</a>
            </article>
            @endforeach
            @for($upcoming = 1; $upcoming <= 3; $upcoming++)
            <article class="learn-topic-card course-upcoming">
                <span class="course-coming-status">In the works</span>
                <h3>More to learn, coming soon</h3>
                <p>We are putting together another course to help you take your trading knowledge further. Stay tuned.</p>
                <span class="course-coming-footer">Coming soon</span>
            </article>
            @endfor
        </div>
    </section>
</main>
<script src="{{ asset('course-intro.js') }}" defer></script>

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
