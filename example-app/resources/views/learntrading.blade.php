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
<body>

<nav class="navbar">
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
        <li><a data-account-link href="{{ url('login-register') }}">Login/Register</a></li>
    </ul>
</nav>

 
<main class="learning-shell">
<h1>Build your knowledge. One lesson at a time.</h1>
<p id="progress-label" aria-live="polite"></p><progress id="course-progress" max="12" value="0" aria-labelledby="progress-label"></progress>
<p id="save-status">Progress is saved in this browser.</p>
<div id="course-list"></div>
<noscript>Enable JavaScript to view the lessons and knowledge checks.</noscript>
<p>These lessons are educational and do not provide investment recommendations.</p>
</main>
<dialog id="lesson-dialog" aria-labelledby="lesson-title">
<button id="close-lesson" type="button" aria-label="Close lesson">Close &times;</button>
<h2 id="lesson-title"></h2><p id="lesson-content"></p>
<form id="lesson-quiz"><fieldset><legend id="quiz-question"></legend><div id="quiz-options"></div></fieldset>
<p id="quiz-feedback" role="status"></p><button class="learning-action" type="submit">Check answer</button></form>
</dialog>
<script src="{{ asset('learning.js') }}" defer></script>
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
