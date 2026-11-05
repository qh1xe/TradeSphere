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
</head>
<body>

<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('home') }}">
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

 
<main class="learning-shell">
<a href="{{ route('course.library') }}">&larr; All courses</a>
<p class="learn-eyebrow">TradeSphere learning</p>
<h1>{{ $course['title'] }}</h1>
<p>{{ $course['description'] }}</p>
<div class="course-toolbar">
    <p id="course-status" role="status">Ready to start</p>
    <button class="learning-action" id="start-course" type="button">Start course</button>
</div>
<p id="save-status">Progress is saved in this browser, on this device. The course requires an internet connection.</p>
<div id="course-player" hidden data-course-url="{{ asset('courses/'.$courseId.'/index.html') }}" data-course-id="{{ $courseId }}" data-course-title="{{ $course['title'] }}" data-launch-data="{{ $course['launch_data'] }}"></div>
<noscript>Enable JavaScript to start the course and save your progress.</noscript>
<p>These lessons are educational and do not provide investment recommendations.</p>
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
