<nav class="navbar" aria-label="Main navigation">
  <a class="terminal-brand" href="{{ url('/') }}">
    <span class="terminal-brand-icon platform-symbol" aria-hidden="true">hub</span>
    <span>TradeSphere<small>Community &amp; Mentorship</small></span>
  </a>
  @if (request()->is('community', 'questions-answers'))
    <label class="community-search-label" for="community-search">Search community posts</label>
    <input class="community-search terminal-search" id="community-search" type="search" placeholder="Search posts, topics, or traders">
    <button type="button" class="primary-post-button terminal-new-post" data-feed="add">{{ request()->routeIs('questions') ? '+ Ask a question' : '+ New discussion' }}</button>
  @elseif (!request()->is('login', 'register', 'login-register'))
    <form class="platform-global-search" action="{{ url('community') }}" method="get">
      <label class="platform-search-label" for="platform-search">Search community discussions</label>
      <input id="platform-search" name="q" type="search" maxlength="160" placeholder="Search topics, questions, and traders…">
    </form>
    <a class="platform-primary platform-header-action" href="{{ url('community') }}?compose=1">+ New Discussion</a>
  @endif
  <ul class="navbar-links">
    <li><a href="{{ url('/') }}" @if(request()->is('/', 'home')) class="active" aria-current="page" @endif>Home</a></li>
    <li><a href="{{ url('community') }}" @if(request()->is('community')) class="active" aria-current="page" @endif>Community</a></li>
    <li><a href="{{ route('course.library') }}" @if(request()->routeIs('course.library')) class="active" aria-current="page" @endif>Learning Space</a></li>
    <li><a href="{{ route('questions') }}" @if(request()->routeIs('questions')) class="active" aria-current="page" @endif>Q&amp;A</a></li>
    <li><a href="{{ route('mentors') }}" @if(request()->routeIs('mentors')) class="active" aria-current="page" @endif>Mentors</a></li>
    <li><a href="{{ url('about-us') }}" @if(request()->is('about-us')) class="active" aria-current="page" @endif>About Us</a></li>
    <li><a href="{{ route('contact') }}" @if(request()->routeIs('contact')) class="active" aria-current="page" @endif>Contact</a></li>
    <li><a href="{{ route('guidelines') }}">Guidelines</a></li>
    <li><a data-account-link href="{{ route('login') }}">Login/Register</a></li>
  </ul>
</nav>
