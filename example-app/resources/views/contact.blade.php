@include('partials.terminal-info-start', ['pageTitle' => 'Contact us'])
<main class="terminal-info-main">
  <nav class="terminal-breadcrumb" aria-label="Breadcrumb">
    <a href="{{ url('/') }}">TradeSphere</a> <span aria-hidden="true">/</span> <a href="{{ url('about-us') }}">About</a> <span aria-hidden="true">/</span> <span aria-current="page">Contact</span>
  </nav>
  <header class="terminal-info-hero terminal-panel">
    <h1>Contact <em>TradeSphere</em></h1>
    <p>Ask a question, suggest a course, or tell us how we can improve TradeSphere.</p>
  </header>
  <div class="terminal-contact-grid">
    @include('partials.terminal-contact-form')
    @include('partials.terminal-contact-links')
  </div>
</main>
</div>
@include('partials.site-footer')
</body>
</html>
