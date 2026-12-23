import { getSupabase } from './supabase';
import { queryWithAvatar, renderAvatar } from './avatar.mjs';

const directory = document.querySelector('[data-trader-directory]');
if (directory) loadDirectory();

async function loadDirectory() {
    const status = directory.querySelector('[role="status"]');
    const search = directory.querySelector('input');
    const grid = directory.querySelector('.platform-grid');
    try {
        const client = getSupabase();
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        const user = data.session?.user;
        if (!user) {
            directory.querySelector('[data-signin]').hidden = false;
            status.textContent = 'Sign in to discover and follow traders.';
            return;
        }

        const following = new Set();
        const profiles = [];
        for (let offset = 0; ; offset += 100) {
            const page = await queryWithAvatar(avatar => client.from('profiles')
                .select(avatar ? 'id,display_name,avatar_path' : 'id,display_name')
                .neq('id', user.id).order('created_at', { ascending: false }).order('id')
                .range(offset, offset + 99));
            if (page.error) throw page.error;
            if (!page.data.length) break;
            const follows = await client.from('follows').select('followed_id')
                .eq('follower_id', user.id).in('followed_id', page.data.map(p => p.id));
            if (follows.error) throw follows.error;
            follows.data.forEach(row => following.add(row.followed_id));
            profiles.push(...page.data);
            if (page.data.length < 100) break;
        }

        function card(person) {
            const node = document.createElement('article');
            node.className = 'terminal-panel platform-mentor';
            const name = person.display_name || 'Trader';
            const avatar = document.createElement('span');
            avatar.className = 'platform-monogram';
            avatar.setAttribute('aria-hidden', 'true');
            renderAvatar(avatar, client, person.avatar_path, name);
            const heading = document.createElement('h3');
            heading.textContent = name;
            const profile = document.createElement('a');
            profile.href = '/members/' + encodeURIComponent(person.id);
            profile.textContent = 'View profile →';
            const button = document.createElement('button');
            button.type = 'button';
            function update() {
                const active = following.has(person.id);
                button.textContent = active ? 'Following' : 'Follow';
                button.className = active ? 'platform-secondary' : 'platform-primary';
                button.setAttribute('aria-label', (active ? 'Unfollow ' : 'Follow ') + name);
            }
            update();
            button.addEventListener('click', async () => {
                button.disabled = true;
                try {
                    const active = following.has(person.id);
                    const query = client.from('follows');
                    const result = active
                        ? await query.delete().eq('follower_id', user.id).eq('followed_id', person.id)
                        : await query.insert({ follower_id: user.id, followed_id: person.id });
                    if (result.error) throw result.error;
                    if (active) following.delete(person.id);
                    else following.add(person.id);
                    update();
                    status.textContent = active ? 'Unfollowed ' + name + '.' : 'Now following ' + name + '.';
                } catch {
                    status.textContent = 'Could not update your following list. Please try again.';
                } finally {
                    button.disabled = false;
                }
            });
            node.append(avatar, heading, profile, button);
            return node;
        }

        const cards = new Map();
        function render() {
            const term = search.value.trim().toLowerCase();
            const matches = profiles.filter(p => (p.display_name || 'Trader').toLowerCase().includes(term));
            const visible = matches.slice(0, limit);
            grid.replaceChildren(...visible.map(p => {
                if (!cards.has(p.id)) cards.set(p.id, card(p));
                return cards.get(p.id);
            }));
            more.hidden = visible.length >= matches.length;
            status.textContent = matches.length ? `Showing ${visible.length} of ${matches.length} traders`
                : term ? 'No traders match your search.' : 'No other members yet.';
        }
        let limit = 24;
        const more = document.createElement('button');
        more.className = 'platform-secondary';
        more.textContent = 'Show more traders';
        grid.after(more);
        more.addEventListener('click', () => { limit += 24; render(); });
        search.disabled = false;
        search.addEventListener('input', () => { limit = 24; render(); });
        render();
    } catch {
        status.textContent = 'Could not load traders. Please refresh to try again.';
    }
}
