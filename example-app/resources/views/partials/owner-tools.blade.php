<section id="moderation-notices" class="moderation-notices" hidden aria-label="Account notices"></section>
<details id="owner-panel" class="owner-panel" hidden>
<summary>Owner tools <span>Manage your community</span></summary>
<p role="status" aria-live="polite"></p>
<p class="owner-community-link"><a href="{{ url('community') }}">Moderate posts and comments in Community &rarr;</a></p>
<h2>Members</h2>
<form class="owner-search"><label for="owner-member-search">Find an account by username</label><input id="owner-member-search" type="search" maxlength="50" placeholder="Search username"><button type="submit">Search</button></form>
<div data-owner-members></div>
<div class="owner-pagination"><button type="button" data-owner-previous>Previous members</button><button type="button" data-owner-next>Next members</button></div>
<details class="owner-history"><summary>Moderation history</summary><ol data-owner-history></ol><button type="button" data-owner-more-history>Load older actions</button></details>
</details>
