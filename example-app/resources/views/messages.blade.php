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
    <link rel="stylesheet" href="{{ asset('community.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('terminal.css') }}">
    @include('partials.theme')
</head>
<body class="messages-page terminal-page terminal-info">
@include('partials.terminal-nav')

<main class="messages-shell" aria-labelledby="messages-title">
    <section id="member-messaging" class="member-messaging" data-recipient="{{ $member }}" hidden aria-labelledby="member-messages-title">
        <aside class="member-message-sidebar">
          <div class="message-sidebar-content">
            <h1 id="member-messages-title">Messages <span>A little connection. A better perspective.</span></h1>
            <a href="{{ url('community') }}">&larr; Community</a>
            <form data-message-search role="search">
                <label for="message-search">Start a conversation</label>
                <div><input id="message-search" type="search" maxlength="50" autocomplete="off" placeholder="Handle or name…"><button type="submit">Search</button></div>
            </form>
            <p data-search-status role="status"></p>
            <div data-message-results></div>
            <div class="message-filters" role="group" aria-label="Filter conversations">
                <button type="button" data-inbox-filter="all" aria-pressed="true">All</button>
                <button type="button" data-inbox-filter="unread" aria-pressed="false">Unread</button>
                <button type="button" data-inbox-filter="mentors" aria-pressed="false">Mentors</button>
            </div>
            <h2>Your conversations</h2>
            <div data-message-inbox></div>
          </div>
          <div class="messages-theme-control" data-theme-control></div>
        </aside>
        <section class="member-message-chat" aria-labelledby="message-chat-title">
            <header>
                <div class="message-recipient">
                    <span data-message-avatar class="message-recipient-avatar" hidden aria-hidden="true"></span>
                    <div><h2 id="message-chat-title"><a data-message-profile>Choose a conversation</a></h2><p data-message-handle>Select a trader to start messaging.</p></div>
                </div>
                <span class="message-conversation-label">Direct message</span>
                <a class="message-view-profile" data-thread-header-profile hidden>View profile</a>
                <button type="button" class="message-details-toggle" data-thread-toggle aria-expanded="false" aria-controls="message-details" hidden>Details</button>
            </header>
            <p data-message-status role="status" aria-live="polite"></p>
            <div data-message-thread role="log" aria-label="Messages" aria-live="polite"></div>
            <form data-message-compose>
                <div class="message-compose-heading"><label for="message-body">Your message</label><small>Private conversation · Just between you two</small></div>
                <div data-picture-preview hidden><img alt="Selected picture"><button type="button" data-remove-picture>Remove picture</button></div>
                <input data-message-picture type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden disabled>
                <div class="message-input-row">
                    <details class="message-attachment-menu" data-attachment-menu><summary aria-label="Add attachment" title="Add attachment">+</summary><div class="message-attachment-options"><button type="button" data-add-picture disabled><span aria-hidden="true">▧</span> Add picture<small>JPG, PNG, WebP or GIF · Up to 5 MB</small></button></div></details>
                    <textarea id="message-body" rows="1" maxlength="4000" placeholder="Write a message…" disabled></textarea>
                    <button type="submit" disabled>Send message <span aria-hidden="true">↗</span></button>
                </div>
            </form>
        </section>
        <aside id="message-details" class="message-details" data-thread-details aria-label="Conversation details" hidden>
            <div class="message-profile-card">
                <span class="message-recipient-avatar" data-thread-avatar aria-hidden="true"></span>
                <strong data-thread-name></strong>
                <span data-thread-handle></span>
                <div data-thread-badges></div>
                <a data-thread-profile>View profile</a>
            </div>
            <section>
                <h3>Shared media <span data-thread-media-count></span></h3>
                <div class="message-media-grid" data-thread-media></div>
            </section>
            <section class="message-thread-actions">
                <h3>Thread actions</h3>
                <details data-thread-search>
                    <summary>Search in conversation</summary>
                    <label class="platform-search-label" for="thread-search">Search loaded messages</label>
                    <input type="search" id="thread-search" placeholder="Search loaded messages">
                    <div data-thread-matches aria-live="polite"></div>
                </details>
                <button type="button" data-thread-export>Export transcript</button>
            </section>
        </aside>
    </section>
    <section class="messages-placeholder" data-messaging-loading>
        <span class="messages-icon" aria-hidden="true">&#9993;</span>
        <h1 id="messages-title">Messages</h1>
        <p data-messaging-loading-status role="status">Loading your conversations…</p>
        <a class="messages-back" data-messaging-sign-in href="{{ url('login-register') }}" hidden>Sign in to view messages</a>
        <noscript><p>Enable JavaScript to use messaging.</p></noscript>
    </section>
</main>
<footer class="messages-footer">
    <nav aria-label="Messaging footer">
        <a href="{{ route('course.library') }}">Curriculum Catalog</a>
        <a href="{{ route('mentors') }}">Mentor Directory</a>
        <a href="{{ route('guidelines') }}">Community Guidelines</a>
        <a href="{{ route('contact') }}">Contact</a>
    </nav>
    <p>&copy; {{ now()->year }} TradeSphere</p>
</footer>
</body>
</html>
