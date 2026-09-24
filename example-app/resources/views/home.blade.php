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
</head>
<body>

<nav class="navbar">
    <div class="navbar-brand">
        <a href="{{ url('home') }}">MyLogo</a>
    </div>

    <ul class="navbar-links">
        <li><a href="{{ url('home') }}">Home</a></li>
        <li><a href="{{ url('community') }}">Community</a></li>
        <li><a href="{{ url('learn-to-trade') }}">Learn to Trade</a></li>
        <li><a href="{{ url('about-us') }}">About Us</a></li>
        <li><a href="{{ url('login-register') }}">Login/Register</a></li>
    </ul>

</nav>

 
<div class="hero-wrap">
  <div class="hero">
    <div class="hero-slides">
      <div class="hero-slide active" style="background-image:url('{{ asset('pictures/hero-1.png') }}')"></div>
      <div class="hero-slide" style="background-image:url('{{ asset('pictures/hero-2.jpg') }}')"></div>
      <div class="hero-slide" style="background-image:url('{{ asset('pictures/hero-3.jpg') }}')"></div>
      <div class="hero-slide" style="background-image:url('{{ asset('pictures/hero-4.jpg') }}')"></div>
    </div>
    <div class="hero-overlay"></div>
    <div class="hero-box">
        <div class="hero-content">
        <h1>Patience is a position too.</h1>
        <p>Get updated on the latest trading news, learn the basics, and join a community of traders.</p>
        </div>
    </div>

  </div>
</div>

<section class="Introduction">
  <h2>Who were are</h2>
  <p>We are a group of traders who want to help people get into trading. We want to help new traders with their journey to become advanced and succesfull traders. Our goal is to make your journey easier, not shorter. Trading takes time, and we want to make that time easier for you. </br>
    <a href="{{ url('about-us') }}"><span class="underline" >more about us -></span></a>
</p>
  <img class="intro-image" src="{{ asset('pictures/intro.jpg') }}" alt="About Us">
</section>
 
<section class="offer">
  <h2>What we offer</h2>
  <div class="offer-grid">
    <div class="offer-card">Live charts and market data, updated in real time.</div>
    <div class="offer-card">Guides and lessons for traders at every level.</div>
    <div class="offer-card">A community to share ideas and ask questions.</div>
  </div>
 
  <div class="image-grid">
    <img src="{{ asset('pictures/offer-1.jpg') }}" alt="Live charts and market data">
    <img src="{{ asset('pictures/offer-2.jpg') }}" alt="Guides and lessons for traders">
    <img src="{{ asset('pictures/offer-3.jpg') }}" alt="Trading community">
  </div>
</section>

<section class="Introduction">
  <h2>Our community</h2>
  <p>
    At TradeSphere we dont only aim to help you grow as a trader, but also want to build a helpful and fun community full of traders!
    Everyone is welcome wether you just started trading or have been doing it for years. In our community everyone and anyone is welcome to join.
    Its an open space where you can ask any question relating to trading, showing your trades and sharing your thoughts on things that effect the market.

  </br>
    <a href="{{ url('community') }}"><span class="underline" >community page-></span></a>
</p>
  
</section>



 


<script>
  const overlay = document.getElementById('modalOverlay');
  const openBtn = document.getElementById('openModalBtn');
  const closeBtn = document.getElementById('closeModalBtn');
 
  openBtn.addEventListener('click', () => overlay.classList.add('open'));
  closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') overlay.classList.remove('open');
  });
 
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

<footer class="site-footer">
  <div class="footer-top">
    <div class="footer-brand">
      <div class="logo"></div>
      <p>Helping new traders find their way, one lesson at a time.</p>
    </div>

    <div class="footer-links">
      <h4>Explore</h4>
      <a href="#">Home</a>
      <a href="#">Community</a>
      <a href="#">Learn to Trade</a>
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