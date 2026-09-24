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
        <a href="{{ url('/') }}">MyLogo</a>
    </div>

     <ul class="navbar-links">
        <li><a href="{{ url('home') }}">Home</a></li>
        <li><a href="{{ url('community') }}">Community</a></li>
        <li><a href="{{ url('learn-to-trade') }}">Learn to Trade</a></li>
        <li><a href="{{ url('about-us') }}">About Us</a></li>
        <li><a href="{{ url('login-register') }}">Login/Register</a></li>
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
    Trading has gotten very popular over the years. People see all the succes stories and think they can achieve the same in a short amount of time.</br>
    Although it isnt as glamorous as they think it is. It is way harder to learn and it takes a lot of time and research. We as TradeSphere are here to help you find trustworthy
    recourses and guides so you can take the easy way intro trading. We are prepared to help you allong the way and give you the best learning advice.
    </p>
    </div>

    <img src="{{ asset('pictures/AboutUS1.jpg') }}" alt="About Us1">

</div>

<section class="StoryAboutUs">
    <img src="{{ asset('pictures/AboutUS2.png') }}" alt="About Us2">
    <div class="StoryAboutUs-box">
        <h2>
        "We at TradeSphere have been trading for some time now, and we have noticed that there are a lot of untrustworthy sources that actually make learning to trade harder than it should be.
        Thats why we have made sure we share and make usefull courses and sources so its easier for you to learn. </br> It wont cut the learning time in half, but it will make sure you
        dont spend more time than necessary to learn the ins and outs of trading."
        </h2>
    </div>
</section>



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