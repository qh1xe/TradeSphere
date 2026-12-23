<div class="terminal-links platform-navigation">
  <p class="terminal-label">Main Navigation</p>
  <a href="{{ url('community') }}" @if(request()->is('community')) aria-current="page" @endif><span class="platform-symbol" aria-hidden="true">dynamic_feed</span> Community Feed</a>
  <a href="{{ route('course.library') }}" @if(request()->routeIs('course.library')) aria-current="page" @endif><span class="platform-symbol" aria-hidden="true">menu_book</span> Learning Space</a>
  <a href="{{ route('questions') }}" @if(request()->routeIs('questions')) aria-current="page" @endif><span class="platform-symbol" aria-hidden="true">forum</span> Questions &amp; Answers</a>
  <a href="{{ route('traders') }}" @if(request()->routeIs('traders')) aria-current="page" @endif><span class="platform-symbol" aria-hidden="true">person_search</span> Discover Traders</a>
  <a href="{{ route('mentors') }}" @if(request()->routeIs('mentors')) aria-current="page" @endif><span class="platform-symbol" aria-hidden="true">supervised_user_circle</span> Mentors</a>
  <p class="terminal-label">Platform</p>
  <a href="{{ url('about-us') }}" @if(request()->is('about-us')) aria-current="page" @endif><span class="platform-symbol" aria-hidden="true">help_center</span> About &amp; Contact</a>
  <a href="{{ route('guidelines') }}" @if(request()->routeIs('guidelines')) aria-current="page" @endif><span class="platform-symbol" aria-hidden="true">gavel</span> Guidelines</a>
  <a href="{{ route('contact') }}"><span class="platform-symbol" aria-hidden="true">mail</span> Contact Us</a>
  <a href="{{ route('faq') }}" @if(request()->routeIs('faq')) aria-current="page" @endif><span class="platform-symbol" aria-hidden="true">quiz</span> FAQ</a>
</div>
