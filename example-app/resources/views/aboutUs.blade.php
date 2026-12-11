@include('partials.terminal-info-start', ['pageTitle' => 'About us'])
<main class="terminal-info-main">
  <nav class="terminal-breadcrumb" aria-label="Breadcrumb">
    <a href="{{ url('/') }}">TradeSphere</a> <span aria-hidden="true">/</span> <span aria-current="page">About &amp; Contact</span>
  </nav>
  <header class="terminal-info-hero terminal-panel">
    <h1>About <em>TradeSphere</em></h1>
    <p>A place for new and experienced traders to ask questions, share their reasoning, and build skills at their own pace.</p>
    <div class="terminal-values">
      <a href="{{ route('course.library') }}"><span aria-hidden="true">▤</span><strong>Trading Education</strong><small>Build your foundation with self-paced courses on trading basics and market structure.</small></a>
      <a href="{{ url('community') }}#trusted-traders"><span aria-hidden="true">◇</span><strong>Trusted Traders</strong><small>Find traders approved by TradeSphere staff and learn from the resources they share.</small></a>
      <a href="{{ url('community') }}"><span aria-hidden="true">▦</span><strong>Open Community</strong><small>Discuss markets, share trade reviews, and learn alongside other traders.</small></a>
    </div>
  </header>
  <div class="terminal-about-grid">
    <div class="terminal-info-stack">
      <section class="terminal-panel" id="our-story" aria-labelledby="story-title">
        <h2 id="story-title">How TradeSphere started</h2>
        <p>Learning to trade takes time, patience, and experience. We started TradeSphere because we’ve been through that process ourselves and wanted to make it easier for others to navigate.</p>
        <p>We built a place to ask questions, compare approaches, and learn with people who understand the challenges of trading.</p>
      </section>
      <section class="terminal-panel" aria-labelledby="participate-title">
        <h2 id="participate-title">How to get involved</h2>
        <ul class="terminal-participate">
          <li><a href="{{ url('community') }}">Join a conversation</a><p>Share the reasoning behind an idea and invite feedback.</p></li>
          <li><a href="{{ route('course.library') }}">Start a course</a><p>Work at your own pace and return to your saved progress.</p></li>
          <li><a href="{{ route('faq') }}">Get platform help</a><p>Find answers about accounts, courses, and the community.</p></li>
        </ul>
      </section>
    </div>
    <div class="terminal-info-stack">
      @include('partials.terminal-contact-form')
      @include('partials.terminal-contact-links')
    </div>
  </div>
</main>
</div>
@include('partials.site-footer')
</body>
</html>
