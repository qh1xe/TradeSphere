@include('partials.terminal-info-start', ['pageTitle' => 'Learning Space'])
<main class="terminal-info-main" data-course-library>
  @php($catalog = config('courses', []))
  <header class="platform-heading">
    <p class="platform-label">TradeSphere education</p>
    <h1>Learning Space</h1>
    <p>Build your trading foundations with {{ count($catalog) }} self-paced courses. <a href="{{ url('learn-to-trade') }}">New to trading? Start here.</a></p>
  </header>
  @if ($catalog)
    @php($featuredId = array_key_first($catalog))
    <section class="terminal-panel platform-course-feature" data-community-learning aria-label="Featured course">
      <p class="platform-label">Featured course</p>
      <div data-learning-course="{{ $featuredId }}">
        <h2>{{ $catalog[$featuredId]['title'] }}</h2>
        <p>{{ $catalog[$featuredId]['description'] }}</p>
        <div data-learning-details hidden>
          <progress max="100" data-learning-bar aria-label="Course completion"></progress>
          <p data-learning-label></p>
          <p data-learning-note role="status"></p>
        </div>
        <a class="platform-primary" data-learning-action href="{{ route('course.show', $featuredId) }}">Start course →</a>
      </div>
    </section>
  @endif
  <section aria-labelledby="library-title">
    <div class="platform-toolbar">
      <h2 id="library-title">Learning tracks</h2>
      <label>Search courses <input type="search" data-course-search placeholder="Filter by keyword" disabled></label>
    </div>
    <div class="platform-grid">
      @foreach ($catalog as $courseId => $course)
        <article class="terminal-panel" data-library-course="{{ $courseId }}">
          <p class="platform-label">Self-paced</p>
          <h3>{{ $course['title'] }}</h3>
          <p>{{ $course['description'] }}</p>
          <a data-course-action href="{{ route('course.show', $courseId) }}">Explore course →</a>
        </article>
      @endforeach
    </div>
    <p data-course-empty hidden role="status">No courses match your search.</p>
  </section>
  <aside class="terminal-panel platform-course-help">
    <h2>Have a question about a course?</h2>
    <a href="{{ route('questions') }}">Ask the community →</a>
  </aside>
</main>
</div>
@include('partials.site-footer')
</body>
</html>
