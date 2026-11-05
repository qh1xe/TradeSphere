<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>All courses | TradeSphere</title>
    <link rel="stylesheet" href="{{ asset('learning.css') }}">
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('course-library-layout.css') }}">
</head>
<body class="learn-intro-page course-library-page">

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






<main class="learning-shell learn-intro" data-course-library>
<a class="library-back-link" href="{{ url('learn-to-trade') }}">&larr; Back to Learn to Trade</a>
<header class="learn-intro-hero">
<div class="library-hero-copy">
<p class="learn-eyebrow">TradeSphere learning</p><h1>All courses</h1>
<p class="learn-intro-lead">Your next step starts here.</p>
<p>Explore our courses and learn at your own pace.</p>
<a class="library-browse-link" href="#library-title">Find your next course <span aria-hidden="true">&darr;</span></a>
</div>
<div class="library-hero-note">
<span class="library-course-count">{{ count(config('courses')) }}</span>
<p>Courses to explore</p>
<span>One step at a time. At your own pace.</span>
</div>
</header>
<section aria-labelledby="library-title"><h2 id="library-title">Explore the courses</h2>
<div class="course-catalog-grid">
@foreach(config('courses') as $courseId => $course)
<article class="learn-topic-card" data-library-course="{{ $courseId }}">
<div class="library-card-top"><span class="library-card-number" aria-hidden="true">{{ str_pad($loop->iteration, 2, '0', STR_PAD_LEFT) }}</span><span class="library-card-format">Self-paced</span></div>
<p class="learn-eyebrow">Self-paced course</p><h3>{{ $course['title'] }}</h3>
<p>{{ $course['description'] }}</p>
<a class="learning-action" data-course-action href="{{ route('course.show', ['courseId' => $courseId]) }}">Explore course &rarr;</a>
</article>
@endforeach
</div>
</section>
<aside class="library-community-help" aria-labelledby="library-community-title">
<div>
<p class="learn-eyebrow">Learn together</p>
<h2 id="library-community-title">Having trouble?</h2>
<p>Ask away in the community. Share your questions and learn alongside other traders.</p>
</div>
<a class="learning-action" href="{{ url('community') }}">Ask the community <span aria-hidden="true">&rarr;</span></a>
</aside>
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
