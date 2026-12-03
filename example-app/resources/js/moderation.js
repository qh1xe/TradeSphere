import { moderate, moderationActions, ownerAccess, moderationDuration } from './moderation-service.mjs';
import { trustedTraders, setTrustedTrader, trustedTraderBadge } from './trusted-traders.mjs';

const node = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
};
const read = async query => { const {data, error} = await query; if (error) throw error; return data; };
const button = (text, action) => {
    const el = node('button', text); el.type = 'button'; el.addEventListener('click', action); return el;
};

export async function initializeModeration(client, user, refreshFeed = async () => {}) {
    const banner = document.getElementById('moderation-notices');
    let owner;
    try { owner = await ownerAccess(client); }
    catch (error) { banner.hidden = false; banner.textContent = error.message; return null; }
    // Keep older installations working until the migration is applied.
    const {data: allowed, error: accessError} = await client.rpc('can_participate');
    if (!accessError) {
        try {
            const notices = await read(client.from('moderation_log').select('*')
                .eq('target_user_id', user.id).in('action', ['warn', 'suspend', 'restore']).order('created_at', {ascending: false}).limit(10));
            if (allowed === false || notices.length) {
                banner.hidden = false;
                banner.append(node('h2', allowed === false ? 'Your community access is suspended' : 'Account notices'));
                if (allowed === false) {
                    const suspension = await read(client.from('account_suspensions').select('until_at,reason').eq('user_id', user.id).single());
                    const until = suspension.until_at === 'infinity' ? 'until the owner restores it' : 'until ' + new Date(suspension.until_at).toLocaleString();
                    banner.append(node('p', `You can browse, but cannot post, comment, follow, like, upload pictures or edit your profile ${until}. ${suspension.reason}`));
                }
                const details = node('details'); details.append(node('summary', 'Recent account notices'));
                for (const notice of notices) details.append(node('p', `${new Date(notice.created_at).toLocaleString()} · ${moderationActions[notice.action]}: ${notice.reason} · ${moderationDuration(notice)}`));
                banner.append(details);
            }
        } catch { banner.hidden = false; banner.textContent = 'Account notices could not load. Refresh to retry.'; }
    }
    if (!owner) return null;
    const panel = document.getElementById('owner-panel');
    panel.hidden = false;
    const ownerBadge = document.getElementById('community-owner-badge');
    if (ownerBadge) ownerBadge.hidden = false;
    const feedback = panel.querySelector('[role="status"]');
    const members = panel.querySelector('[data-owner-members]');
    const search = panel.querySelector('input');
    const memberForm = panel.querySelector('form');
    const previous = panel.querySelector('[data-owner-previous]');
    const next = panel.querySelector('[data-owner-next]');
    const pageLabel = panel.querySelector('[data-owner-page]');
    const history = panel.querySelector('[data-owner-history]');
    let page = 0, loadingMembers = false, generation = 0;
    let historyPage = 0;
    const dialog = document.getElementById('moderation-dialog');
    const form = dialog.querySelector('form');
    const reason = dialog.querySelector('textarea');
    const duration = dialog.querySelector('select');
    const errorText = dialog.querySelector('[role="alert"]');
    const cancel = dialog.querySelector('[data-moderation-cancel]');
    const submit = dialog.querySelector('[type="submit"]');
    let pending, saving = false;
    const open = (action, target, label) => {
        pending = {action, target};
        document.getElementById('moderation-title').textContent = moderationActions[action];
        document.getElementById('moderation-target').textContent = label;
        document.getElementById('moderation-effect').textContent = action.startsWith('delete_')
            ? 'This permanently removes the content. Deleting a post also removes its comments and likes.'
            : action === 'warn' ? 'This warning will be visible privately to the member and recorded in moderation history.'
            : action === 'suspend' ? 'The member can still browse, but cannot participate or change their profile during the suspension.'
            : 'This restores the member’s community access. Previous warnings remain in history.';
        form.reset(); errorText.textContent = '';
        duration.parentElement.hidden = !['warn', 'suspend'].includes(action);
        duration.options[duration.options.length - 1].textContent = action === 'warn' ? 'No expiry' : 'Until restored';
        submit.textContent = moderationActions[action];
        dialog.showModal(); reason.focus();
    };
    cancel.addEventListener('click', () => { if (!saving) dialog.close(); });
    dialog.addEventListener('cancel', event => { if (saving) event.preventDefault(); });
    dialog.addEventListener('close', () => { pending = null; });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (!pending || saving) return;
        saving = true; submit.disabled = cancel.disabled = reason.disabled = duration.disabled = true;
        errorText.textContent = '';
        try {
            await moderate(client, pending.action, pending.target, reason.value, duration.value === 'forever' ? null : Number(duration.value));
            dialog.close();
            feedback.textContent = 'Moderation action saved.';
            try { await Promise.all([refreshFeed(), loadMembers(), loadHistory(true)]); }
            catch { feedback.textContent = 'Action saved. Refresh the page to see the latest content and history.'; }
        } catch (error) { errorText.textContent = error.message; }
        finally { saving = false; submit.disabled = cancel.disabled = reason.disabled = duration.disabled = false; }
    });
    async function loadMembers() {
        const current = ++generation;
        loadingMembers = true; previous.disabled = next.disabled = true;
        let query = client.from('profiles').select('id,display_name,username').order('created_at', {ascending: false}).order('id');
        const term = search.value.trim();
        // Search literal username fragments; escaping avoids wildcard surprises.
        if (term) query = query.ilike('username', '%' + term.replace(/[\\%_]/g, '\\$&') + '%');
        try {
            const rows = await read(query.range(page * 20, page * 20 + 20));
            const ids = rows.slice(0,20).map(row => row.id);
            const suspensions = ids.length ? await read(client.from('account_suspensions').select('user_id,until_at').in('user_id', ids)) : [];
            const trusted = await trustedTraders(client);
            if (current !== generation) return;
            members.replaceChildren();
            for (const member of rows.slice(0,20)) {
                const row = node('article', undefined, 'owner-member');
                const initial = node('span', Array.from(member.display_name?.trim() || member.username || '?')[0].toLocaleUpperCase(), 'owner-member-initial');
                initial.setAttribute('aria-hidden', 'true');
                const identity = node('div', undefined, 'owner-member-identity');
                identity.append(node('strong', member.display_name), node('span', '@' + member.username));
                if (trusted?.has(member.id)) identity.append(trustedTraderBadge());
                const actions = node('div', undefined, 'owner-member-actions');
                row.append(initial, identity, actions);
                if (trusted) {
                    const toggle = button(trusted.has(member.id) ? 'Remove trusted trader' : 'Add trusted trader', async () => {
                        toggle.disabled = true;
                        try {
                            await setTrustedTrader(client, member.id, !trusted.has(member.id));
                            feedback.textContent = 'Trusted trader status updated.';
                            await Promise.all([loadMembers(), refreshFeed()]);
                        } catch(error) { feedback.textContent = error.message; }
                        finally { toggle.disabled = false; }
                    });
                    toggle.className = trusted.has(member.id) ? '' : 'owner-action-trust';
                    actions.append(toggle);
                }
                const suspension = suspensions.find(item => item.user_id === member.id && (item.until_at === 'infinity' || Date.parse(item.until_at) > Date.now()));
                identity.append(node('small', suspension
                    ? 'Suspended · ' + moderationDuration({...suspension, action: 'suspend'})
                    : member.id === user.id ? 'Your owner account' : 'Standard member · Active',
                suspension ? 'owner-suspended' : undefined));
                if (member.id !== user.id) {
                    for (const action of ['warn', suspension ? 'restore' : 'suspend']) {
                        const control = button(moderationActions[action], () => open(action, member.id, member.display_name + ' (@' + member.username + ')'));
                        if (action === 'suspend') control.className = 'owner-action-suspend';
                        actions.append(control);
                    }
                }
                members.append(row);
            }
            if (!members.childElementCount) members.append(node('p', 'No members found.'));
            previous.disabled = page === 0; next.disabled = rows.length <= 20;
            pageLabel.textContent = `Page ${String(page + 1).padStart(2, '0')}`;
        } finally { if (current === generation) loadingMembers = false; }
    }
    async function loadHistory(reset = false) {
        if (reset) historyPage = 0;
        const entries = await read(client.from('moderation_log').select('*').order('created_at', {ascending: false}).order('id', {ascending: false}).range(historyPage * 20, historyPage * 20 + 19));
        if (reset) history.replaceChildren();
        const ids = [...new Set(entries.flatMap(entry => [entry.target_user_id, entry.actor_id]).filter(Boolean))];
        const profiles = ids.length ? await read(client.from('profiles').select('id,username').in('id', ids)) : [];
        const name = id => profiles.find(profile => profile.id === id)?.username || id || 'Deleted account';
        for (const entry of entries) {
            const item = node('li');
            item.append(node('strong', moderationActions[entry.action] + ' · @' + name(entry.target_user_id)), node('p', entry.reason + (moderationDuration(entry) ? ' · ' + moderationDuration(entry) : '')), node('small', `${new Date(entry.created_at).toLocaleString()} · by ${name(entry.actor_id)}${entry.content_id ? ' · content #' + entry.content_id : ''}`));
            history.append(item);
        }
        panel.querySelector('[data-owner-more-history]').hidden = entries.length < 20;
        if (reset && !entries.length) history.append(node('li', 'No moderation actions yet.'));
    }
    const handle = task => async () => { try { await task(); } catch { feedback.textContent = 'Owner tools could not load. Please retry.'; } };
    memberForm.addEventListener('submit', event => { event.preventDefault(); page = 0; handle(loadMembers)(); });
    previous.addEventListener('click', handle(async () => { if (!loadingMembers && page > 0) { page--; await loadMembers(); } }));
    next.addEventListener('click', handle(async () => { if (!loadingMembers) { page++; await loadMembers(); } }));
    panel.querySelector('[data-owner-more-history]').addEventListener('click', async event => {
        event.target.disabled = true;
        try { historyPage++; await loadHistory(); } catch { historyPage--; feedback.textContent = 'History could not load. Please retry.'; }
        finally { event.target.disabled = false; }
    });
    await handle(() => Promise.all([loadMembers(), loadHistory(true)]))();
    return { post(post, header) {
        if (post.demo) return;
        const menu = node('details', undefined, 'owner-content-menu');
        menu.append(node('summary', 'Moderate'));
        menu.append(button('Delete post', () => open('delete_post', post.id, 'Post #' + post.id)));
        if (post.user_id !== user.id) menu.append(button('Warn author', () => open('warn', post.user_id, 'Author of post #' + post.id)), button('Suspend author', () => open('suspend', post.user_id, 'Author of post #' + post.id)));
        header.append(menu);
    }, comment(comment, container) {
        if (!comment.id || String(comment.id).startsWith('demo')) return;
        container.append(button('Delete comment', () => open('delete_comment', comment.id, 'Comment #' + comment.id)));
    } };
}
