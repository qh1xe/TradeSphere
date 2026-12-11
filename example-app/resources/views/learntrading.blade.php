@include('partials.terminal-info-start', ['pageTitle' => $course['title'], 'showCoursePlayerStyles' => true])
<main class="terminal-info-main platform-course-page">
  <nav class="terminal-breadcrumb" aria-label="Breadcrumb">
    <a href="{{ route('course.library') }}">Learning Space</a> <span aria-hidden="true">/</span> <span aria-current="page">{{ $course['title'] }}</span>
  </nav>
  <header class="terminal-panel platform-course-feature">
    <p class="platform-label">Self-paced course</p>
    <div class="platform-heading">
      <h1>{{ $course['title'] }}</h1>
      <p>{{ $course['description'] }}</p>
    </div>
    <div class="platform-course-launch">
      <p id="course-status" role="status">Ready to start</p>
      <button class="platform-primary" id="start-course" type="button">Start course</button>
    </div>
    <p id="save-status" role="status">Progress is saved in this browser, on this device. The course requires an internet connection.</p>
  </header>
  <div id="course-player" hidden data-course-url="{{ asset('courses/'.$courseId.'/index.html') }}" data-course-id="{{ $courseId }}" data-course-title="{{ $course['title'] }}" data-launch-data="{{ $course['launch_data'] }}"></div>
  <noscript>Enable JavaScript to start the course and save your progress.</noscript>
  <p class="platform-course-disclaimer">These lessons are educational and do not provide investment recommendations.</p>
</main>
</div>
@include('partials.site-footer')
</body>
</html>
