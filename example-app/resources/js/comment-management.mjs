export async function deleteOwnComment(client, comment, userId) {
    if (!userId || comment.user_id !== userId) throw new Error('You can only delete your own comments.');
    const {data, error} = await client.from('comments').delete()
        .eq('id', comment.id).eq('user_id', userId).select('id').single();
    if (error || !data) throw new Error('Your comment could not be deleted. Please refresh and try again.');
}
