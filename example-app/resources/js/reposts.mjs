export async function loadReposts(client, userId) {
    const {data, error} = await client.from('post_reposts').select('post_id').eq('user_id', userId);
    if (error) {
        if (['42P01', 'PGRST205'].includes(error.code)) return null;
        throw error;
    }
    return new Set((data || []).map(row => String(row.post_id)));
}

export async function setRepost(client, userId, postId, reposted) {
    if (!userId || !postId) throw new Error('Sign in to repost.');
    const query = reposted
        ? client.from('post_reposts').upsert({user_id:userId, post_id:postId}, {onConflict:'user_id,post_id', ignoreDuplicates:true})
        : client.from('post_reposts').delete().eq('user_id', userId).eq('post_id', postId);
    const {error} = await query;
    if (error) throw error;
}
