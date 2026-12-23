@include('partials.terminal-info-start', ['pageTitle' => 'FAQ'])
@php
    $topics = ['All Topics', 'Getting Started', 'Community & Posts', 'Learning Space', 'Mentors & Verification', 'Account & Security'];
    $groups = [
        'Getting Started' => [
            [1, 'What is TradeSphere?', 'TradeSphere is a trading community where you can study market concepts, share trade reviews and learn from other traders. Use the Learning Space for structured lessons or bring a specific question to the community.'],
            [1, 'Is TradeSphere free to join?', 'Yes. You can create an account for free. Sign in to join discussions and keep track of your learning progress.'],
            [1, 'How do I customize my trader profile?', 'Sign in, open your profile from the account menu and choose Edit Profile. Update your details and save your changes.'],
        ],
        'Learning Space & Courses' => [
            [3, 'How do the learning paths work?', 'Open Learning Space and choose a course that fits your experience. Work through the lessons at your own pace. Sign in to save your progress and pick up where you left off.'],
            [3, 'Are the courses financial advice?', 'No. The lessons use examples to explain market concepts. They do not recommend trades or take your personal financial circumstances into account.'],
        ],
        'Community, Mentors & Security' => [
            [4, 'How do I become a Trusted Trader or Mentor?', 'Share detailed trade reviews and give constructive feedback. Contact support with a link to your profile and examples of your contributions to ask about verification.'],
            [5, 'How do I enable two-factor authentication (2FA)?', 'TradeSphere does not currently offer a 2FA setting. Use a unique password for your account and enable two-factor authentication with your email provider.'],
            [2, 'How can I report a post or contact support?', 'Use the Report option on the post or select Contact Support below. Include a link to the discussion and a short description of the issue.'],
        ],
    ];
@endphp
<main class="terminal-info-main faq">
  <header>
    <span class="platform-label">Help &amp; Documentation</span>
    <h1>Frequently Asked Questions</h1>
    <p>Everything you need to know about TradeSphere's community, learning academy, mentorship, and account settings.</p>
  </header>
  <div class="faq-tools" hidden>
    <label>
      <span class="platform-symbol" aria-hidden="true">search</span>
      <input type="search" aria-label="Search FAQ questions" placeholder="Search FAQ questions...">
    </label>
    <div role="group" aria-label="Filter by topic">
      @foreach($topics as $id => $topic)
        <button type="button" value="{{ $id }}" aria-pressed="{{ $id === 0 ? 'true' : 'false' }}">{{ $topic }}</button>
      @endforeach
    </div>
  </div>
  <p role="status" hidden>No matching questions. Try another topic or a shorter search.</p>
  @foreach($groups as $title => $questions)
    <section>
      <h2>{{ $title }} <small>{{ sprintf('%02d', count($questions)) }} QUESTIONS</small></h2>
      @foreach($questions as [$topic, $question, $answer])
        <details data-topic="{{ $topic }}" @if($loop->first && !$loop->parent->last) open @endif>
          <summary>{{ $question }}</summary>
          <p>{{ $answer }}</p>
        </details>
      @endforeach
    </section>
  @endforeach
  <aside>
    <div>
      <h2>Still have questions?</h2>
      <p>Can't find the answer you're looking for? Reach out to our support team or ask the community directly.</p>
    </div>
    <a class="platform-primary" href="{{ route('contact') }}">Contact Support</a>
    <a class="platform-secondary" href="{{ route('questions') }}?compose=1">Ask in Q&amp;A</a>
  </aside>
</main>
</div>
@include('partials.site-footer')
</body>
</html>
