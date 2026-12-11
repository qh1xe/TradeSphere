@include('partials.terminal-info-start', ['pageTitle' => 'Mentors'])
<main class="terminal-info-main platform-directory" data-mentor-directory>
  <header class="platform-heading">
    <p class="platform-label">TradeSphere mentorship</p>
    <h1>Vetted Mentors</h1>
    <p>Find staff-approved trusted traders, view their profiles, and reach out with a specific question.</p>
  </header>
  <section aria-labelledby="mentor-directory-title">
    <div class="platform-toolbar">
      <h2 id="mentor-directory-title">Meet the trusted traders</h2>
      <label>Search by name <input type="search" data-mentor-search placeholder="Search traders" disabled></label>
    </div>
    <p data-mentor-status role="status">Loading trusted traders…</p>
    <div data-mentor-signin hidden><a class="platform-primary" href="{{ route('login') }}">Sign in</a></div>
    <div class="platform-grid" data-mentor-results></div>
  </section>
  <section class="terminal-panel platform-directory-help">
    <h2>How traders are approved</h2>
    <p>TradeSphere staff assign trusted-trader status. Approved traders can share resources with the community.</p>
    <a href="{{ route('questions') }}">Ask the community a question →</a>
  </section>
</main>
</div>
@include('partials.site-footer')
</body>
</html>
