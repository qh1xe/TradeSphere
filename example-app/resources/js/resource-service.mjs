export function resourceValues({title, url, description}) {
    title = title.trim(); description = description.trim();
    if (!title || title.length > 120 || !description || description.length > 2000) throw new Error('Add a title and explain why you trust this resource.');
    let link;
    try { link = new URL(url.trim()); } catch { throw new Error('Enter a valid http or https link.'); }
    if (!['https:', 'http:'].includes(link.protocol) || link.username || link.password || link.href.length > 2048) throw new Error('Enter a valid http or https link without login details.');
    return {title, url:link.href, description};
}
export async function publishResource(client, userId, values) {
    if (!userId) throw new Error('Sign in to share a resource.');
    const {data, error} = await client.from('community_resources').insert({user_id:userId, ...resourceValues(values)}).select('id,title,url,description,user_id,created_at').single();
    if (error || !data) throw new Error('Resource could not be shared. Only approved contributors can add resources.');
    return data;
}

export async function setResourceLike(client, userId, resourceId, liked) {
    if (!userId) throw new Error('Sign in to like a resource.');
    const table = client.from('resource_likes');
    const response = liked
        ? await table.upsert({user_id: userId, resource_id: resourceId}, {onConflict: 'user_id,resource_id', ignoreDuplicates: true})
        : await table.delete().eq('resource_id', resourceId).eq('user_id', userId);
    if (response.error) throw new Error('Your like could not be saved. Please try again.');
}

export async function editResource(client, resource, userId, values) {
    if (!userId || resource.user_id !== userId) throw new Error('You can only edit your own resources.');
    const {data,error}=await client.from('community_resources').update(resourceValues(values))
        .eq('id',resource.id).eq('user_id',userId)
        .select('id,title,url,description,user_id,created_at').single();
    if(error || !data) throw new Error('Resource could not be updated. Please try again.');
    return data;
}
