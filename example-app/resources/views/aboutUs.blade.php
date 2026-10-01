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
</head>
<body>

<nav class="navbar">
    <div class="navbar-brand">
        <a href="{{ url('/') }}">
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

<div class="QuoteAboutUs">

<h1>One trade means&nbsp;<span class="underline">nothing.</span></h1>
<h1>Consistency means&nbsp;<span class="underline">everything</span></h1></br>

</div>

<div class="ShortIntroAboutUs">

    <h3> WHERE IT STARTED</h3>
    <h2>WE STARTED EXACTLY </BR> WHERE YOU DID.</h2>

    <div class="textContainerShort">
    <p> 
    Learning to trade takes time, patience, and experience. We started TradeSphere because we’ve been through that process ourselves, and we wanted to make it easier for others to navigate.
    Our goal isn’t to shorten the journey, but to offer a place where you can ask questions, share perspectives, and learn alongside others who understand the challenges.
    Whether you’re just starting out or have been trading for years, you’re welcome here. Everyone follows their own path, but you don’t have to figure everything out alone.

    </p>
    </div>

    <img src="{{ asset('pictures/AboutUS1.jpg') }}" alt="About Us1">

</div>

<section class="StoryAboutUs">
    <img src="{{ asset('pictures/AboutUS2.png') }}" alt="About Us2">
    <div class="StoryAboutUs-box">
        <h2>
        "We created TradeSphere to bring traders together. Share your experiences, discuss market developments, and connect with people who share your interest in trading."
        </h2>
    </div>
</section>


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
