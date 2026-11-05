<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="stylesheet" href="{{ asset('community.css') }}">
    <link rel="stylesheet" href="{{ asset('moderation.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>Community | TradeSphere</title>
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('community-layout.css') }}">
</head>
<body class="community-page">

<nav class="navbar" aria-label="Main navigation">
    <div class="navbar-brand">
        <a href="{{ url('/') }}">
            <img src="{{ asset('pictures/tradesphere-logo-dark.svg') }}" alt="TradeSphere" class="navbar-logo">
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
  <div><span class="community-eyebrow">THE TRADESPHERE COMMUNITY</span><h1>The trading floor</h1><p>Your markets. Your people. Your next conversation.</p></div>
  <button type="button" class="primary-post-button" data-feed="add">+ Create a post</button>
</header>
<main class="community-layout">
<aside class="sidenav" aria-label="Community sidebar">
<section id="avatar-picker" class="avatar-picker community-profile-card" hidden aria-label="Your community profile">
<span data-avatar-preview class="account-picture" aria-hidden="true"></span>
<h2 id="community-profile-name"></h2>
<p id="community-profile-handle" class="community-profile-handle"></p>
<a class="community-profile-link" href="{{ url('profile') }}">View profile <span aria-hidden="true">↗</span></a>
</section>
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
    <button type="button" data-feed="resources">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3zM12 6v16"/></svg>
      <span>Resources</span>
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
<div id="community-browser" class="community-picker"><label for="community-browser-search">Find a community</label><input id="community-browser-search" type="search" maxlength="50" autocomplete="off" placeholder="Search or create a community" aria-describedby="community-browser-status"><div data-community-results></div><p id="community-browser-status" role="status" aria-live="polite"></p></div>
<div id="community-topics"><button type="button" data-topic="nasdaq">Nasdaq</button><button type="button" data-topic="forex">Forex</button><button type="button" data-topic="beginners">Beginners</button></div>
  </section>
</aside>
<section class="community-feed" aria-label="Community feed">
@include('partials.owner-tools')
  <label class="community-search-label" for="community-search">Search in community</label>
  <input class="community-search" id="community-search" type="search" placeholder="Search conversations, topics, or traders">

  <div class="feed-heading"><div><span class="community-eyebrow">IDEAS &amp; CONVERSATIONS</span><h2 id="feed-title">Community</h2></div><span class="feed-heading-mark" aria-hidden="true">↗</span></div>
  <button type="button" class="feed-composer" data-feed="add"><span class="composer-avatar" aria-hidden="true">+</span><span>What’s on your trading radar?</span><span class="composer-action">Share an idea ↗</span></button>
  <nav class="feed-tabs" aria-label="Feed sorting"><button type="button" data-feed="home">Latest</button><button type="button" data-feed="popular">Popular</button><button type="button" data-feed="updates">Following</button></nav>
  <p id="community-status" role="status" aria-live="polite">Loading community...</p>
  <p id="community-login" hidden><a href="{{ url('login-register') }}">Log in or register</a> to join the conversation.</p>
  <div id="community-explore" hidden><p>Search for a community in the sidebar to explore its posts, or create a new one.</p></div>
  <section id="community-resources" hidden aria-label="Trusted trader resources">
    <p>Links shared by approved traders, with their reasons for trusting them.</p>
    <form hidden class="resource-form">
      <h3>Share a resource</h3>
      <label for="resource-title">Title</label><input id="resource-title" name="title" required maxlength="120">
      <label for="resource-url">Resource link</label><input id="resource-url" name="url" type="url" required maxlength="2048" placeholder="https://">
      <label for="resource-description">Why do you trust this resource?</label><textarea id="resource-description" name="description" required maxlength="2000" rows="4"></textarea>
      <button type="submit">Share resource</button>
    </form>
    <p role="status" aria-live="polite">Loading resources…</p>
    <div data-resource-list></div>
  </section>
  <div id="community-posts"></div>
  <noscript>Enable JavaScript to browse and participate in the community.</noscript>
</section>
<aside class="community-discover" aria-label="Community resources">
  <section class="discovery-card"><span class="community-eyebrow">FIND YOUR CIRCLE</span><h2>Explore communities</h2><p>Explore the conversations that interest you.</p>
    <div data-popular-communities><p>Loading popular communities…</p></div>
  </section>
  <section class="community-note"><span class="community-eyebrow">GROW YOUR KNOWLEDGE</span><h2>New to trading? Start here.</h2><p>Build a stronger foundation with our trading lessons.</p><a href="{{ url('learn-to-trade') }}">Explore learning ↗</a></section>
  <p class="community-guidance">Keep it constructive. Share your reasoning, respect different perspectives, and help others learn.</p>
</aside>
</main>
@include('partials.moderation-dialog')
<dialog id="community-signin-dialog" aria-labelledby="community-signin-title" aria-describedby="community-signin-description">
  <h2 id="community-signin-title">Sign in to join the conversation</h2>
  <p id="community-signin-description">Log in or register to like, comment, share, repost, follow traders, or create a post.</p>
  <div class="signin-dialog-actions">
    <a href="{{ url('login-register') }}">Sign in / Register</a>
    <button type="button" id="close-community-signin">Keep browsing</button>
  </div>
</dialog>
<dialog id="post-dialog" aria-labelledby="post-dialog-title">
  <form id="post-form">
    <h2 id="post-dialog-title">Add a post</h2>
    <div id="post-community-picker" class="community-picker"><label for="post-community-picker-search">Community</label><input id="post-community-picker-search" type="search" maxlength="50" autocomplete="off" placeholder="Search or create a community" aria-describedby="post-community-picker-status"><input id="post-topic" type="hidden" value="nasdaq"><div data-community-results></div><p id="post-community-picker-status" role="status" aria-live="polite"></p></div>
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
<dialog id="delete-comment-dialog" aria-labelledby="delete-comment-title" aria-describedby="delete-comment-description">
  <form id="delete-comment-form">
    <h2 id="delete-comment-title">Delete this comment?</h2>
    <p id="delete-comment-description">Your comment will be permanently removed. This cannot be undone.</p>
    <p id="delete-comment-error" role="alert"></p>
    <div class="delete-dialog-actions">
      <button type="button" id="cancel-delete-comment" autofocus>Cancel</button>
      <button type="submit" id="confirm-delete-comment">Delete comment</button>
    </div>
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
