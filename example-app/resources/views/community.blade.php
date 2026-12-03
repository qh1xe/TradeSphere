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
    <title>{{ ($questionsPage ?? false) ? "Questions & Answers" : "Community" }} | TradeSphere</title>
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('community-layout.css') }}">
    <link rel="stylesheet" href="{{ asset('terminal.css') }}">
    @include('partials.theme')
    <link rel="stylesheet" href="{{ asset('discussion-composer.css') }}">
</head>
<body class="community-page terminal-page terminal-community">

@include('partials.terminal-nav')

<main class="community-layout" data-feed-page="{{ ($questionsPage ?? false) ? 'questions' : 'community' }}">
  @php($catalog = config('courses', []))
  <header class="community-intro">
    <h1>{{ ($questionsPage ?? false) ? "Questions & Answers" : "Community Feed" }}</h1>
    <p>Ask questions, share trade reviews, and build skills with the TradeSphere community.</p>
    <dl class="terminal-metrics">
      <div><dt>{{ ($questionsPage ?? false) ? "Recent questions" : "Recent discussions" }}</dt><dd data-discussion-count>—</dd><span aria-hidden="true">▤</span></div>
      <div><dt>{{ ($questionsPage ?? false) ? "Recent questions" : "Recent discussions" }} with replies</dt><dd data-reply-count>—</dd><span aria-hidden="true">◉</span></div>
      <div><dt>Courses in the library</dt><dd>{{ count($catalog) }}</dd><span aria-hidden="true">▦</span></div>
    </dl>
  </header>
<aside class="sidenav" aria-label="Community sidebar">
<section id="avatar-picker" class="avatar-picker community-profile-card" hidden aria-label="Your community profile">
<span data-avatar-preview class="account-picture" aria-hidden="true"></span>
<h2 id="community-profile-name"></h2>
<p id="community-profile-handle" class="community-profile-handle"></p>
<a class="community-profile-link" href="{{ url('profile') }}">View profile <span aria-hidden="true">↗</span></a>
</section>
  <nav class="community-menu" aria-label="Community navigation"><p class="terminal-label">Navigation</p>
    <a href="#home" data-feed="home">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 11 10-9 10 9-2 2-8-7-8 7zM5 12l7-6 7 6v10h-5v-7h-4v7H5z"/></svg>
      <span>Community Feed</span>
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
      <span>Explore communities</span>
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

  @include('partials.terminal-links')
   <section class="sidebar-section sidebar-communities" aria-labelledby="communities-heading">
    <h2 id="communities-heading">Communities</h2>
<div id="community-browser" class="community-picker"><label for="community-browser-search">Find a community</label><input id="community-browser-search" type="search" maxlength="50" autocomplete="off" placeholder="Search or create a community" aria-describedby="community-browser-status"><div data-community-results></div><p id="community-browser-status" role="status" aria-live="polite"></p></div>
<div id="community-topics"><button type="button" data-topic="nasdaq">Nasdaq</button><button type="button" data-topic="forex">Forex</button><button type="button" data-topic="beginners">Beginners</button></div>
  </section>
</aside>
<section class="community-feed" aria-label="Community feed">
@include('partials.owner-tools')
  <div class="feed-heading" id="discussions"><h2 id="feed-title" tabindex="-1">Discussions</h2></div>
  <form class="terminal-composer" id="community-composer">
    <label for="community-draft">{{ ($questionsPage ?? false) ? "Ask a question" : "Start a discussion" }}</label>
    <textarea id="community-draft" name="draft" maxlength="5000" rows="3" placeholder="What are you working on or analyzing today?"></textarea>
    <button type="submit" class="primary-post-button">{{ ($questionsPage ?? false) ? "Continue to question" : "Continue to post" }}</button>
  </form>
  <nav class="feed-tabs" aria-label="Filter discussions">
    <button type="button" data-feed="home">{{ ($questionsPage ?? false) ? "All questions" : "All discussions" }}</button>
    <button type="button" data-feed="discussed">With replies</button>
    <button type="button" data-feed="popular">Top voted</button>
    <button type="button" data-feed="updates">Following</button>
  </nav>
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
  @if ($catalog)
    <section class="community-note terminal-featured" data-community-learning>
      <p class="terminal-label">Featured course</p>
      @php($featuredId = array_key_first($catalog))
      <div data-learning-course="{{ $featuredId }}">
        <h2>{{ $catalog[$featuredId]['title'] }}</h2>
        <p>{{ $catalog[$featuredId]['description'] }}</p>
        <div data-learning-details hidden>
          <progress data-learning-bar max="100" aria-label="Course completion"></progress>
          <p data-learning-label></p>
          <p data-learning-note aria-live="polite"></p>
        </div>
        <a class="terminal-course-action" data-learning-action href="{{ route('course.show', $featuredId) }}">Start course →</a>
      </div>
    </section>
    <section class="discovery-card terminal-course-list">
      <h2>Learning paths</h2>
      @foreach ($catalog as $courseId => $course)
        <a href="{{ route('course.show', $courseId) }}">{{ $course['title'] }} <span aria-hidden="true">↗</span></a>
      @endforeach
      <a href="{{ route('course.library') }}">View course library <span aria-hidden="true">→</span></a>
    </section>
  @endif
  <section class="discovery-card" id="trusted-traders" aria-labelledby="trusted-traders-title">
    <h2 id="trusted-traders-title">Trusted traders</h2>
    <a href="{{ route('mentors') }}">Browse vetted mentors <span aria-hidden="true">→</span></a>
    <div data-community-trusted><p>Loading trusted traders…</p></div>
  </section>
  <section class="discovery-card"><span class="community-eyebrow">FIND YOUR CIRCLE</span><h2>Explore communities</h2><p>Explore the conversations that interest you.</p>
    <div data-popular-communities><p>Loading popular communities…</p></div>
  </section>
  <section class="community-note"><span class="community-eyebrow">GROW YOUR KNOWLEDGE</span><h2>New to trading? Start here.</h2><p>Build a stronger foundation with our trading lessons.</p><a href="{{ url('learn-to-trade') }}">Explore learning ↗</a></section>
  <details class="discovery-card terminal-people">
    <summary>Discover traders</summary>
    <div id="community-people"></div>
  </details>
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
<dialog id="post-dialog" @class(['discussion-composer' => !($questionsPage ?? false)]) aria-labelledby="post-dialog-title">
  <form id="post-form">
    @if ($questionsPage ?? false)
      <h2 id="post-dialog-title">Ask a question</h2>
    @else
      <header class="discussion-header">
        <div><h2 id="post-dialog-title">Create New Discussion or Trade Review</h2></div>
        <button type="button" data-close-discussion aria-label="Close composer">×</button>
      </header>
      <fieldset class="discussion-types">
        <legend class="discussion-visually-hidden">Post type</legend>
        @foreach (['Community Question', 'Trade Execution Review', 'Educational Guide / Insight'] as $type)
          <label><input type="radio" name="discussionType" value="{{ $type }}" @checked($loop->first)><span>{{ $type }}</span></label>
        @endforeach
      </fieldset>
      <div class="discussion-main">
        <aside class="discussion-rules">
          <strong>No solicitation</strong>
          <p>Include your reasoning and, when relevant, your risk parameters. Leave out promotional links, signal services, and paid channels.</p>
        </aside>
        <label class="discussion-label" for="discussion-title">Discussion Title <span id="discussion-title-count">0 / 120</span></label>
        <input id="discussion-title" name="title" maxlength="120" required autofocus placeholder="e.g., How to structure pre-session checklists for the NY morning session">
        <fieldset class="discussion-topics">
          <legend>Category / Topic Tags <span>Choose up to 3</span></legend>
          @foreach (['Risk Management', 'Psychology', 'Order Flow', 'Auction Theory', 'Microstructure', 'Trade Journaling', 'Beginner Question'] as $tag)
            <label><input type="checkbox" name="tags" value="{{ $tag }}"><span>{{ $tag }}</span></label>
          @endforeach
        </fieldset>
    @endif
    <div id="post-community-picker" class="community-picker"><label for="post-community-picker-search">Community</label><input id="post-community-picker-search" type="search" maxlength="50" autocomplete="off" placeholder="Search or create a community" aria-describedby="post-community-picker-status"><input id="post-topic" type="hidden" value="nasdaq"><div data-community-results></div><p id="post-community-picker-status" role="status" aria-live="polite"></p></div>
    @unless ($questionsPage ?? false)
      <details class="discussion-metrics">
        <summary>Specialized Trade Review Metrics <span>Optional</span></summary>
        <div class="discussion-metrics-fields">
          <label>Ticker / Asset<input name="asset" maxlength="30" placeholder="e.g., NQ"></label>
          <label>Risk Multiple (R)<input name="risk" maxlength="20" placeholder="e.g., +2.4R"></label>
          <label>Invalidation Rule<input name="invalidation" maxlength="180" placeholder="e.g., 5-minute close beyond VWAP"></label>
        </div>
        <fieldset class="discussion-score">
          <legend>Post-Trade Discipline Score</legend>
          @foreach (range(1, 5) as $score)
            <label><input type="radio" name="score" value="{{ $score }}"><span aria-hidden="true">★</span><span class="discussion-visually-hidden">{{ $score }} out of 5</span></label>
          @endforeach
        </fieldset>
      </details>
      <div class="discussion-editor-heading">
        <label for="post-body">Content Composer</label>
        <button type="button" data-discussion-preview aria-pressed="false">Preview</button>
      </div>
      <div class="discussion-toolbar" role="group" aria-label="Formatting">
        <button type="button" data-format="bold" aria-label="Bold"><b>B</b></button>
        <button type="button" data-format="italic" aria-label="Italic"><i>I</i></button>
        <button type="button" data-format="code" aria-label="Inline code">&lt;/&gt;</button>
        <button type="button" data-format="list">List</button>
        <button type="button" data-attach-chart aria-describedby="post-photo-help">Attach chart</button>
        <button type="button" data-format="mention">Tag mentor</button>
      </div>
      <div class="discussion-preview" data-preview-content hidden></div>
    @else
      <label for="post-body">What would you like to share?</label>
    @endunless
    <textarea id="post-body" name="body" required maxlength="5000" rows="6" @unless($questionsPage ?? false) placeholder="Describe the context, your execution criteria, what would invalidate the setup, and the lesson or question you want to share." @endunless></textarea>
    @if ($questionsPage ?? false)
    <label for="post-photo">Photo (optional)</label>
    @endif
    <input id="post-photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="post-photo-help">
    <p id="post-photo-help">JPG, PNG, or WebP. Maximum 5 MB.</p>
    <div id="post-photo-preview" hidden>
      @unless ($questionsPage ?? false)<span data-chart-name></span>@endunless
      <img id="post-photo-image" alt="Selected photo preview">
      <button type="button" id="remove-post-photo">Remove photo</button>
    </div>
    <p id="post-error" role="alert"></p>
    @if ($questionsPage ?? false)
      <button type="submit">Publish question</button>
      <button type="button" id="cancel-post">Cancel</button>
    @else
      </div>
      <footer class="discussion-footer">
        <span data-draft-status role="status"></span>
        <button type="button" data-save-discussion>Save as Draft</button>
        <button type="button" id="cancel-post">Cancel</button>
        <button type="submit">Publish Discussion →</button>
      </footer>
    @endif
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
