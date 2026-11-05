import { PHOTO_BUCKET } from './post-photo.mjs';

function requireOwner(post, userId) {
    if (!userId || post.user_id !== userId) throw new Error('You can only manage your own posts.');
}

export function postEditError(post, now = Date.now()) {
    if (post.updated_at) return 'Posts can only be edited once.';
    const created = Date.parse(post.created_at);
    if (!Number.isFinite(created) || now < created || now >= created + 14 * 24 * 60 * 60 * 1000) {
        return 'Posts can only be edited within 14 days of publishing.';
    }
    return '';
}

export async function editPost(client, post, userId, body) {
    requireOwner(post, userId);
    const eligibilityError = postEditError(post);
    if (eligibilityError) throw new Error(eligibilityError);
    const text = body.trim();
    if (!text || text.length > 5100) throw new Error('Enter between 1 and 5,100 characters.');
    const {data, error} = await client.from('posts')
        .update({body: text, updated_at: new Date().toISOString()})
        .eq('id', post.id).eq('user_id', userId).is('updated_at', null)
        .gt('created_at', new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString())
        .select('id,body,updated_at').single();
    if (error || !data) throw new Error('Your changes could not be saved. The post may have been deleted. Please try again.');
    return data;
}

export async function deletePost(client, post, userId) {
    requireOwner(post, userId);
    const {data, error} = await client.from('posts').delete()
        .eq('id', post.id).eq('user_id', userId).select('*').single();
    if (error || !data) throw new Error('The post could not be deleted. Please refresh and try again.');
    // Only clean up an owned file after the database confirms deletion.
    if (data.photo_path?.startsWith(`${userId}/`)) {
        try {
            const removed = await client.storage.from(PHOTO_BUCKET).remove([data.photo_path]);
            if (removed.error) return {photoCleanupFailed: true};
        } catch { return {photoCleanupFailed: true}; }
    }
    return {photoCleanupFailed: false};
}
