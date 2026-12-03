@include('partials.terminal-info-start', ['pageTitle' => 'Community & Learning'])
<main class="terminal-info-main platform-home">
  <header class="platform-hero">
    <p class="platform-label platform-hero-tag"><span aria-hidden="true"></span>A community for disciplined traders</p>
    <h1>Master the markets through <em>structured education</em> &amp; peer mentorship</h1>
    <p>Build your trading foundations, compare approaches to risk, and learn alongside a community that shares its reasoning.</p>
    <div class="platform-actions">
      <a class="platform-primary" href="{{ route('course.library') }}">Start Learning</a>
      <a class="platform-secondary" href="{{ url('community') }}">Explore Community Feed <span class="platform-symbol" aria-hidden="true">arrow_forward</span></a>
    </div>
  </header>
  <nav class="platform-quicklinks" aria-label="Explore TradeSphere">
    <a href="{{ route('course.library') }}"><span class="platform-symbol" aria-hidden="true">menu_book</span><strong>{{ count(config('courses')) }} courses</strong><span>Learning Space</span></a>
    <a href="{{ route('mentors') }}"><span class="platform-symbol" aria-hidden="true">verified_user</span><strong>Peer mentorship</strong><span>Trusted traders</span></a>
    <a href="{{ route('questions') }}"><span class="platform-symbol" aria-hidden="true">forum</span><strong>Questions &amp; Answers</strong><span>Community feedback</span></a>
    <a href="{{ route('guidelines') }}"><span class="platform-symbol" aria-hidden="true">gavel</span><strong>Code of conduct</strong><span>Community guidelines</span></a>
  </nav>
  <section class="platform-home-section" aria-labelledby="platform-values">
    <header class="platform-section-heading">
      <div><p class="platform-label">TradeSphere values</p><h2 id="platform-values">Built on Three Non-Negotiables</h2></div>
      <p>Learn market mechanics, get feedback on your reasoning, and put risk management first.</p>
    </header>
    <div class="platform-grid platform-values-grid">
      <article class="terminal-panel"><span class="platform-monogram platform-symbol" aria-hidden="true">visibility_off</span><h3>Zero-Noise Learning</h3><p>Work through self-paced trading courses and return to your saved progress.</p><a href="{{ route('course.library') }}">Browse courses →</a></article>
      <article class="terminal-panel"><span class="platform-monogram platform-symbol" aria-hidden="true">fact_check</span><h3>Peer Mentorship</h3><p>Browse staff-approved trader profiles and explore the resources they share.</p><a href="{{ route('mentors') }}">Meet the mentors →</a></article>
      <article class="terminal-panel"><span class="platform-monogram platform-symbol" aria-hidden="true">psychology</span><h3>Psychology &amp; Risk First</h3><p>Bring a trade review or get feedback on how you approach risk.</p><a href="{{ route('questions') }}">Ask a question →</a></article>
    </div>
  </section>
  <section class="terminal-panel platform-join" aria-labelledby="platform-join-title">
    <h2 id="platform-join-title">Join the TradeSphere community</h2>
    <p>Create an account to take part in discussions and save your course progress.</p>
    <a class="platform-primary" href="{{ route('register') }}">Create an account</a>
  </section>
  <footer class="platform-home-footer"><a href="{{ url('about-us') }}">About TradeSphere</a><a href="{{ route('contact') }}">Contact</a><a href="{{ route('faq') }}">FAQ</a></footer>
</main>
</div>
</body>
</html>
