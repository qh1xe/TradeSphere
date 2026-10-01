import { getSupabase } from './supabase';
import { ensureProfile } from './auth-service';
import { filterPosts } from './community-feed.mjs';
import { PHOTO_BUCKET, validatePhoto, publishPost } from './post-photo.mjs';
import { editPost, deletePost } from './post-management.mjs';

if (document.querySelector('#community-posts')) {
    const $ = (selector) => document.querySelector(selector);
    const status = $('#community-status');
    let client, user, posts = [], people = [], follows = [];
    const demoPeople = [
        {id: 'demo-alex', display_name: 'Alex Morgan'},
        {id: 'demo-maya', display_name: 'Maya Chen'},
    ];
    const demoPosts = [
        {id: 'demo-nasdaq', user_id: 'demo-alex', demo: true, created_at: '2026-09-29T14:30:00Z', body: '#nasdaq\n\nPracticed trading the opening range on my demo account today. I waited for a breakout and a retest instead of chasing the first move. Keeping a trading journal really helps me spot when I enter too early.\n\nDoes anyone else review their trades at the end of each session?', post_likes: [], comments: []},
        {id: 'demo-forex', user_id: 'demo-maya', demo: true, created_at: '2026-09-29T09:15:00Z', body: '#forex #beginners\n\nMy focus this week is patience with EUR/USD. Before each practice trade, I write down my entry, stop loss, and why the setup makes sense. Skipping an unclear setup feels like progress too!\n\nWhat habit has helped you become more consistent?', post_likes: [], comments: []},
    ];
    const demoFollows = new Set();
    posts = [...demoPosts];
    people = [...demoPeople];
    const requireSignIn = () => {
        if (user) return false;
        $('#community-signin-dialog').showModal();
        return true;
    };
    $('#close-community-signin').addEventListener('click', () => $('#community-signin-dialog').close());
    let view = 'home', topic = '', author = '', generation = 0;
    let previewUrl, publishing = false;
    let editingPost = null, savingEdit = false;
    let deletingPost = null, deleting = false;
    const closePostMenus = (except) => document.querySelectorAll('.post-options[open]').forEach(menu => {
        if (menu !== except) menu.open = false;
    });
    document.addEventListener('click', event => closePostMenus(event.target.closest('.post-options')));
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const menu = document.querySelector('.post-options[open]');
        if (menu) { menu.open = false; menu.querySelector('summary').focus(); }
    });
    const postFields = '*,post_likes(user_id),comments(id,user_id,body,created_at)';
    function clearPhoto() {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = undefined;
        $('#post-photo').value = '';
        $('#post-photo-image').removeAttribute('src');
        $('#post-photo-preview').hidden = true;
    }
    $('#post-photo').addEventListener('change', () => {
        const file = $('#post-photo').files[0];
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        $('#post-error').textContent = '';
        try {
            validatePhoto(file);
            if (!file) { clearPhoto(); return; }
            previewUrl = URL.createObjectURL(file);
            $('#post-photo-image').src = previewUrl;
            $('#post-photo-preview').hidden = false;
        } catch (error) { clearPhoto(); $('#post-error').textContent = error.message; }
    });
    $('#remove-post-photo').addEventListener('click', clearPhoto);
    $('#post-dialog').addEventListener('cancel', event => { if (publishing) event.preventDefault(); });
    $('#post-dialog').addEventListener('close', clearPhoto);
    async function displayPhoto(post, card, before) {
        if (!post.photo_path) return;
        const photo = element('img', undefined, 'community-post-photo');
        photo.alt = `Photo shared by ${name(post.user_id)}`;
        photo.loading = 'lazy';
        const fallback = () => photo.replaceWith(element('p', 'Photo is temporarily unavailable.'));
        photo.addEventListener('error', fallback, { once: true });
        card.insertBefore(photo, before);
        try {
            const {data, error} = await client.storage.from(PHOTO_BUCKET).createSignedUrl(post.photo_path, 3600);
            if (error) throw error;
            photo.src = data.signedUrl;
        } catch { fallback(); }
    }
    const element = (tag, text, className) => {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        if (className) node.className = className;
        return node;
    };
    const name = (id) => people.find(person => person.id === id)?.display_name || 'Trader';
    const result = async (query) => {
        const response = await query;
        if (response.error) throw response.error;
        return response.data;
    };
    const button = (label, action) => {
        const node = element('button', label);
        node.type = 'button';
        node.addEventListener('click', async () => {
            node.disabled = true;
            try { await action(node); } catch { status.textContent = 'That action could not be saved. Please try again.'; }
            finally { node.disabled = false; }
        });
        return node;
    };
    function render() {
        const search = $('#community-search').value.trim().toLowerCase();
        const visible = filterPosts(posts, {topic, author, view, follows, search, name});
        $('#community-posts').replaceChildren();
        $('#feed-title').textContent = author ? `Posts by ${name(author)}` : topic ? `#${topic}` : ({home: 'Community', popular: 'Popular posts', updates: 'Updates from people you follow', explore: 'Explore communities'})[view];
        $('#community-explore').hidden = view !== 'explore';
        document.querySelectorAll('[data-feed]').forEach(node => node.setAttribute('aria-current', node.dataset.feed === view ? 'page' : 'false'));
        document.querySelectorAll('[data-topic]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.topic === topic)));
        status.textContent = visible.length ? '' : 'No posts here yet. Try another topic, follow someone, or start a conversation.';
        for (const post of visible) {
            const card = element('article', undefined, 'community-post');
            card.id = `post-${post.id}`;
            const header = element('header', undefined, 'community-post-header');
            header.append(element('span', name(post.user_id).slice(0, 1).toUpperCase(), 'post-avatar'), element('strong', name(post.user_id)));
            if (post.demo) header.append(element('span', 'Demo user', 'demo-user-label'));
            const time = element('time', new Date(post.created_at).toLocaleString());
            time.dateTime = post.created_at;
            if (post.updated_at) time.append(' · edited');
            const actions = element('div', undefined, 'community-post-actions');
            const liked = post.post_likes.some(like => like.user_id === user?.id);
            const like = button(`${liked ? '♥' : '♡'} ${post.post_likes.length}`, async () => {
                if (requireSignIn()) return;
                if (post.demo) {
                    post.post_likes = liked ? post.post_likes.filter(like => like.user_id !== user.id) : [...post.post_likes, {user_id: user.id}];
                    render();
                    return;
                }
                if (liked) await result(client.from('post_likes').delete().eq('post_id', post.id).eq('user_id', user.id));
                else await result(client.from('post_likes').insert({post_id: post.id, user_id: user.id}));
                await load();
            });
            like.setAttribute('aria-label', `${liked ? 'Unlike' : 'Like'} post`);
            like.setAttribute('aria-pressed', String(liked));
            const comments = element('section', undefined, 'post-comments');
            comments.hidden = true;
            comments.id = `comments-${post.id}`;
            for (const comment of [...post.comments].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
                comments.append(element('strong', name(comment.user_id)), element('p', comment.body));
            }
            const form = element('form');
            const label = element('label', 'Add a comment');
            const input = element('textarea');
            input.id = `comment-input-${post.id}`;
            label.htmlFor = input.id;
            input.required = true;
            input.maxLength = 2000;
            const submit = element('button', 'Post comment');
            submit.type = 'submit';
            form.append(label, input, submit);
            form.addEventListener('submit', async event => {
                event.preventDefault();
                if (requireSignIn()) return;
                if (!input.value.trim()) return;
                if (post.demo) {
                    post.comments.push({user_id: user.id, body: input.value.trim(), created_at: new Date().toISOString()});
                    render();
                    document.querySelector(`[aria-controls="comments-${post.id}"]`)?.click();
                    return;
                }
                submit.disabled = true;
                try {
                    await result(client.from('comments').insert({post_id: post.id, user_id: user.id, body: input.value.trim()}));
                    await load();
                    const toggle = document.querySelector(`[aria-controls="comments-${post.id}"]`);
                    toggle?.click();
                } catch { status.textContent = 'Your comment was not saved. Please try again.'; }
                finally { submit.disabled = false; }
            });
            comments.append(form);
            const toggle = button(`Comments ${post.comments.length}`, node => {
                comments.hidden = !comments.hidden;
                node.setAttribute('aria-expanded', String(!comments.hidden));
            });
            toggle.setAttribute('aria-controls', comments.id);
            toggle.setAttribute('aria-expanded', 'false');
            actions.append(like, toggle, button('Share', async () => {
                const url = new URL(location.href);
                url.hash = `post-${post.id}`;
                try { await navigator.clipboard.writeText(url.href); status.textContent = 'Post link copied.'; }
                catch { window.prompt('Copy this post link:', url.href); }
            }));
            if (post.user_id === user?.id) {
                const menu = element('details', undefined, 'post-options');
                const trigger = element('summary', '⋯');
                trigger.setAttribute('aria-label', 'Options for your post');
                trigger.title = 'Post options';
                const dropdown = element('div', undefined, 'post-options-dropdown');
                dropdown.append(button('Edit post', () => {
                    menu.open = false;
                    trigger.focus();
                    editingPost = post;
                    $('#edit-post-body').value = post.body;
                    $('#edit-post-error').textContent = '';
                    $('#edit-post-dialog').showModal();
                }), button('Delete post', () => {
                    menu.open = false;
                    trigger.focus();
                    deletingPost = post;
                    $('#delete-post-error').textContent = '';
                    $('#delete-post-dialog').showModal();
                }));
                menu.append(trigger, dropdown);
                header.append(menu);
            }
            card.append(header, time, element('p', post.body), actions, comments);
            displayPhoto(post, card, actions);
            $('#community-posts').append(card);
        }
    }
    function renderPeople() {
        const container = $('#community-people');
        container.replaceChildren();
        for (const person of people.filter(person => person.id !== user?.id)) {
            const row = element('div', undefined, 'community-person');
            row.append(button(person.display_name, () => { author = person.id; topic = ''; view = 'home'; render(); }));
            row.append(button(follows.includes(person.id) ? 'Following' : 'Follow', async () => {
                if (requireSignIn()) return;
                if (demoPeople.some(demo => demo.id === person.id)) {
                    if (demoFollows.has(person.id)) demoFollows.delete(person.id);
                    else demoFollows.add(person.id);
                    follows = [...follows.filter(id => !demoPeople.some(demo => demo.id === id)), ...demoFollows];
                    renderPeople(); render(); return;
                }
                if (follows.includes(person.id)) await result(client.from('follows').delete().eq('follower_id', user.id).eq('followed_id', person.id));
                else await result(client.from('follows').insert({follower_id: user.id, followed_id: person.id}));
                await load();
            }));
            container.append(row);
        }
        if (!container.childElementCount) container.append(element('p', 'No other members yet.'));
    }
    async function load() {
        const current = ++generation;
        const data = await Promise.all([
            result(client.from('posts').select(postFields).order('created_at', {ascending: false}).limit(100)),
            result(client.from('profiles').select('id,display_name').order('created_at', {ascending: false}).limit(100)),
            result(client.from('follows').select('followed_id').eq('follower_id', user.id)),
        ]);
        if (current !== generation) return;
        posts = [...data[0], ...demoPosts];
        people = [...data[1], ...demoPeople];
        follows = [...data[2].map(follow => follow.followed_id), ...demoFollows];
        renderPeople(); render();
    }
    document.querySelectorAll('[data-feed]').forEach(node => node.addEventListener('click', event => {
        event.preventDefault();
        if (node.dataset.feed === 'add') {
            if (requireSignIn()) return;
            $('#post-dialog').showModal(); return;
        }
        view = node.dataset.feed; topic = ''; author = ''; $('#community-search').value = ''; render();
    }));
    document.querySelectorAll('[data-topic]').forEach(node => node.addEventListener('click', () => {
        topic = node.dataset.topic; author = ''; view = 'explore'; $('#community-search').value = ''; render();
    }));
    $('#community-search').addEventListener('input', render);
    $('#cancel-post').addEventListener('click', () => $('#post-dialog').close());
    $('#cancel-edit-post').addEventListener('click', () => $('#edit-post-dialog').close());
    $('#cancel-delete-post').addEventListener('click', () => $('#delete-post-dialog').close());
    $('#delete-post-dialog').addEventListener('cancel', event => { if (deleting) event.preventDefault(); });
    $('#delete-post-dialog').addEventListener('close', () => { deletingPost = null; });
    $('#delete-post-form').addEventListener('submit', async event => {
        event.preventDefault();
        if (!deletingPost || deleting || !user) return;
        deleting = true;
        const post = deletingPost;
        const submit = $('#confirm-delete-post');
        const cancel = $('#cancel-delete-post');
        submit.disabled = cancel.disabled = true;
        submit.textContent = 'Deleting...';
        $('#delete-post-error').textContent = '';
        try {
            const outcome = await deletePost(client, post, user.id);
            ++generation;
            posts = posts.filter(item => item.id !== post.id);
            $('#delete-post-dialog').close();
            render();
            status.textContent = outcome.photoCleanupFailed
                ? 'Post deleted. Its stored photo could not be removed.' : 'Post deleted.';
            $('#feed-title').setAttribute('tabindex', '-1');
            $('#feed-title').focus();
        } catch (error) { $('#delete-post-error').textContent = error.message; }
        finally {
            deleting = false;
            submit.disabled = cancel.disabled = false;
            submit.textContent = 'Delete post';
        }
    });
    $('#edit-post-dialog').addEventListener('cancel', event => { if (savingEdit) event.preventDefault(); });
    $('#edit-post-dialog').addEventListener('close', () => { editingPost = null; });
    $('#edit-post-form').addEventListener('submit', async event => {
        event.preventDefault();
        if (!editingPost || savingEdit || !user) return;
        savingEdit = true;
        const controls = [...event.target.querySelectorAll('textarea, button')];
        controls.forEach(control => { control.disabled = true; });
        $('#edit-post-error').textContent = '';
        try {
            const updated = await editPost(client, editingPost, user.id, $('#edit-post-body').value);
            ++generation;
            Object.assign(editingPost, updated);
            $('#edit-post-dialog').close();
            render();
            status.textContent = 'Post updated.';
        } catch (error) { $('#edit-post-error').textContent = error.message; }
        finally { savingEdit = false; controls.forEach(control => { control.disabled = false; }); }
    });
    $('#post-form').addEventListener('submit', async event => {
        event.preventDefault();
        const body = $('#post-body').value.trim();
        if (!body || !user || publishing) return;
        const submit = event.target.querySelector('[type="submit"]');
        publishing = true;
        const file = $('#post-photo').files[0];
        const controls = [...event.target.querySelectorAll('input, textarea, select, button')];
        controls.forEach(control => { control.disabled = true; });
        submit.textContent = file ? 'Uploading photo...' : 'Publishing...';
        $('#post-error').textContent = '';
        try {
            await publishPost(client, user.id, `#${$('#post-topic').value}\n\n${body}`, file);
            event.target.reset(); $('#post-dialog').close();
            view = 'home'; topic = ''; author = ''; $('#community-search').value = '';
            try { await load(); } catch { status.textContent = 'Your post was published, but the feed could not refresh. Please reload.'; }
        } catch (error) { $('#post-error').textContent = error.message; }
        finally {
            publishing = false;
            controls.forEach(control => { control.disabled = false; });
            submit.textContent = 'Publish post';
        }
    });
    async function start() {
        renderPeople(); render();
        $('#community-login').hidden = false;
        try {
            client = getSupabase();
            const {data, error} = await client.auth.getUser();
            if (error && error.name !== 'AuthSessionMissingError') throw error;
            user = data.user;
            $('#community-login').hidden = Boolean(user);
            client.auth.onAuthStateChange((_event, session) => {
                if (session?.user?.id !== user?.id) location.reload();
            });
            if (!user) return;
            await ensureProfile(client, user);
            await load();
            if (/^#post-\d+$/.test(location.hash)) {
                const id = location.hash.slice(6);
                if (!posts.some(post => String(post.id) === id)) {
                    const linked = await result(client.from('posts').select(postFields).eq('id', id).maybeSingle());
                    if (linked) { posts.unshift(linked); render(); }
                    else status.textContent = 'This shared post is no longer available.';
                }
                document.getElementById(`post-${id}`)?.scrollIntoView({block: 'center'});
            }
        } catch { status.textContent = 'Showing sample posts. Live community posts could not load. Please try reloading the page.'; }
    }
    start();
}
