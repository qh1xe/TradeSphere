<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <title>Messages | TradeSphere</title>
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('messages.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
</head>
<body class="messages-page">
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

<main class="messages-shell" aria-labelledby="messages-title">
    <section id="member-messaging" class="member-messaging" data-recipient="{{ $member }}" hidden aria-labelledby="member-messages-title">
        <aside class="member-message-sidebar">
            <h1 id="member-messages-title">Messages <span>A little connection. A better perspective.</span></h1>
            <a href="{{ url('community') }}">&larr; Community</a>
            <form data-message-search role="search">
                <label for="message-search">Start a conversation</label>
                <div><input id="message-search" type="search" maxlength="50" autocomplete="off"><button type="submit">Search</button></div>
            </form>
            <p data-search-status role="status"></p>
            <div data-message-results></div>
            <h2>Your conversations</h2>
            <div data-message-inbox></div>
        </aside>
        <section class="member-message-chat" aria-labelledby="message-chat-title">
            <header><div class="message-recipient"><span data-message-avatar class="message-recipient-avatar" hidden aria-hidden="true"></span><div><h2 id="message-chat-title">Choose a conversation</h2><p data-message-handle>Select a trader to start messaging.</p></div></div></header>
            <p data-message-status role="status" aria-live="polite"></p>
            <div data-message-thread role="log" aria-label="Messages" aria-live="polite"></div>
            <form data-message-compose>
                <label for="message-body">Your message</label>
                <div class="message-input-row"><textarea id="message-body" rows="1" maxlength="4000" placeholder="Write a message…" disabled></textarea><details class="message-attachment-menu" data-attachment-menu><summary aria-label="Add attachment" title="Add attachment">+</summary><div class="message-attachment-options"><button type="button" data-add-picture disabled><span aria-hidden="true">▧</span> Add picture<small>JPG, PNG, WebP or GIF · Up to 5 MB</small></button></div></details></div>
                <div data-picture-preview hidden><img alt="Selected picture"><button type="button" data-remove-picture>Remove picture</button></div>
                <input data-message-picture type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden disabled>
                <div><small>Private conversation · Just between you two</small><button type="submit" disabled>Send message <span aria-hidden="true">↗</span></button></div>
            </form>
        </section>
    </section>
    <section class="messages-placeholder" data-messaging-loading>
        <span class="messages-icon" aria-hidden="true">&#9993;</span>
        <h1 id="messages-title">Messages</h1>
        <p data-messaging-loading-status role="status">Loading your conversations…</p>
        <a class="messages-back" data-messaging-sign-in href="{{ url('login-register') }}" hidden>Sign in to view messages</a>
        <noscript><p>Enable JavaScript to use messaging.</p></noscript>
    </section>
</main>
</body>
</html>
