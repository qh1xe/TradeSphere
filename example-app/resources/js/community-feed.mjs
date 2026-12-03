export function filterPosts(posts, { topic = '', author = '', view = 'home', follows = [], search = '', name = () => '' } = {}) {
    const query = search.trim().toLowerCase();
    const visible = posts.filter(post => (!topic || post.body.toLowerCase().split(/\s+/).includes(`#${topic}`))
        && (!author || post.user_id === author)
        && (view !== 'updates' || follows.includes(post.user_id))
        && (view !== 'discussed' || post.comments.length > 0)
        && `${post.body} ${name(post.user_id)}`.toLowerCase().includes(query));
    if (view === 'popular') visible.sort((a, b) => b.post_likes.length - a.post_likes.length);
    return visible;
}
