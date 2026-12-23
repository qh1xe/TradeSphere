@include('partials.terminal-info-start', ['pageTitle' => 'Discover Traders'])
<main class="terminal-info-main platform-directory" data-trader-directory>
  <header class="platform-heading">
    <p class="platform-label">Community</p>
    <h1>Discover Traders</h1>
    <p>Follow traders to see their posts in the Following tab of your community feed.</p>
  </header>
  <section aria-labelledby="trader-title">
    <div class="platform-toolbar">
      <h2 id="trader-title">Community members</h2>
      <label>Search by name <input type="search" placeholder="Search traders" disabled></label>
    </div>
    <p role="status">Loading traders…</p>
    <div data-signin hidden><a class="platform-primary" href="{{ route('login') }}">Sign in</a></div>
    <div class="platform-grid"></div>
  </section>
</main>
</div>
@include('partials.site-footer')
</body>
</html>
