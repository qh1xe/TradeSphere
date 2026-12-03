import { trustedTraders } from './trusted-traders.mjs';
import { getSupabase } from './supabase';

const directory = document.querySelector('[data-mentor-directory]');

if (directory) {
    const search = directory.querySelector('[data-mentor-search]');
    const status = directory.querySelector('[data-mentor-status]');
    const results = directory.querySelector('[data-mentor-results]');

    function mentorCard(mentor) {
        const card = document.createElement('article');
        card.className = 'terminal-panel platform-mentor';
        const name = mentor.display_name || 'TradeSphere member';
        const avatar = document.createElement('span');
        avatar.className = 'platform-monogram';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = Array.from(name.trim())[0]?.toUpperCase() || 'T';
        const heading = document.createElement('h3');
        heading.textContent = name;
        const badge = document.createElement('p');
        badge.className = 'platform-label';
        badge.textContent = 'Trusted trader';
        const profile = document.createElement('a');
        profile.href = '/members/' + encodeURIComponent(mentor.user_id);
        profile.textContent = 'View profile →';
        card.append(avatar, heading, badge, profile);
        return card;
    }

    async function loadDirectory() {
        try {
            const client = getSupabase();
            const { data: sessionData, error: sessionError } = await client.auth.getSession();
            if (sessionError) throw sessionError;
            if (!sessionData.session) {
                directory.querySelector('[data-mentor-signin]').hidden = false;
                status.textContent = 'Sign in to see the mentor directory.';
                return;
            }

            const approved = await trustedTraders(client);
            if (!approved) throw new Error('Trusted trader lookup failed');
            const data = [];
            const ids = [...approved];
            for (let offset = 0; offset < ids.length; offset += 100) {
                const { data: profiles, error } = await client.from('profiles')
                    .select('id,display_name').in('id', ids.slice(offset, offset + 100));
                if (error) throw error;
                data.push(...profiles.map(profile => ({user_id: profile.id, display_name: profile.display_name})));
            }
            data.sort((left, right) => (left.display_name || '').localeCompare(right.display_name || ''));
            const render = () => {
                const query = search.value.trim().toLowerCase();
                const matches = data.filter(mentor => (mentor.display_name || 'TradeSphere member').toLowerCase().includes(query));
                results.replaceChildren(...matches.map(mentorCard));
                status.textContent = matches.length
                    ? `${matches.length} trusted ${matches.length === 1 ? 'trader' : 'traders'}`
                    : query ? 'No traders match your search.' : 'No trusted traders are listed yet.';
            };
            search.disabled = false;
            search.addEventListener('input', render);
            render();
        } catch {
            status.textContent = 'The mentor directory is currently unavailable.';
        }
    }

    loadDirectory();
}
