import { loadReposts, setRepost } from './reposts.mjs';
import { verifiedStaff, staffBadge } from './verified-staff.mjs';
import { trustedTraders, trustedTraderBadge } from './trusted-traders.mjs';
import { initializeCommunityPicker } from './community-picker';
import { initializeModeration } from './moderation';
import { renderAvatar, queryWithAvatar } from './avatar.mjs';
import { getSupabase } from './supabase';
import { ensureProfile } from './auth-service';
import { filterPosts } from './community-feed.mjs';
import { countCommunityPosts, loadCommunityCounts, postCountLabel, popularCommunities, loadCommunityRegistry } from './community-counts.mjs';
import { PHOTO_BUCKET, validatePhoto, publishPost } from './post-photo.mjs';
import { editPost, deletePost, postEditError } from './post-management.mjs';
import { deleteOwnComment } from './comment-management.mjs';
import { initializeResources } from './community-resources';
import { initializeProfileLearning } from './profile-learning';
import { initializeDiscussionComposer } from './discussion-composer';

if (document.querySelector('#community-posts')) {
    const $ = (selector) => document.querySelector(selector);
    const status = $('#community-status');
    const questionsPage = $("[data-feed-page]")?.dataset.feedPage === "questions";
    const draft = $('#community-draft');
    const discussion = questionsPage ? null : initializeDiscussionComposer($('#post-form'));
    const entry = new URLSearchParams(location.search);
    let moderation, postCommunityPicker;
    let staff = new Set();
    let trusted = null;
    let reposts = null;
    let client, user, posts = [], people = [], follows = [];
    let communityCounts;
    let feedLoaded = false;
    let communityRegistry;
    const getCount = slug => communityCounts?.get(slug) ?? (communityCounts ? 0 : undefined);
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
    let pendingComment = null, deletingComment = false;
    const commentDialog = $('#delete-comment-dialog');
    $('#cancel-delete-comment').addEventListener('click', () => commentDialog.close());
    commentDialog.addEventListener('cancel', event => { if (deletingComment) event.preventDefault(); });
    commentDialog.addEventListener('close', () => {
        pendingComment?.trigger.focus();
        pendingComment = null;
    });
    $('#delete-comment-form').addEventListener('submit', async event => {
        event.preventDefault();
        if (!pendingComment || deletingComment || !user) return;
        const {comment, post, row, toggle} = pendingComment;
        const confirm = $('#confirm-delete-comment');
        const cancel = $('#cancel-delete-comment');
        deletingComment = true;
        confirm.disabled = cancel.disabled = true;
        confirm.textContent = 'Deleting\u2026';
        $('#delete-comment-error').textContent = '';
        try {
            await deleteOwnComment(client, comment, user.id);
            ++generation;
            post.comments = post.comments.filter(item => item.id !== comment.id);
            row.remove();
            renderMetrics();
            toggle.textContent = `Comments ${post.comments.length}`;
            pendingComment = null;
            commentDialog.close();
            if (view === 'discussed' && post.comments.length === 0) {
                render();
                $('#feed-title').focus();
            } else {
                toggle.focus();
            }
            status.textContent = 'Comment deleted.';
        } catch (error) { $('#delete-comment-error').textContent = error.message; }
        finally {
            deletingComment = false;
            confirm.disabled = cancel.disabled = false;
            confirm.textContent = 'Delete comment';
        }
    });
    const closePostMenus = (except) => document.querySelectorAll('.post-options[open]').forEach(menu => {
        if (menu !== except) menu.open = false;
    });
    document.addEventListener('click', event => closePostMenus(event.target.closest('.post-options')));
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const menu = document.querySelector('.post-options[open]');
        if (menu) { menu.open = false; menu.querySelector('summary').focus(); }
    });
    const questionTag = '#questions ';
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
            const chartName = $('[data-chart-name]');
            if (chartName) chartName.textContent = file.name;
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
    function avatar(id) {
        const node = element('span', undefined, 'post-avatar');
        node.setAttribute('aria-hidden', 'true');
        renderAvatar(node, client, people.find(person => person.id === id)?.avatar_path, name(id));
        return node;
    }
    function memberLink(id) {
        const link=element('a',undefined,'member-profile-link');
        link.href='/members/'+encodeURIComponent(id);link.setAttribute('aria-label','View profile of '+name(id));
        link.append(avatar(id),element('strong',name(id)));
        return link;
    }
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
    function renderMetrics() {
        if (!feedLoaded) return;
        $('[data-discussion-count]').textContent = posts.length.toLocaleString();
        $('[data-reply-count]').textContent = posts.filter(post => post.comments.length > 0).length.toLocaleString();
    }

    function render() {
        renderMetrics();
        const discovery = $('[data-popular-communities]');
        discovery.replaceChildren();
        if (communityCounts && communityRegistry) {
            const descriptions = { nasdaq: ['↗', 'Stocks & market moves'], forex: ['⇄', 'Currency pairs & perspectives'], beginners: ['✧', 'Questions & first steps'] };
            for (const community of popularCommunities(communityRegistry, communityCounts)) {
                const row = element('button'); row.type = 'button'; row.dataset.topic = community.slug;
                const [icon, description] = descriptions[community.slug] || ['↗', 'Community conversations'];
                const symbol = element('span', icon, 'topic-icon'); symbol.setAttribute('aria-hidden', 'true');
                const text = element('span'); text.append(element('strong', community.name), element('small', description));
                const arrow = element('span', '→'); arrow.setAttribute('aria-hidden', 'true');
                row.append(symbol, text, arrow); discovery.append(row);
            }
            if (!communityRegistry.length) discovery.append(element('p', 'No communities yet.'));
        } else discovery.append(element('p', 'Popular communities are currently unavailable.'));
        const search = $('#community-search').value.trim().toLowerCase();
        const visible = filterPosts(posts, {topic, author, view, follows, search, name});
        $('#community-posts').replaceChildren();
        $('#feed-title').textContent = author ? `Posts by ${name(author)}` : topic ? `#${topic}` : ({home: questionsPage ? 'Questions' : 'Discussions', discussed: questionsPage ? 'Questions with replies' : 'Discussions with replies', popular: 'Popular posts', updates: 'Updates from people you follow', explore: 'Explore communities', resources:'Resources'})[view];
        $('#community-resources').hidden = view !== 'resources';
        $('#community-posts').hidden = view === 'resources';
        $('#community-search').hidden = view === 'resources';
        document.querySelector('.community-search-label').hidden = view === 'resources';
        status.hidden = view === 'resources';
        const count = topic ? getCount(topic) : undefined;
        if (count !== undefined) $('#feed-title').textContent += ` \u00b7 ${postCountLabel(count)}`;
        document.querySelectorAll('[data-topic]').forEach(node => {
            let badge = node.querySelector('.community-post-count');
            const total = getCount(node.dataset.topic);
            if (total === undefined) { badge?.remove(); return; }
            if (!badge) { badge = element('span', undefined, 'community-post-count'); node.append(badge); }
            badge.textContent = postCountLabel(total);
        });
        $('#community-explore').hidden = view !== 'explore';
        document.querySelectorAll('[data-feed]').forEach(node => node.setAttribute('aria-current', node.dataset.feed === view ? 'page' : 'false'));
        document.querySelectorAll('[data-topic]').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.topic === topic)));
        status.textContent = !feedLoaded ? 'Loading community…' : visible.length ? '' : questionsPage
            ? 'No questions here yet. Try another filter or ask a question.'
            : 'No posts here yet. Try another topic, follow someone, or start a conversation.';
        for (const post of visible) {
            const card = element('article', undefined, 'community-post');
            card.id = `post-${post.id}`;
            const header = element('header', undefined, 'community-post-header');
            const byline = element('div', undefined, 'community-post-byline');
            byline.append(memberLink(post.user_id));
            if (staff.has(post.user_id)) byline.append(staffBadge());
            if (trusted?.has(post.user_id)) byline.append(trustedTraderBadge());
            const time = element('time', new Date(post.created_at).toLocaleString());
            time.dateTime = post.created_at;
            if (post.updated_at) time.append(' \u00b7 edited');
            const author = element('div', undefined, 'community-post-identity');
            author.append(byline, time);
            header.append(author);
            moderation?.post(post, header);
            const actions = element('div', undefined, 'community-post-actions');
            const liked = post.post_likes.some(like => like.user_id === user?.id);
            const like = button(`${liked ? '\u2665' : '\u2661'} ${post.post_likes.length}`, async () => {
                if (requireSignIn()) return;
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
                const row = element('div', undefined, 'post-comment');
                row.id = `comment-${comment.id}`;
                const commentHeader = element('div', undefined, 'post-comment-header');
                commentHeader.append(memberLink(comment.user_id));
                if (staff.has(comment.user_id)) commentHeader.append(staffBadge());
                if (trusted?.has(comment.user_id)) commentHeader.append(trustedTraderBadge());
                const menu = element('details', undefined, 'post-options comment-options');
                const trigger = element('summary', '...');
                trigger.setAttribute('aria-label', 'Comment options');
                const dropdown = element('div', undefined, 'post-options-dropdown');
                dropdown.append(button('Share comment', async () => {
                if (requireSignIn()) return;
                    menu.open = false;
                    const url = new URL(location.href);
                    url.hash = `post-${post.id}-comment-${comment.id}`;
                    try { await navigator.clipboard.writeText(url.href); status.textContent = 'Comment link copied.'; }
                    catch { window.prompt('Copy this comment link:', url.href); }
                    trigger.focus();
                }));
                menu.append(trigger, dropdown);
                commentHeader.append(menu);
                row.append(commentHeader);
                row.append(element('p', comment.body));
                if (comment.user_id === user?.id) {
                    const deleteButton = button('Delete comment', async () => {
                        menu.open = false;
                        pendingComment = {comment, post, row, toggle, trigger};
                        $('#delete-comment-error').textContent = '';
                        commentDialog.showModal();
                    });
                    deleteButton.className = 'comment-delete';
                    dropdown.append(deleteButton);
                } else moderation?.comment(comment, dropdown);
                comments.append(row);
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
                if (requireSignIn()) return;
                comments.hidden = !comments.hidden;
                node.setAttribute('aria-expanded', String(!comments.hidden));
            });
            toggle.setAttribute('aria-controls', comments.id);
            toggle.setAttribute('aria-expanded', 'false');
            actions.append(like, toggle, button('Share', async () => {
                if (requireSignIn()) return;
                const url = new URL(location.href);
                url.hash = `post-${post.id}`;
                try { await navigator.clipboard.writeText(url.href); status.textContent = 'Post link copied.'; }
                catch { window.prompt('Copy this post link:', url.href); }
            }));
            const reposted = reposts?.has(String(post.id));
            const repost = button(reposted ? '\u21bb Reposted' : '\u21bb Repost', async node => {
                if (requireSignIn()) return;
                try {
                    await setRepost(client, user.id, post.id, !reposted);
                    if (reposted) reposts.delete(String(post.id)); else reposts.add(String(post.id));
                    render();
                    status.textContent = reposted ? 'Repost removed.' : 'Reposted. Find it in your profile\u2019s Reposts tab.';
                } catch { status.textContent = 'Your repost could not be saved. Please try again.'; }
            });
            repost.setAttribute('aria-pressed', String(Boolean(reposted)));
            repost.disabled = Boolean(user) && reposts === null;
            if (user && reposts === null) repost.title = 'Reposts require database setup.';
            actions.append(repost);
            if (post.user_id === user?.id) {
                const menu = element('details', undefined, 'post-options');
                const trigger = element('summary', '...');
                trigger.setAttribute('aria-label', 'Options for your post');
                trigger.title = 'Post options';
                const dropdown = element('div', undefined, 'post-options-dropdown');
                const editControl=button('Edit post', () => {
                    menu.open = false;
                    trigger.focus();
                    const reason=postEditError(post);
                    if(reason){status.textContent=reason;return;}
                    editingPost = post;
                    $('#edit-post-body').value = post.body.startsWith(questionTag) ? post.body.slice(questionTag.length) : post.body;
                    $('#edit-post-error').textContent = '';
                    $('#edit-post-dialog').showModal();
                });
                const updateEditAvailability=()=>{
                    const reason=postEditError(post);editControl.disabled=Boolean(reason);
                    editControl.title=reason || 'Edit once within 14 days of publishing';
                };
                updateEditAvailability();
                menu.addEventListener('toggle',()=>{if(menu.open)updateEditAvailability();});
                dropdown.append(editControl, button('Delete post', () => {
                    menu.open = false;
                    trigger.focus();
                    deletingPost = post;
                    $('#delete-post-error').textContent = '';
                    $('#delete-post-dialog').showModal();
                }));
                menu.append(trigger, dropdown);
                header.append(menu);
            }
            const body = element('p', undefined, 'community-post-body');
            const tokens = /(#[\p{L}\p{N}_]+|[\w.%+\-]+@[a-z\d][a-z\d.\-]*\.[a-z]{2,})/giu;
            let cursor = 0;
            for (const match of post.body.matchAll(tokens)) {
                const [value] = match;
                body.append(post.body.slice(cursor, match.index));
                if (value.startsWith('#')) {
                    body.append(element('span', value, 'community-post-tag'));
                } else {
                    const email = element('a', value);
                    email.href = 'mailto:' + encodeURIComponent(value).replace('%40', '@');
                    body.append(email);
                }
                cursor = match.index + value.length;
            }
            body.append(post.body.slice(cursor));
            card.append(header, body, actions, comments);
            displayPhoto(post, card, actions);
            if (user && reposted) {
                card.insertBefore(element('p', '\u21bb You reposted this post', 'community-repost-notice'), actions);
            }
            $('#community-posts').append(card);
        }
    }
    function renderTrustedTraders() {
        const container = $('[data-community-trusted]');
        container.replaceChildren();
        const approved = people.filter(person => trusted?.has(person.id));
        for (const person of approved) {
            const row = element('div', undefined, 'terminal-trader');
            row.append(memberLink(person.id));
            if (person.id !== user?.id) {
                const message = element('a', 'Message', 'terminal-message');
                message.href = '/messages/' + encodeURIComponent(person.id);
                message.addEventListener('click', event => {
                    if (requireSignIn()) event.preventDefault();
                });
                row.append(message);
            }
            container.append(row);
        }
        if (!approved.length) container.append(element('p', trusted
            ? 'No trusted traders to display.' : 'Trusted traders are currently unavailable.'));
    }

    function renderPeople() {
        const container = $('#community-people');
        container.replaceChildren();
        for (const person of people.filter(person => person.id !== user?.id)) {
            const row = element('div', undefined, 'community-person');
            row.append(memberLink(person.id));
            row.append(button(follows.includes(person.id) ? 'Following' : 'Follow', async () => {
                if (requireSignIn()) return;
                if (follows.includes(person.id)) await result(client.from('follows').delete().eq('follower_id', user.id).eq('followed_id', person.id));
                else await result(client.from('follows').insert({follower_id: user.id, followed_id: person.id}));
                await load();
            }));
            container.append(row);
        }
        if (!container.childElementCount) container.append(element('p', user ? 'No other members yet.' : 'Sign in to discover traders.'));
    }
    async function load() {
        const current = ++generation;
        const postQuery = client.from('posts').select(postFields);
        if (questionsPage) postQuery.ilike('body', questionTag + '%');
        const data = await Promise.all([
            result(postQuery.order('created_at', {ascending: false}).limit(100)),
            result(queryWithAvatar(includeAvatar => client.from('profiles').select('id,display_name' + (includeAvatar ? ',avatar_path' : '')).order('created_at', {ascending: false}).limit(100))),
            user ? result(client.from('follows').select('followed_id').eq('follower_id', user.id)) : Promise.resolve([]),
            verifiedStaff(client),
            user ? loadReposts(client, user.id) : Promise.resolve(new Set()),
            loadCommunityCounts(client).catch(() => undefined),
            trustedTraders(client),
            loadCommunityRegistry(client).catch(() => undefined),
        ]);
        if (current !== generation) return;
        staff = data[3];
        reposts = data[4];
        communityCounts = data[5];
        trusted = data[6];
        communityRegistry = data[7];
        posts = data[0];
        people = data[1];
        follows = data[2].map(follow => follow.followed_id);
        feedLoaded = true;
        renderPeople();
        renderTrustedTraders();
        render();
    }

    function openComposer(initialBody = '') {
        if (requireSignIn()) return;
        discussion?.restore(user.id, community => postCommunityPicker?.select(community));
        if (initialBody.trim()) $('#post-body').value = initialBody;
        discussion?.sync();
        $('#post-dialog').showModal();
        postCommunityPicker?.showPopular();
    }

    $('#community-composer').addEventListener('submit', event => {
        event.preventDefault();
        openComposer(draft.value);
    });

    document.querySelectorAll('[data-feed]').forEach(node => node.addEventListener('click', event => {
        event.preventDefault();
        if (node.dataset.feed === 'add') {
            openComposer();
            return;
        }
        view = node.dataset.feed; topic = ''; author = ''; $('#community-search').value = ''; render();
    }));
    document.querySelectorAll('[data-topic]').forEach(node => node.addEventListener('click', () => {
        topic = node.dataset.topic; author = ''; view = 'explore'; $('#community-search').value = ''; render();
    }));
    $('[data-popular-communities]').addEventListener('click', event => {
        const row = event.target.closest('button[data-topic]');
        if (!row) return;
        topic = row.dataset.topic; author = ''; view = 'explore'; $('#community-search').value = ''; render();
    });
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
            if (communityCounts) for (const slug of countCommunityPosts([post]).keys()) {
                communityCounts.set(slug, Math.max(0, (communityCounts.get(slug) || 0) - 1));
            }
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
            const body = $('#edit-post-body').value.trim();
            if (!body) throw new Error('Enter a post before saving.');
            const prefix = editingPost.body.startsWith(questionTag) ? questionTag : '';
            const updated = await editPost(client, editingPost, user.id, prefix + body);
            ++generation;
            if (communityCounts) {
                for (const slug of countCommunityPosts([editingPost]).keys()) communityCounts.set(slug, Math.max(0, (communityCounts.get(slug) || 0) - 1));
                for (const slug of countCommunityPosts([{body: updated.body}]).keys()) communityCounts.set(slug, (communityCounts.get(slug) || 0) + 1);
            }
            Object.assign(editingPost, updated);
            $('#edit-post-dialog').close();
            render();
            status.textContent = 'Post updated.';
        } catch (error) { $('#edit-post-error').textContent = error.message; }
        finally { savingEdit = false; controls.forEach(control => { control.disabled = false; }); }
    });
    $('#post-form').addEventListener('submit', async event => {
        event.preventDefault();
        if (!user || publishing) return;
        if (!$('#post-body').value.trim() || (discussion && !$('#discussion-title').value.trim())) {
            $('#post-error').textContent = discussion ? 'Enter a title and discussion content.' : 'Enter a question before publishing.';
            return;
        }
        if (!$('#post-topic').value) { $('#post-error').textContent = 'Choose a community from the search results, or create one first.'; return; }
        const body = discussion?.formatBody() ?? $('#post-body').value.trim();
        if (body.length > 5000) {
            $('#post-error').textContent = 'Shorten your discussion so the title, details, and content total 5,000 characters or fewer.';
            return;
        }
        const submit = event.target.querySelector('[type="submit"]');
        const submitLabel = submit.textContent;
        publishing = true;
        const file = $('#post-photo').files[0];
        const controls = [...event.target.querySelectorAll('input, textarea, select, button')];
        controls.forEach(control => { control.disabled = true; });
        submit.textContent = file ? 'Uploading photo...' : 'Publishing...';
        $('#post-error').textContent = '';
        try {
            const prefix = questionsPage ? questionTag : '';
            await publishPost(client, user.id, prefix + `#${$('#post-topic').value}\n\n${body}`, file);
            draft.value = '';
            event.target.reset(); discussion?.published(); postCommunityPicker?.select({slug:'nasdaq',name:'Nasdaq'}); $('#post-dialog').close();
            view = 'home'; topic = ''; author = ''; $('#community-search').value = '';
            try { await load(); } catch { status.textContent = 'Your post was published, but the feed could not refresh. Please reload.'; }
        } catch (error) { $('#post-error').textContent = error.message; }
        finally {
            publishing = false;
            controls.forEach(control => { control.disabled = false; });
            submit.textContent = submitLabel;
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
            const learning = $('[data-community-learning]');
            if (learning) {
                initializeProfileLearning(learning, client, user?.id);
                learning.querySelector('[data-learning-details]').hidden = false;
            }
            initializeResources(client, user);
            postCommunityPicker = initializeCommunityPicker($('#post-community-picker'), {
                client, user, requireSignIn, getCount, popularLimit:2, initial:{slug:'nasdaq',name:'Nasdaq'}, onSelect:()=>{},
            });
            initializeCommunityPicker($('#community-browser'), {client, user, requireSignIn, getCount, onSelect: community => {
                topic=community.slug; author=''; view='explore'; $('#community-search').value='';
                postCommunityPicker.select(community); render();
            }});
            $('#community-login').hidden = Boolean(user);
            client.auth.onAuthStateChange((_event, session) => {
                if (session?.user?.id !== user?.id) location.reload();
            });
            if (user) {
                await ensureProfile(client, user);
            }
            if (entry.get('compose') === '1') {
                const url = new URL(location.href);
                url.searchParams.delete('compose');
                history.replaceState(history.state, '', url);
                openComposer();
            }
            if (user) {
                moderation = await initializeModeration(client, user, load);
            }
            await load();
            if (user) {
            const ownResponse = await queryWithAvatar(includeAvatar => client.from('profiles').select('display_name,username' + (includeAvatar ? ',avatar_path' : '')).eq('id', user.id).single());
            if (ownResponse.error) throw ownResponse.error;
            const ownProfile = ownResponse.data;
            $('#community-profile-name').textContent = ownProfile.display_name || 'Trader';
            $('#community-profile-handle').textContent = ownProfile.username ? '@' + ownProfile.username : 'TradeSphere member';
            renderAvatar($('#avatar-picker [data-avatar-preview]'), client, ownProfile.avatar_path, ownProfile.display_name);
            $('#avatar-picker').hidden = false;
            }
            const shared = location.hash.match(/^#post-(\d+)(?:-comment-(\d+))?$/);
            if (shared) {
                const id = shared[1];
                if (!posts.some(post => String(post.id) === id)) {
                    const linkedQuery = client.from('posts').select(postFields).eq('id', id);
                    if (questionsPage) linkedQuery.ilike('body', questionTag + '%');
                    const linked = await result(linkedQuery.maybeSingle());
                    if (linked) { posts.unshift(linked); render(); }
                    else status.textContent = 'This shared post is no longer available.';
                }
                if (shared[2] && user) {
                    const comments = document.getElementById(`comments-${id}`);
                    if (comments) {
                        comments.hidden = false;
                        document.querySelector(`[aria-controls="comments-${id}"]`)?.setAttribute('aria-expanded', 'true');
                    }
                    const comment = document.getElementById(`comment-${shared[2]}`);
                    if (comment && comments?.contains(comment)) {
                        comment.setAttribute('tabindex', '-1');
                        comment.focus();
                        comment.scrollIntoView({block: 'center'});
                    } else {
                        status.textContent = 'This shared comment is no longer available.';
                        document.getElementById(`post-${id}`)?.scrollIntoView({block: 'center'});
                    }
                } else document.getElementById(`post-${id}`)?.scrollIntoView({block: 'center'});
            }
        } catch {
            if (!feedLoaded) renderTrustedTraders();
            status.textContent = 'Community posts could not load. Please try reloading the page.';
        }
    }
    $('#community-search').value = (entry.get('q') || '').slice(0, 160);
    start();
}
