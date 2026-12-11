@php
    $socialLinks = array_filter(config('footer.social', []));
    $legalLinks = array_filter(config('footer.legal', []));
    $updatesEmail = config('mail.contact_to');
    $updatesLink = 'mailto:'.$updatesEmail.'?subject='.rawurlencode('TradeSphere community updates');
@endphp
<footer class="tradesphere-footer">
    <div class="tradesphere-footer-inner">
        <div class="tradesphere-footer-grid">
            <section class="tradesphere-footer-community" aria-label="TradeSphere community updates">
                <div class="tradesphere-footer-brand-row">
                    <a class="tradesphere-footer-brand" href="{{ url('/') }}">
                        <span class="platform-symbol" aria-hidden="true">hub</span>
                        TradeSphere
                    </a>
                    <a class="tradesphere-footer-badge" href="{{ url('/community') }}">Community Online</a>
                </div>
                <p>Connecting traders through ideas, questions, and conversation.</p>
                <a data-footer-updates-link href="{{ $updatesLink }}">Request community updates by email</a>
                <form data-footer-updates action="{{ $updatesLink }}" hidden>
                    <label for="footer-updates-email">Community Updates</label>
                    <div class="tradesphere-footer-fields">
                        <input id="footer-updates-email" type="email" name="email" autocomplete="email" placeholder="trader@domain.io" maxlength="254" required>
                        <button type="submit" aria-describedby="footer-updates-help">Subscribe</button>
                    </div>
                    <small id="footer-updates-help">Opens your email app to request updates.</small>
                </form>
            </section>
            <nav aria-label="Explore">
                <h2>Explore</h2>
                <a href="{{ url('/') }}">Home</a>
                <a href="{{ url('/community') }}">Community</a>
                <a href="{{ url('/learn-to-trade') }}">Learn to Trade</a>
                <a href="{{ url('/about-us') }}">About us</a>
            </nav>
            <nav aria-label="Support">
                <h2>Support</h2>
                <a href="{{ route('contact') }}">Contact us</a>
                <a href="{{ route('faq') }}">FAQ</a>
            </nav>
            @if ($socialLinks)
                <nav aria-label="Follow TradeSphere">
                    <h2>Follow</h2>
                    @foreach ($socialLinks as $label => $url)
                        <a href="{{ $url }}">{{ $label }}</a>
                    @endforeach
                </nav>
            @endif
        </div>
        <div class="tradesphere-footer-bottom">
            <small>&copy; {{ now()->year }} TradeSphere. All rights reserved.</small>
            @if ($legalLinks)
                <nav aria-label="Legal">
                    @foreach ($legalLinks as $label => $url)
                        <a href="{{ $url }}">{{ $label }}</a>
                    @endforeach
                </nav>
            @endif
        </div>
    </div>
</footer>
