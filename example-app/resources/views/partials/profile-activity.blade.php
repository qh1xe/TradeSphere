<section class="profile-activity" data-profile-activity aria-label="Profile posts">
    @isset($activityHeading)
    <header class="profile-dashboard-section">
        <h2 class="profile-activity-heading">{{ $activityHeading }}</h2>
        <label class="profile-activity-filter">Show
            <select data-activity-filter><option value="posts">Posts</option><option value="reposts">Reposts</option></select>
        </label>
    </header>
    @else
    <nav class="profile-activity-tabs" aria-label="Profile activity">
        <button type="button" data-activity-tab="posts" aria-pressed="true">Posts</button>
        <button type="button" data-activity-tab="reposts" aria-pressed="false">Reposts</button>
    </nav>
    <h2 data-activity-title>Posts</h2>
    @endisset
    <p data-activity-status role="status" aria-live="polite"></p>
    <div data-activity-posts tabindex="0" role="region" aria-label="Posts and reposts"></div>
    <button type="button" data-activity-more hidden>Load more</button>
</section>
