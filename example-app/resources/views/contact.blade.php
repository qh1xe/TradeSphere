<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>Contact us | TradeSphere</title>
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('contact.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
</head>
<body>

<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('/') }}">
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

<main class="contact-shell">
  <header class="contact-heading">
    <p class="contact-eyebrow">LET’S TALK</p>
    <h1 id="contact-title">Good conversations<br>start with <em>hello.</em></h1>
    <p>A question, an idea, or a little feedback. We’re here to listen.</p>
  </header>
  <div class="contact-grid">
    <aside class="contact-details" aria-labelledby="contact-details-title">
      <p class="contact-eyebrow">GET IN TOUCH</p>
      <h2 id="contact-details-title">There’s room for<br>your perspective.</h2>
      <p>Ask about the platform, suggest a course, or tell us how we can make TradeSphere better.</p>
      <div class="contact-direct"><span>Prefer email?</span><a href="mailto:tradesphere@info.com">tradesphere@info.com ↗</a></div>
      <div class="contact-community"><h3>Looking for trading conversations?</h3><p>Bring your market questions to the community and learn with other traders.</p><a href="{{ url('community') }}">Explore the community ↗</a></div>
    </aside>
    <section class="contact-form-card" aria-labelledby="contact-form-title">
      <p class="contact-eyebrow">YOUR MESSAGE</p>
      <h2 id="contact-form-title">What’s on your mind?</h2>
      @if (session('contact_sent'))
        <p class="contact-success" role="status">Thanks for reaching out. Your message has been sent to our team.</p>
      @endif
      @if ($errors->any())
        <div class="contact-errors" role="alert"><p>Please check your message:</p><ul>@foreach ($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul></div>
      @endif
      <form method="POST" action="{{ route('contact.send') }}">
        @csrf
        <div class="contact-fields">
          <div><label for="contact-name">Your name</label><input id="contact-name" name="name" value="{{ old('name') }}" autocomplete="name" maxlength="100" required></div>
          <div><label for="contact-email">Email address</label><input id="contact-email" name="email" type="email" value="{{ old('email') }}" autocomplete="email" maxlength="254" required></div>
        </div>
        <label for="contact-topic">What’s it about?</label>
        <select id="contact-topic" name="topic" required>
          <option value="">Choose a topic</option>
          @foreach (['General question', 'Platform support', 'Course suggestion', 'Feedback', 'Other'] as $topic)
            <option value="{{ $topic }}" @selected(old('topic') === $topic)>{{ $topic }}</option>
          @endforeach
        </select>
        <div id="contact-other-topic-field" @if(old('topic') !== 'Other') hidden @endif>
          <label for="contact-other-topic">What topic would you like to discuss?</label>
          <input id="contact-other-topic" name="other_topic" value="{{ old('other_topic') }}" maxlength="120" @if(old('topic') === 'Other') required @else disabled @endif>
        </div>
        <label for="contact-message">Your message</label>
        <textarea id="contact-message" name="message" rows="6" minlength="10" maxlength="5000" required placeholder="Tell us a little more…">{{ old('message') }}</textarea>
        <p class="contact-privacy">We’ll use your email address to respond to your message.</p>
        <button type="submit">Send message <span aria-hidden="true">↗</span></button>
      </form>
    </section>
  </div>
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
