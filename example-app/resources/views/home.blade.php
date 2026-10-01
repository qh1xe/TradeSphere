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

 
<div class="hero-wrap">
  <div class="hero">
    <div class="hero-slides">
      <div class="hero-slide active" style="background-image:url('{{ asset('pictures/hero-1.png') }}')"></div>
      <div class="hero-slide" style="background-image:url('{{ asset('pictures/hero-2.jpg') }}')"></div>
      <div class="hero-slide" style="background-image:url('{{ asset('pictures/hero-1.png') }}')"></div>
      <div class="hero-slide" style="background-image:url('{{ asset('pictures/hero-4.jpg') }}')"></div>
    </div>
    <div class="hero-overlay"></div>
    <div class="hero-box">
        <div class="hero-content">
        <h1>Patience is a position too.</h1>
        <p>Discuss the markets, share your perspective, and connect with a community of traders.</p>
        </div>
    </div>

  </div>
</div>

<section class="Introduction">
  <div class="intro-content">
  <h2>Who we are</h2>
  <p>We are a group of traders who want to help people get into trading. We want to help new traders with their journey to become advanced and succesfull traders. Our goal is to make your journey easier, not shorter. Trading takes time, and we want to make that time easier for you. </br>
</p>
<a href="{{ url('about-us') }}"><span class="underline" >more about us -></span></a>
  </div>
  <img class="intro-image" src="{{ asset('pictures/intro.jpg') }}" alt="About Us">
</section>
 
<section class="offer">
  <h2>What we offer</h2>
  <div class="offer-grid">
    <div class="offer-card">A community to share ideas and ask questions.</div>
    <div class="offer-card">Conversations with traders at every experience level.</div>
  </div>
 

<section class="offers">
  <h2>Our community</h2>
  <p>
    At TradeSphere we dont only aim to help you grow as a trader, but also want to build a helpful and fun community full of traders!
    Everyone is welcome wether you just started trading or have been doing it for years. In our community everyone and anyone is welcome to join.
    Its an open space where you can ask any question relating to trading, showing your trades and sharing your thoughts on things that effect the market.

  </br>
</p>
  <a href="{{ url('community') }}"><span class="underline" >community page-></span></a>
  
</section>

<section class="offers">
  <h2>Our learning courses </h2>
  <p>
    We have created a learning platfom to make new traders learning journey a lot easier.
    Our trusted traders have curated a learning course that new traders can use to learn the basics of trading. They also share other resources 
    that they have used in their learning journey that they know is trustworthy. And thats something that is very important to us.
    

  </br>
</p>
  <a href="{{ url('learn-to-trade') }}"><span class="underline" >Our learning page-></span></a>
  
</section>





 


</section>

<script>
  // Hero slideshow
  const slides = document.querySelectorAll('.hero-slide');
  let currentSlide = 0;
  if (slides.length > 1) {
    setInterval(() => {
      slides[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add('active');
    }, 4000);
  }
</script>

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
