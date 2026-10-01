import { PHOTO_BUCKET } from './post-photo.mjs';

function requireOwner(post, userId) {
    if (!userId || post.user_id !== userId) throw new Error('You can only manage your own posts.');
}

export async function editPost(client, post, userId, body) {
    requireOwner(post, userId);
    const text = body.trim();
    if (!text || text.length > 5100) throw new Error('Enter between 1 and 5,100 characters.');
    const {data, error} = await client.from('posts')
        .update({body: text, updated_at: new Date().toISOString()})
        .eq('id', post.id).eq('user_id', userId).select('id,body,updated_at').single();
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
