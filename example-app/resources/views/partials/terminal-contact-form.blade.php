<section class="contact-form-card" id="inquiry" aria-labelledby="contact-form-title">
      <p class="contact-eyebrow">CONTACT</p>
      <h2 id="contact-form-title">What’s on your mind?</h2>
      @if (session('contact_sent'))
        <p class="contact-success" role="status">Thanks for reaching out. Your message has been sent to our team.</p>
      @endif
      @if ($errors->any())
        <div class="contact-errors" role="alert"><p>Please check your message:</p><ul>@foreach ($errors->all() as $error)<li>{{ $error }}</li>@endforeach</ul></div>
      @endif
      <form method="POST" action="{{ route('contact.send') }}">
        @csrf
        @if (request()->is('about-us'))
          <input type="hidden" name="return_to" value="about">
        @endif
        <div class="contact-fields">
          <div><label for="contact-name">Your name</label><input id="contact-name" name="name" value="{{ old('name') }}" autocomplete="name" maxlength="100" required></div>
          <div><label for="contact-email">Email address</label><input id="contact-email" name="email" type="email" value="{{ old('email') }}" autocomplete="email" maxlength="254" required></div>
        </div>
        <label for="contact-topic">What’s it about?</label>
        <select id="contact-topic" name="topic" required>
          <option value="">Choose a topic</option>
          @foreach (['General question', 'Platform support', 'Course suggestion', 'Feedback', 'Other'] as $topic)
            <option value="{{ $topic }}" @selected(old('topic') === $topic)>{{ $topic }}</option>
          @endforeach
        </select>
        <div id="contact-other-topic-field" @if(old('topic') !== 'Other') hidden @endif>
          <label for="contact-other-topic">What topic would you like to discuss?</label>
          <input id="contact-other-topic" name="other_topic" value="{{ old('other_topic') }}" maxlength="120" @if(old('topic') === 'Other') required @else disabled @endif>
        </div>
        <label for="contact-message">Your message</label>
        <textarea id="contact-message" name="message" rows="6" minlength="10" maxlength="5000" required placeholder="Tell us a little more…">{{ old('message') }}</textarea>
        <p class="contact-privacy">We’ll use your email address to respond to your message.</p>
        <button type="submit">Send message <span aria-hidden="true">↗</span></button>
      </form>
    </section>
