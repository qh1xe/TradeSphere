<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ ($settingsPage ?? false) ? 'Profile & account settings' : 'My profile' }} | TradeSphere</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('main.css') }}">
    <link rel="stylesheet" href="{{ asset('auth.css') }}">
    <link rel="stylesheet" href="{{ asset('profile.css') }}">
    <link rel="stylesheet" href="{{ asset('profile-stats.css') }}">
    <link rel="stylesheet" href="{{ asset('moderation.css') }}">
    <link rel="stylesheet" href="{{ asset('community.css') }}">
    <link rel="stylesheet" href="{{ asset('profile-activity.css') }}">
    @vite('resources/js/app.js')
    <link rel="stylesheet" href="{{ asset('site-theme.css') }}">
    <link rel="stylesheet" href="{{ asset('site-chrome.css') }}">
    <link rel="stylesheet" href="{{ asset('responsive.css') }}">
    <link rel="stylesheet" href="{{ asset('terminal.css') }}">
    <link rel="stylesheet" href="{{ asset('profile-layout.css') }}">
    @include('partials.theme')
    @if($settingsPage ?? false)
        <link rel="stylesheet" href="{{ asset('profile-settings.css') }}">
    @endif
</head>
<body @class(['auth-page', 'terminal-page', 'terminal-info', 'profile-page', 'profile-dashboard' => !($settingsPage ?? false)])>
@include('partials.terminal-nav')
<div class="terminal-info-layout">
    @include('partials.terminal-sidebar')
    <div class="profile-page-content">
    <main>
        <section class="profile-shell" aria-labelledby="page-title">
            @if($settingsPage ?? false)
            <a class="profile-settings-back" href="{{ route('profile') }}">&larr; Back to my profile</a>
            <header class="profile-settings-header">
                <div><p class="profile-eyebrow">MAKE IT YOURS</p>
            <h1 id="page-title">Profile &amp; account settings</h1><p class="profile-page-intro">Manage your social links and private account details.</p></div>
                <nav class="profile-section-links" aria-label="Profile settings sections"><a href="{{ route('profile') }}#profile-form">About you</a><a href="#account-security">Account security</a><a href="#contact-settings">Email &amp; phone</a><a href="#social-links-form">Social links</a></nav>
            </header>
            @else
            <p class="profile-eyebrow">YOUR TRADESPHERE <span>/ TERMINAL IDENTITY</span></p>
            <h1 id="page-title">My profile</h1><p class="profile-page-intro">View your community activity, connections, and course progress.</p>
            @endif
            <p id="profile-status" role="status">Loading your profile…</p>
            <noscript><p>Enable JavaScript to view your profile. <a href="/login">Log in</a></p></noscript>
            <div id="profile-content" class="profile-grid" hidden>
                @unless($settingsPage ?? false)
                <p class="profile-session">Session active</p>
                @endunless
                <div class="profile-owner-tools">
                    @include('partials.owner-tools')
                    @unless($settingsPage ?? false)
                        <nav class="profile-owner-shortcuts" aria-label="Owner shortcuts">
                            <a href="#owner-member-search" data-open-owner-panel><span aria-hidden="true">♙</span><strong>Manage members</strong><small>Search accounts and permissions</small></a>
                            <a href="{{ url('community') }}#discussions"><span aria-hidden="true">⚑</span><strong>Moderate discussions</strong><small>Review posts and comments</small></a>
                            <a href="#profile-learning-title"><span aria-hidden="true">▥</span><strong>Course progress</strong><small>View your learning dashboard</small></a>
                        </nav>
                    @endunless
                </div>
                <aside class="profile-summary">
<section id="avatar-picker" class="avatar-picker" hidden aria-label="Your profile picture">
<span data-avatar-preview class="account-picture" aria-hidden="true"></span>
@unless($settingsPage ?? false)
<p class="profile-card-label">YOUR TRADER PROFILE</p>
@endunless
<details class="profile-photo-options"><summary>Change photo</summary><label for="account-picture-file">Profile picture</label>
<input id="account-picture-file" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="avatar-help">
<p id="avatar-help">JPG, PNG or WebP, up to 5 MB. Visible to signed-in members.</p>
<button type="button" disabled>Save picture</button><p role="status" aria-live="polite"></p></details></section>
                    <div class="profile-identity">
                    @if($settingsPage ?? false)
                    <p class="profile-card-label">YOUR TRADER PROFILE</p>
                    @endif
                    <details class="profile-identity-editor" data-identity-editor="display_name">
                        <summary title="Change display name"><h2 id="profile-heading"></h2><span class="identity-edit-hint" aria-hidden="true">Edit</span></summary>
                        <form class="identity-edit-form">
                            <label for="profile-name">Display name</label><input id="profile-name" autocomplete="nickname" maxlength="255" required>
                            <div class="identity-edit-actions"><button type="submit">Save</button><button type="button" data-identity-cancel>Cancel</button></div>
                            <p role="status" aria-live="polite"></p>
                        </form>
                    </details>
                    <span id="community-owner-badge" class="owner-badge" hidden>Site owner</span>
                    <span id="profile-trusted-badge"></span>
                    <details class="profile-identity-editor" data-identity-editor="username">
                        <summary title="Change username"><span id="profile-handle" style="overflow-wrap: anywhere"></span><span class="identity-edit-hint" aria-hidden="true">Edit</span></summary>
                        <form class="identity-edit-form">
                            <label for="profile-username">Username</label><input id="profile-username" autocomplete="username" maxlength="50" required aria-describedby="profile-username-note" autocapitalize="none" spellcheck="false">
                            <p id="profile-username-note"></p>
                            <div class="identity-edit-actions"><button type="submit">Save</button><button type="button" data-identity-cancel>Cancel</button></div>
                            <p role="status" aria-live="polite"></p>
                        </form>
                    </details>
                    <p class="profile-member">TradeSphere member</p></div>
                    <dl class="profile-stats" aria-label="Your community stats" aria-live="polite">
                        <div><dt>Following</dt><dd data-profile-stat="following">…</dd></div>
                        <div><dt>Followers</dt><dd data-profile-stat="followers">…</dd></div>
                        <div><dt>Likes</dt><dd data-profile-stat="likes" title="Likes received on your posts">…</dd></div>
                    </dl>
                    <div class="profile-email"><span>Account email · Only visible to you</span><p id="profile-email"></p></div>
                    <a class="profile-community profile-explore" href="{{ url('community') }}">Explore the community &rarr;</a>
                    <div class="profile-account-actions">
                    <a class="profile-community" href="{{ route('messages') }}">Your messages &rarr;</a>
                    @unless($settingsPage ?? false)
                    <a class="profile-settings-button" href="{{ route('profile.settings') }}">Profile &amp; account settings &rarr;</a>
                    @endunless
                    </div>
                    <button id="profile-signout" type="button" class="profile-logout">Log out</button>
                </aside>
                @unless($settingsPage ?? false)
                    <div class="profile-dashboard-main">
                    <section class="profile-learning" data-profile-learning aria-labelledby="profile-learning-title">
                        <header class="profile-dashboard-section">
                            <h2 id="profile-learning-title">Your learning</h2>
                            <span class="profile-section-badge" data-learning-summary></span>
                            <a class="profile-learning-all" href="{{ route('course.library') }}">Browse library &rarr;</a>
                        </header>
                        <div class="profile-learning-list">
                            @foreach(config('courses') as $courseId => $course)
                            <article class="profile-learning-course" data-learning-course="{{ $courseId }}">
                                @if($loop->first)
                                    <a class="profile-course-cover" href="{{ route('course.show', ['courseId' => $courseId]) }}" aria-label="Open {{ $course['title'] }}">
                                        <span class="profile-course-preview-bar" aria-hidden="true">● ● ●</span>
                                        <span class="profile-section-badge">Core curriculum</span>
                                        <strong>{{ $course['title'] }}</strong>
                                        <span class="profile-course-preview-description">{{ $course['description'] }}</span>
                                    </a>
                                @endif
                                <div class="profile-course-details">
                                    @if($loop->first)
                                        <h3 class="profile-card-label">Module progress</h3>
                                    @else
                                        <h3>{{ $course['title'] }}</h3>
                                        <p>{{ $course['description'] }}</p>
                                    @endif
                                    <div class="profile-course-progress">
                                        <span data-learning-label></span>
                                        <progress data-learning-bar max="100" aria-label="Course completion"></progress>
                                    </div>
                                    <a data-learning-action href="{{ route('course.show', ['courseId' => $courseId]) }}">Open course &rarr;</a>
                                </div>
                            </article>
                            @endforeach
                        </div>
                        <p class="profile-learning-sync" data-learning-note role="status"></p>
                    </section>
                <details class="profile-about-dropdown" open>
                <summary><span><span class="profile-card-label">PUBLIC PROFILE</span>Make yourself known</span><span class="profile-about-chevron" aria-hidden="true">&#8964;</span></summary>
                <form id="profile-form" class="profile-editor profile-about-editor">
                    <p class="profile-intro" id="profile-note">Your username, display name, bio and trading interests are visible to other signed-in members. Display names do not have to be unique.</p>
                    <div class="auth-field"><label for="profile-bio">About you</label><textarea id="profile-bio" rows="4" maxlength="2000" placeholder="Tell the community a little about yourself…" aria-describedby="profile-note"></textarea></div>
                    <div class="auth-field"><label for="profile-interests">Trading interests</label><textarea id="profile-interests" rows="2" maxlength="1000" placeholder="For example: forex, stocks, technical analysis"></textarea></div>
                    <button id="profile-save" type="submit" disabled>Save changes</button>
                </form>
                </details>
                @include('partials.profile-activity', ['activityHeading' => 'Recent activity'])
                    </div>
                @endunless
                @if($settingsPage ?? false)
                <div class="profile-settings-grid">

                <section id="contact-settings" class="profile-editor profile-contacts" aria-labelledby="contact-heading">
                    <h2 id="contact-heading">Email &amp; phone</h2>
                    <p><a href="{{ route('password.request') }}">Reset your password</a></p>
                    <p class="profile-intro">Only visible to you. Changes require verification before your new contact details become active.</p>
                    <p id="contact-status" role="status" aria-live="polite"></p>
                    <form id="contact-email-form"><h3>Email address</h3>
                        <p id="contact-current-email"></p>
                        <p id="contact-pending-email" role="status"></p>
                        <div class="auth-field"><label for="contact-email">New email address</label><input id="contact-email" type="email" autocomplete="email" required maxlength="254"></div>
                        <button type="submit">Send confirmation email</button>
                    </form>
                    <form id="contact-phone-form"><h3>Phone number</h3>
                        <p id="contact-current-phone"></p>
                        <div class="auth-field"><label for="contact-country">Your country</label><select id="contact-country" autocomplete="country" required><option value="">Select your country</option></select></div>
                        <div class="auth-field"><label for="contact-phone">Phone number</label><input id="contact-phone" type="tel" autocomplete="tel" required maxlength="30" placeholder="+31612345678" aria-describedby="contact-phone-help"><p id="contact-phone-help" class="profile-intro">Include your country code. To resend a code, submit the same number again.</p></div>
                        <button type="submit">Send verification code</button>
                        <p class="profile-intro">The number must match your selected country and be able to receive text messages.</p>
                    </form>
                    <form id="contact-verify-form" hidden>
                        <p id="contact-pending-phone"></p>
                        <div class="auth-field"><label for="contact-code">SMS verification code</label><input id="contact-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" minlength="6" maxlength="10" required></div>
                        <button type="submit">Verify phone number</button>
                    </form>
                </section>
                <section id="account-security" class="profile-editor" aria-labelledby="account-security-heading">
                    <div><h2 id="account-security-heading">Account security</h2>
                        <p class="profile-intro">Only one authenticator can be active. Remove it before switching apps.</p></div>
                    <p id="account-security-status" role="status"></p>
                    <button id="authenticator-add" hidden type="button" disabled>Add authenticator app</button>
                    <div id="authenticator-options" hidden>
                        <label for="authenticator-provider">Choose an authenticator</label>
                        <select id="authenticator-provider" required disabled>
                            <option value="">Select an app</option>
                            <option value="microsoft">Microsoft Authenticator</option>
                            <option value="other">Authenticator app (other)</option>
                        </select>
                    </div>
                    <form id="authenticator-setup" hidden>
                        <p id="authenticator-instructions" aria-live="polite"></p>
                        <img id="authenticator-qr" width="180" height="180" alt="Authenticator setup QR code">
                        <p>Setup key <code id="authenticator-secret"></code></p>
                        <label for="authenticator-code">Six-digit code</label>
                        <input id="authenticator-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required>
                        <button type="submit">Verify authenticator</button>
                        <button id="authenticator-cancel" type="button">Cancel setup</button>
                    </form>
                    <ul id="authenticator-list" aria-live="polite"></ul>
                    <button id="signout-everywhere" type="button">Sign out of all devices</button>
                </section>
                <form id="social-links-form" class="profile-editor" aria-labelledby="social-links-heading">
                    <p class="profile-card-label">CONNECTIONS</p><h2 id="social-links-heading">Find me on</h2>
                    <p class="profile-intro">Add links to your social profiles. These are visible to signed-in members. Use a full HTTPS URL; clear a field to remove a link. For Discord, use a profile or server invite link.</p>
                    <button type="submit" disabled>Save social links</button>
                    <p role="status" aria-live="polite"></p>
                </form>
                </div>
                @endif
            </div>
        </section>
    </main>
    @include('partials.moderation-dialog')

    </div>
</div>
@include('partials.site-footer')
</body>
</html>

