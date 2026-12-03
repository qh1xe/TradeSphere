<section id="moderation-notices" class="moderation-notices" hidden aria-label="Account notices"></section>
<details id="owner-panel" class="owner-panel" hidden>
<summary>
    <span class="owner-tools-title">Owner tools <small>Elevated access</small></span>
    <span class="owner-tools-toggle"><span class="owner-tools-expand">Expand</span><span class="owner-tools-collapse">Collapse</span><span class="owner-tools-chevron" aria-hidden="true"></span></span>
</summary>
<div class="owner-tools-body">
<div class="owner-tools-feedback">
    <p role="status" aria-live="polite"></p>
    <a href="{{ url('community') }}">Moderate posts and comments in Community &rarr;</a>
</div>
<h2>Members</h2>
<form class="owner-search"><label for="owner-member-search">Find an account by username</label><input id="owner-member-search" type="search" maxlength="50" placeholder="Search username"><button type="submit">Search</button></form>
<div data-owner-members></div>
<div class="owner-pagination"><button type="button" data-owner-previous>Previous members</button><span data-owner-page aria-live="polite"></span><button type="button" data-owner-next>Next members</button></div>
<details class="owner-history"><summary>Moderation history</summary><ol data-owner-history></ol><button type="button" data-owner-more-history>Load older actions</button></details>
</div>
</details>
