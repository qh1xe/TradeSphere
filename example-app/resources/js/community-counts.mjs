export function countCommunityPosts(posts) {
    const counts = new Map();
    for (const post of posts) {
        const topics = new Set(post.body.toLowerCase().split(/\s+/).filter(word => /^#[a-z0-9]+(?:-[a-z0-9]+)*$/.test(word)));
        for (const topic of topics) {
            const slug = topic.slice(1);
            counts.set(slug, (counts.get(slug) || 0) + 1);
        }
    }
    return counts;
}

export function postCountLabel(count) {
    return `${count.toLocaleString()} ${count === 1 ? 'post' : 'posts'}`;
}

export function popularCommunities(communities, counts, limit = 3) {
    return [...communities].sort((a, b) => (counts.get(b.slug) || 0) - (counts.get(a.slug) || 0)
        || a.name.localeCompare(b.name)).slice(0, limit);
}

export async function loadCommunityRegistry(client) {
    const communities = [];
    for (let offset = 0; ; offset += 1000) {
        const { data, error } = await client.from('communities').select('slug,name').order('slug').range(offset, offset + 999);
        if (error) throw error;
        communities.push(...data);
        if (data.length < 1000) return communities;
    }
}

export async function loadCommunityCounts(client) {
    const counts = new Map();
    const pageSize = 1000;
    for (let offset = 0; ; offset += pageSize) {
        const {data, error} = await client.from('posts').select('body').order('id').range(offset, offset + pageSize - 1);
        if (error) throw error;
        for (const [slug, count] of countCommunityPosts(data)) counts.set(slug, (counts.get(slug) || 0) + count);
        if (data.length < pageSize) return counts;
    }
}
