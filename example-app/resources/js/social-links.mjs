export const socialPlatforms = {
    instagram: ['Instagram', ['instagram.com']],
    tiktok: ['TikTok', ['tiktok.com']],
    reddit: ['Reddit', ['reddit.com']],
    discord: ['Discord', ['discord.com', 'discord.gg']],
    youtube: ['YouTube', ['youtube.com', 'youtu.be']],
    x: ['X', ['x.com', 'twitter.com']],
};

export function validateSocialLink(platform, value) {
    const setting = socialPlatforms[platform];
    if (!setting) throw new Error('Unknown social platform.');
    if (!value.trim()) return '';
    let url;
    try { url = new URL(value.trim()); } catch { throw new Error(`Enter a full HTTPS link for ${setting[0]}.`); }
    if (url.protocol !== 'https:' || url.username || url.password || url.port || value.length > 500
        || !setting[1].some(host => url.hostname === host || url.hostname.endsWith('.' + host))) {
        throw new Error(`Enter a valid HTTPS ${setting[0]} link.`);
    }
    return url.href;
}

export async function loadSocialLinks(client, id) {
    const { data, error } = await client.from('profile_social_links').select('links').eq('user_id', id).maybeSingle();
    if (error) throw error;
    return data?.links || {};
}

export async function renderSocialLinks(root, client, id, isCurrent = () => true) {
    if (!root) return;
    root.replaceChildren();
    root.hidden = true;
    try {
        const links = await loadSocialLinks(client, id);
        if (!isCurrent()) return;
        for (const [platform, [label]] of Object.entries(socialPlatforms)) {
            if (!links[platform]) continue;
            try {
                const anchor = document.createElement('a');
                anchor.href = validateSocialLink(platform, links[platform]);
                anchor.textContent = label;
                anchor.target = '_blank';
                anchor.rel = 'noopener noreferrer';
                anchor.setAttribute('aria-label', `${label} (opens in a new tab)`);
                root.append(anchor);
            } catch { /* Ignore invalid stored links. */ }
        }
        root.hidden = !root.childElementCount;
    } catch { /* Optional links must not prevent a profile from loading. */ }
}

export async function initializeSocialEditor(client, userId) {
    const form = document.getElementById('social-links-form');
    if (!form) return;
    const status = form.querySelector('[role="status"]');
    const button = form.querySelector('button');
    for (const [platform, [label, hosts]] of Object.entries(socialPlatforms)) {
        const field = document.createElement('div'); field.className = 'auth-field';
        const caption = document.createElement('label'); caption.htmlFor = `social-${platform}`; caption.textContent = label;
        const input = document.createElement('input'); input.id = caption.htmlFor; input.name = platform;
        input.type = 'url'; input.maxLength = 500; input.placeholder = `https://${hosts[0]}/…`;
        field.append(caption, input); form.insertBefore(field, button);
    }
    try {
        const links = await loadSocialLinks(client, userId);
        for (const platform of Object.keys(socialPlatforms)) form.elements.namedItem(platform).value = links[platform] || '';
        button.disabled = false;
    } catch {
        status.textContent = 'Social links are unavailable. Apply the social links database migration to enable them.';
        return;
    }
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (button.disabled || !form.reportValidity()) return;
        button.disabled = true;
        try {
            const links = {};
            for (const platform of Object.keys(socialPlatforms)) {
                const value = validateSocialLink(platform, form.elements.namedItem(platform).value);
                if (value) links[platform] = value;
            }
            const { error } = await client.from('profile_social_links').upsert({ user_id: userId, links });
            if (error) throw new Error('Social links could not be saved. Please try again.');
            status.textContent = 'Your social links have been saved.';
        } catch (error) { status.textContent = error.message; }
        finally { button.disabled = false; }
    });
}
