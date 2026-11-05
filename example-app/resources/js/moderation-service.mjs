export const moderationActions = {
    warn: 'Warn account', suspend: 'Suspend account', restore: 'Restore account',
    delete_post: 'Delete post', delete_comment: 'Delete comment',
};

export async function moderate(client, action, target, reason, days = null) {
    if (!Object.hasOwn(moderationActions, action)) throw new Error('Choose a valid moderation action.');
    const text = reason.trim();
    if (!text || text.length > 1000) throw new Error('Enter a reason between 1 and 1000 characters.');
    const contentAction = action.startsWith('delete_');
    if (contentAction ? !/^[1-9]\d*$/.test(String(target)) : !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target)) {
        throw new Error('This account or content cannot be moderated.');
    }
    if (['warn', 'suspend'].includes(action) && days !== null && ![1, 7, 30].includes(days)) throw new Error('Choose a valid warning or suspension duration.');
    const {error} = await client.rpc('moderate_community', {
        p_action: action, p_reason: text, p_user_id: contentAction ? null : target,
        p_content_id: contentAction ? String(target) : null, p_days: ['warn', 'suspend'].includes(action) ? days : null,
    });
    if (error) throw new Error(error.message || 'The moderation action could not be saved.');
}

export async function ownerAccess(client) {
    const {data, error} = await client.rpc('is_site_owner');
    if (error) {
        if (error.code === 'PGRST202' || error.code === '42883') return false;
        throw new Error('Moderation permissions could not be checked. Please refresh to retry.');
    }
    return data === true;
}

export function moderationDuration(entry, now = Date.now()) {
    if (!['warn', 'suspend'].includes(entry.action)) return '';
    if (entry.until_at == null) return 'Duration not recorded';
    if (entry.until_at === 'infinity') return entry.action === 'warn' ? 'No expiry' : 'Until restored';
    const expiry = Date.parse(entry.until_at);
    if (!Number.isFinite(expiry)) return 'Duration not recorded';
    const duration = entry.duration_days ? `${entry.duration_days} ${entry.duration_days === 1 ? 'day' : 'days'} · ` : '';
    return `${duration}${expiry <= now ? 'Expired' : 'Expires'} ${new Date(expiry).toLocaleString()}`;
}