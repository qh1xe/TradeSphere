<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="stylesheet" href="{{ asset('community.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>Community | TradeSphere</title>
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
</head>
<body class="community-page">

<nav class="navbar">
    <div class="navbar-brand">
        <a href="{{ url('/') }}">
            <img src="{{ asset('pictures/tradesphere-logo.svg') }}" alt="TradeSphere" class="navbar-logo">
        </a>
    </div>

     <ul class="navbar-links">
        <li><a href="{{ url('home') }}">Home</a></li>
        <li><a class="active" aria-current="page" href="{{ url('community') }}">Community</a></li>
        <li><a href="{{ url('learn-to-trade') }}">Learn to Trade</a></li>
        <li><a href="{{ url('about-us') }}">About Us</a></li>
        <li><a data-account-link href="{{ url('login-register') }}">Login/Register</a></li>
    </ul>

</nav>


<header class="community-intro">
  <div><span class="community-eyebrow">THE TRADESPHERE COMMUNITY</span><h1>Better perspectives. Together.</h1><p>Share your setups, ask questions, and learn from other traders.</p></div>
  <button type="button" class="primary-post-button" data-feed="add">+ Create a post</button>
</header>
<main class="community-layout">
<aside class="sidenav" aria-label="Community sidebar">
  <nav class="community-menu" aria-label="Community navigation">
    <a href="#home" data-feed="home">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 11 10-9 10 9-2 2-8-7-8 7zM5 12l7-6 7 6v10h-5v-7h-4v7H5z"/></svg>
      <span>Your feed</span>
    </a>
    <button type="button" data-feed="popular">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2c1 5-3 5-3 9-2-1-3-3-3-5-3 3-5 6-5 9a10 10 0 0 0 20 0c0-5-4-10-9-13z"/></svg>
      <span>Popular</span>
    </button>
    <button type="button" data-feed="updates">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h17v18H5zM2 6h2v15H2z"/><path d="M8 6h5v5H8z" fill="#c4c4c4"/><path d="M15 7h4m-4 3h4M8 14h11M8 17h11" stroke="#c4c4c4" stroke-width="1.5"/></svg>
      <span>Following</span>
    </button>
    <button type="button" data-feed="explore">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="5" ry="10"/><path d="M2 12h20M4 6h16M4 18h16"/></svg>
      <span>Explore</span>
    </button>
    <button type="button" data-feed="add">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M12 6v12M6 12h12" stroke="#c4c4c4" stroke-width="2.5"/></svg>
      <span>Add post</span>
    </button>
  </nav>

  <section class="sidebar-section" aria-labelledby="people-heading">
    <h2 id="people-heading">Discover traders</h2>
    <div id="community-people"></div>
  </section>

  <section class="sidebar-section sidebar-communities" aria-labelledby="communities-heading">
    <h2 id="communities-heading">Communities</h2>
<div id="community-topics"><button type="button" data-topic="nasdaq">Nasdaq</button><button type="button" data-topic="forex">Forex</button><button type="button" data-topic="beginners">Beginners</button></div>
  </section>
</aside>
<section class="community-feed" aria-label="Community feed">
  <label class="community-search-label" for="community-search">Search in community</label>
  <input class="community-search" id="community-search" type="search" placeholder="Search conversations, topics, or traders">

  <div class="feed-heading"><div><span class="community-eyebrow">IDEAS &amp; CONVERSATIONS</span><h2 id="feed-title">Community</h2></div><span class="feed-heading-mark" aria-hidden="true">↗</span></div>
  <button type="button" class="feed-composer" data-feed="add"><span class="composer-avatar" aria-hidden="true">+</span><span>What’s on your trading radar?</span><span class="composer-action">Share an idea ↗</span></button>
  <nav class="feed-tabs" aria-label="Feed sorting"><button type="button" data-feed="home">Latest</button><button type="button" data-feed="popular">Popular</button><button type="button" data-feed="updates">Following</button></nav>
  <p id="community-status" role="status" aria-live="polite">Loading community...</p>
  <p id="community-login" hidden><a href="{{ url('login-register') }}">Log in or register</a> to join the conversation.</p>
  <div id="community-explore" hidden><p>Choose Nasdaq, Forex, or Beginners in the sidebar to explore posts by topic.</p></div>
  <div id="community-posts"></div>
  <noscript>Enable JavaScript to browse and participate in the community.</noscript>
</section>
<aside class="community-discover" aria-label="Community resources">
  <section class="discovery-card"><span class="community-eyebrow">FIND YOUR CIRCLE</span><h2>A market for every mind.</h2><p>Explore the conversations that interest you.</p>
    <button type="button" data-topic="nasdaq"><span class="topic-icon" aria-hidden="true">↗</span><span><strong>Nasdaq</strong><small>Stocks &amp; market moves</small></span><span aria-hidden="true">→</span></button>
    <button type="button" data-topic="forex"><span class="topic-icon" aria-hidden="true">⇄</span><span><strong>Forex</strong><small>Currency pairs &amp; perspectives</small></span><span aria-hidden="true">→</span></button>
    <button type="button" data-topic="beginners"><span class="topic-icon" aria-hidden="true">✧</span><span><strong>Beginners</strong><small>Questions &amp; first steps</small></span><span aria-hidden="true">→</span></button>
  </section>
  <section class="community-note"><span class="community-eyebrow">GROW YOUR KNOWLEDGE</span><h2>Your next good habit starts here.</h2><p>Build a stronger foundation with our trading lessons.</p><a href="{{ url('learn-to-trade') }}">Explore learning ↗</a></section>
  <p class="community-guidance">Keep it constructive. Share your reasoning, respect different perspectives, and help others learn.</p>
</aside>
</main>
<dialog id="community-signin-dialog" aria-labelledby="community-signin-title" aria-describedby="community-signin-description">
  <h2 id="community-signin-title">Sign in to join the conversation</h2>
  <p id="community-signin-description">You need to sign in to like posts, leave comments, or follow traders.</p>
  <div class="signin-dialog-actions">
    <a href="{{ url('login-register') }}">Sign in / Register</a>
    <button type="button" id="close-community-signin">Keep browsing</button>
  </div>
</dialog>
<dialog id="post-dialog" aria-labelledby="post-dialog-title">
  <form id="post-form">
    <h2 id="post-dialog-title">Add a post</h2>
    <label for="post-topic">Community</label>
    <select id="post-topic"><option value="nasdaq">Nasdaq</option><option value="forex">Forex</option><option value="beginners">Beginners</option></select>
    <label for="post-body">What would you like to share?</label>
    <textarea id="post-body" required maxlength="5000" rows="6"></textarea>
    <label for="post-photo">Photo (optional)</label>
    <input id="post-photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="post-photo-help">
    <p id="post-photo-help">JPG, PNG, or WebP. Maximum 5 MB.</p>
    <div id="post-photo-preview" hidden>
      <img id="post-photo-image" alt="Selected photo preview">
      <button type="button" id="remove-post-photo">Remove photo</button>
    </div>
    <p id="post-error" role="alert"></p>
    <button type="submit">Publish post</button>
    <button type="button" id="cancel-post">Cancel</button>
  </form>
</dialog>
<dialog id="delete-post-dialog" aria-labelledby="delete-post-title" aria-describedby="delete-post-description">
  <form id="delete-post-form">
    <h2 id="delete-post-title">Delete this post?</h2>
    <p id="delete-post-description">Your post, comments, and likes will be removed. This cannot be undone.</p>
    <p id="delete-post-error" role="alert"></p>
    <div class="delete-dialog-actions">
      <button type="button" id="cancel-delete-post" autofocus>Keep post</button>
      <button type="submit" id="confirm-delete-post">Delete post</button>
    </div>
  </form>
</dialog>
<dialog id="edit-post-dialog" aria-labelledby="edit-post-title">
  <form id="edit-post-form">
    <h2 id="edit-post-title">Edit your post</h2>
    <label for="edit-post-body">Post text</label>
    <textarea id="edit-post-body" required maxlength="5100" rows="7"></textarea>
    <p id="edit-post-error" role="alert"></p>
    <button type="submit">Save changes</button>
    <button type="button" id="cancel-edit-post">Cancel</button>
  </form>
</dialog>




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
