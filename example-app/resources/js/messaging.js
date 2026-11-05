import { openReactionDropdown, closeReactionDropdown } from './reaction-dropdown.mjs';
import { getSupabase } from './supabase';
import { attachMessageMenu } from './message-menu.mjs';
import { queryWithAvatar, renderAvatar } from './avatar.mjs';

import { searchMessageMembers, messageMember, loadMessages, loadMessageInbox, sendMessage, actOnMessage, sendPictureMessage, validateMessagePicture } from './messaging-service.mjs';

const root = document.getElementById('member-messaging');
if (root) initialize();

async function initialize() {
    const shell = root.closest('main');
    function showSignIn() {
        shell.querySelector('[data-messaging-loading-status]').textContent = 'Sign in to see your conversations and message other traders.';
        shell.querySelector('[data-messaging-sign-in]').hidden = false;
    }
    const status = root.querySelector('[data-message-status]');
    const searchStatus = root.querySelector('[data-search-status]');
    const thread = root.querySelector('[data-message-thread]');
    const compose = root.querySelector('[data-message-compose]');
    const body = compose.querySelector('textarea');
    function resizeComposer() {
        body.style.height = 'auto';
        const height = body.scrollHeight + body.offsetHeight - body.clientHeight;
        body.style.height = `${Math.max(46, Math.min(height, 180))}px`;
        body.style.overflowY = height > 180 ? 'auto' : 'hidden';
    }
    body.addEventListener('input', resizeComposer);
    const composerObserver = new ResizeObserver(() => {
        if (!root.hidden) resizeComposer();
    });
    composerObserver.observe(compose);
    const send = compose.querySelector('button[type="submit"]');
    const pictureInput = compose.querySelector('[data-message-picture]');
    const picturePreview = compose.querySelector('[data-picture-preview]');
    const attachmentMenu = compose.querySelector('[data-attachment-menu]');
    const addPicture = compose.querySelector('[data-add-picture]');
    addPicture.addEventListener('click', () => {
        attachmentMenu.open = false;
        pictureInput.click();
    });
    document.addEventListener('click', event => {
        if (!attachmentMenu.contains(event.target)) attachmentMenu.open = false;
    });
    attachmentMenu.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            attachmentMenu.open = false;
            attachmentMenu.querySelector('summary').focus();
        }
    });
    let pictureUrl;
    function clearPicture() {
        attachmentMenu.open = false;
        if (pictureUrl) URL.revokeObjectURL(pictureUrl);
        pictureUrl = null; pictureInput.value = ''; picturePreview.hidden = true;
        picturePreview.querySelector('img').removeAttribute('src');
    }
    compose.querySelector('[data-remove-picture]').addEventListener('click', clearPicture);
    pictureInput.addEventListener('change', () => {
        const file = pictureInput.files[0];
        if (pictureUrl) URL.revokeObjectURL(pictureUrl);
        picturePreview.hidden = true;
        if (!file) return;
        try {
            validateMessagePicture(file);
            pictureUrl = URL.createObjectURL(file);
            picturePreview.querySelector('img').src = pictureUrl;
            picturePreview.hidden = false; status.textContent = '';
        } catch (error) { clearPicture(); status.textContent = error.message; }
    });
    const avatar = root.querySelector('[data-message-avatar]');
    const conversationsToggle = document.createElement('button');
    conversationsToggle.type = 'button';
    conversationsToggle.className = 'message-conversations-toggle';
    conversationsToggle.textContent = 'Conversations';
    conversationsToggle.setAttribute('aria-expanded', 'false');
    conversationsToggle.setAttribute('aria-controls', 'message-conversation-sidebar');
    root.querySelector('.member-message-sidebar').id = 'message-conversation-sidebar';
    root.querySelector('.member-message-chat > header').append(conversationsToggle);
    function closeConversations() {
        root.classList.remove('show-conversations');
        conversationsToggle.setAttribute('aria-expanded', 'false');
    }
    conversationsToggle.addEventListener('click', () => {
        const open = root.classList.toggle('show-conversations');
        conversationsToggle.setAttribute('aria-expanded', String(open));
    });
    root.addEventListener('keydown', event => {
        if (event.key === 'Escape' && root.classList.contains('show-conversations')) {
            closeConversations(); conversationsToggle.focus();
        }
    });
    let replying = null;
    const replyContext = document.createElement('div');
    replyContext.className = 'message-reply-context'; replyContext.hidden = true;
    compose.prepend(replyContext);
    const actionDialog = document.createElement('dialog');
    actionDialog.className = 'message-action-dialog';
    document.body.append(actionDialog);
    function clearReply() { replying = null; replyContext.hidden = true; replyContext.replaceChildren(); }
    let client, user, selected, generation = 0, searchGeneration = 0, sending = false;
    const element = (tag, text, className) => {
        const node = document.createElement(tag);
        node.textContent = text;
        if (className) node.className = className;
        return node;
    };
    function hide() {
        closeReactionDropdown();
        actionDialog.close(); clearReply(); clearPicture();
        generation++; searchGeneration++; selected = null;
        thread.replaceChildren();
        root.querySelector('[data-message-inbox]').replaceChildren();
        root.querySelector('[data-message-results]').replaceChildren();
        body.value = ''; resizeComposer(); root.hidden = true;
        avatar.avatarRequest = {}; avatar.replaceChildren(); avatar.hidden = true;
        shell.classList.remove('has-member-messaging');
        shell.setAttribute('aria-labelledby', 'messages-title');
    }
    function personButton(profile, preview) {
        const button = element('button', '', 'member-conversation');
        button.type = 'button';
        button.dataset.memberId = profile.id;
        button.setAttribute('aria-pressed', String(selected?.id === profile.id));
        const initial = element('span', profile.display_name.trim().slice(0, 1).toUpperCase(), 'conversation-initial');
        initial.setAttribute('aria-hidden', 'true');
        button.append(initial);
        button.append(element('strong', profile.display_name), element('span', '@' + profile.username));
        if (preview) button.append(element('small', preview));
        button.addEventListener('click', () => select(profile));
        return button;
    }
    async function inbox() {
        const entries = await loadMessageInbox(client);
        if (root.hidden) return;
        const list = root.querySelector('[data-message-inbox]');
        list.replaceChildren(...entries.map(({ profile, latest }) => personButton(profile, latest.body)));
        if (!entries.length) list.append(element('p', 'No conversations yet. Search for a trader to get started.'));
    }
    async function refreshThread(request = generation) {
        if (!selected) return;
        const rows = await loadMessages(client, selected.id);
        if (request !== generation || root.hidden) return;
        closeReactionDropdown();
        const nodes = rows.map(message => {
            const bubble = element('div', '', 'messages-bubble' + (message.sender_id === user.id ? ' is-sent' : ''));
            if (message.deleted_at) {
                bubble.classList.add('is-deleted');
                bubble.append(element('p', 'Message deleted'));
                const time = element('time', new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
                time.dateTime = message.created_at;
                bubble.append(time);
                return bubble;
            }
            if (message.forwarded) bubble.append(element('small', 'Forwarded', 'message-forwarded'));
            if (message.reply_to_id) {
                const original = rows.find(row => String(row.id) === String(message.reply_to_id));
                bubble.append(element('blockquote', original?.deleted_at ? 'Message deleted' : original ? original.body : 'Reply to an earlier message', 'message-quote'));
            }
            bubble.append(element('p', message.body));
            if (/^data:image[/](jpeg|png|webp|gif);base64,/.test(message.picture || '')) {
                const image = document.createElement('img');
                image.className = 'message-attached-picture'; image.src = message.picture;
                image.alt = 'Picture attached to message'; image.loading = 'lazy'; bubble.append(image);
            }
            if (message.edited_at) bubble.append(element('small', 'Edited'));
            const timestamp = new Date(message.created_at);
            const time = element('time', timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            time.dateTime = message.created_at; time.title = timestamp.toLocaleString();
            const reactions = element('div', '', 'message-reactions');
            const grouped = new Map();
            for (const reaction of message.message_reactions || []) grouped.set(reaction.emoji, (grouped.get(reaction.emoji) || 0) + 1);
            for (const [emoji, count] of grouped) reactions.append(element('span', `${emoji} ${count}`));
            bubble.append(reactions);
            const menu = element('details', '', 'message-options');
            const trigger = element('summary', '•••');
            trigger.setAttribute('aria-label', 'Message actions');
            const actions = element('div', '', 'message-actions');
            menu.append(trigger, actions);
            attachMessageMenu(menu, trigger, actions);
            menu.addEventListener('toggle', () => {
                if (menu.open) thread.querySelectorAll('.message-options[open]').forEach(other => { if (other !== menu) other.open = false; });
            });
            menu.addEventListener('keydown', event => {
                if (event.key === 'Escape') { menu.open = false; trigger.focus(); event.stopPropagation(); }
            });
            const recipient = selected.id;
            function control(label, action) {
                const button = element('button', label); button.type = 'button';
                if (label === 'Delete') button.classList.add('message-delete');
                button.addEventListener('click', () => { menu.open = false; trigger.focus(); action(); }); actions.append(button);
            }
            control('Reply', () => {
                replying = message; replyContext.hidden = false;
                replyContext.replaceChildren(element('span', 'Replying to: ' + message.body));
                const cancel = element('button', 'Cancel reply'); cancel.type = 'button'; cancel.addEventListener('click', clearReply);
                replyContext.append(cancel); body.focus();
            });
            control('React', () => react.click());
            control('Forward', () => showAction('forward', message, recipient));
            if (message.sender_id === user.id) {
                control('Edit', () => showAction('edit', message, recipient));
                control('Delete', () => showAction('delete', message, recipient));
            }
            const footer = element('div', '', 'message-bubble-footer');
            const react = element('button', '☺', 'message-react-trigger');
            react.type = 'button'; react.setAttribute('aria-label', 'React to message');
            react.addEventListener('click', () => {
                const request = generation;
                const current = message.message_reactions?.find(row => row.user_id === user.id)?.emoji;
                openReactionDropdown(react, current, async emoji => {
                    await actOnMessage(client, 'react', message.id, emoji);
                    if (request === generation && !root.hidden) await refreshThread(request);
                });
            });
            footer.append(time, react, menu); bubble.append(footer);
            return bubble;
        });
        thread.replaceChildren(...nodes);
        if (!rows.length) thread.append(element('p', 'No messages yet. Start the conversation.'));
        status.textContent = rows.length === 100 ? 'Showing the latest 100 messages.' : '';
        thread.scrollTop = thread.scrollHeight;
    }
    async function select(profile) {
        closeReactionDropdown();
        closeConversations();
        clearReply(); clearPicture(); actionDialog.close();
        selected = profile;
        root.querySelectorAll('.member-conversation').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.memberId === profile.id));
        });
        const request = ++generation;
        root.querySelector('#message-chat-title').textContent = profile.display_name;
        root.querySelector('[data-message-handle]').textContent = '@' + profile.username;
        avatar.hidden = false;
        renderAvatar(avatar, client, null, profile.display_name);
        // Fetch the current picture for every selection, including inbox/search results.
        queryWithAvatar(include => client.from('profiles').select(include ? 'avatar_path' : 'id').eq('id', profile.id).single())
            .then(response => {
                if (request === generation && !root.hidden && !response.error) {
                    renderAvatar(avatar, client, response.data?.avatar_path, profile.display_name);
                }
            }).catch(() => { /* Keep the initial if the picture cannot load. */ });
        thread.replaceChildren(); body.value = ''; resizeComposer(); body.disabled = true; pictureInput.disabled = true; addPicture.disabled = pictureInput.disabled; send.disabled = true;
        status.textContent = 'Loading messages…';
        try { await refreshThread(request); }
        catch (error) { if (request === generation) status.textContent = error.message; }
        finally {
            if (request === generation && !root.hidden) { body.disabled = false; pictureInput.disabled = sending; addPicture.disabled = pictureInput.disabled; send.disabled = sending; }
        }
    }
    try {
        client = getSupabase();
        const response = await client.auth.getUser();
        user = response.data.user;
        if (response.error || !user) { showSignIn(); return; }
        // Any account change immediately clears the private UI before re-checking permissions.
        client.auth.onAuthStateChange((_event, session) => {
            if (session?.user?.id !== user.id) { hide(); location.reload(); }
        });
        // Confirm the authenticated account has not changed during initialization.
        const current = await client.auth.getUser();
        if (current.error || current.data.user?.id !== user.id) { showSignIn(); return; }
        root.hidden = false; shell.classList.add('has-member-messaging');
        shell.setAttribute('aria-labelledby', 'member-messages-title');
        try { await inbox(); } catch (error) { status.textContent = error.message; }
        if (root.dataset.recipient && root.dataset.recipient !== user.id) await select(await messageMember(client, root.dataset.recipient));
    } catch (error) {
        if (!root.hidden) status.textContent = error.message;
        else shell.querySelector('[data-messaging-loading-status]').textContent = 'Messaging could not be loaded. Please refresh and try again.';
    }

    root.querySelector('[data-message-search]').addEventListener('submit', async event => {
        event.preventDefault();
        const request = ++searchGeneration;
        searchStatus.textContent = 'Searching…';
        try {
            const results = await searchMessageMembers(client, root.querySelector('#message-search').value);
            if (request !== searchGeneration || root.hidden) return;
            root.querySelector('[data-message-results]').replaceChildren(...results.map(profile => personButton(profile)));
            searchStatus.textContent = results.length ? `${results.length} traders found.` : 'No traders found. Try a username.';
        } catch (error) { if (request === searchGeneration) searchStatus.textContent = error.message; }
    });
    compose.addEventListener('submit', async event => {
        event.preventDefault();
        if (!selected || sending) return;
        const request = generation, recipient = selected.id, draft = body.value;
        const picture = pictureInput.files[0];
        sending = true; send.disabled = true; pictureInput.disabled = true; addPicture.disabled = pictureInput.disabled; status.textContent = 'Sending…';
        try {
            const reply = replying;
            if (picture) await sendPictureMessage(client, recipient, draft, picture, reply?.id ?? null);
            else if (reply) await actOnMessage(client, 'reply', reply.id, draft, recipient);
            else await sendMessage(client, recipient, draft);
            if (request === generation && !root.hidden) {
                if (replying === reply) clearReply();
                if (pictureInput.files[0] === picture) clearPicture();
                if (body.value === draft) { body.value = ''; resizeComposer(); }
                await refreshThread(request);
            }
            await inbox();
        } catch (error) { if (request === generation) status.textContent = error.message; }
        finally { sending = false; send.disabled = root.hidden || !selected || body.disabled; pictureInput.disabled = send.disabled; addPicture.disabled = pictureInput.disabled; }
    });

    document.addEventListener('click', event => {
        thread.querySelectorAll('.message-options[open]').forEach(menu => {
            if (!menu.contains(event.target)) menu.open = false;
        });
    });

    function showAction(action, message, recipient) {
        const request = generation;
        actionDialog.classList.toggle('is-reaction-dialog', action === 'react');
        let busy = false;
        const heading = element('h2', { edit: 'Edit message', delete: 'Delete message?', react: 'React to message', forward: 'Forward message' }[action]);
        heading.id = 'message-action-title'; actionDialog.setAttribute('aria-labelledby', heading.id);
        const feedback = element('p', ''); feedback.setAttribute('role', 'status');
        const cancel = element('button', 'Cancel'); cancel.type = 'button'; cancel.addEventListener('click', () => actionDialog.close());
        actionDialog.replaceChildren(heading, feedback);
        async function save(value = null, target = null) {
            if (busy) return;
            busy = true;
            actionDialog.querySelectorAll('button').forEach(button => { button.disabled = true; });
            feedback.textContent = 'Saving…';
            try {
                await actOnMessage(client, action, message.id, value, target);
                actionDialog.close();
                if (request === generation && !root.hidden) {
                    if (action === 'delete' && replying?.id === message.id) clearReply();
                    await refreshThread(request); await inbox();
                    if (action === 'forward') status.textContent = 'Message forwarded.';
                }
            } catch (error) { feedback.textContent = error.message; }
            finally { busy = false; actionDialog.querySelectorAll('button').forEach(button => { button.disabled = false; }); }
        }
        if (action === 'edit') {
            const form = element('form', '');
            const label = element('label', 'Message'); label.htmlFor = 'edit-message-body';
            const input = element('textarea', message.body); input.id = label.htmlFor; input.required = true; input.maxLength = 4000; input.rows = 5;
            const submit = element('button', 'Save changes'); submit.type = 'submit';
            form.append(label, input, submit); form.addEventListener('submit', event => { event.preventDefault(); save(input.value); }); actionDialog.append(form);
        } else if (action === 'delete') {
            actionDialog.append(element('p', 'This replaces the message with “Message deleted” for both people. This cannot be undone.'));
            const confirm = element('button', 'Delete message'); confirm.type = 'button'; confirm.addEventListener('click', () => save()); actionDialog.append(confirm);
        } else {
            const form = element('form', '');
            const label = element('label', 'Find recipient by username'); label.htmlFor = 'forward-message-search';
            const input = element('input', ''); input.id = label.htmlFor; input.type = 'search'; input.required = true; input.maxLength = 50;
            const search = element('button', 'Search'); search.type = 'submit';
            const results = element('div', '', 'message-forward-results');
            let searchRequest = 0;
            form.append(label, input, search); actionDialog.append(form, results);
            form.addEventListener('submit', async event => {
                event.preventDefault(); const token = ++searchRequest; feedback.textContent = 'Searching…'; results.replaceChildren();
                try {
                    const profiles = await searchMessageMembers(client, input.value);
                    if (token !== searchRequest || !actionDialog.open || request !== generation) return;
                    feedback.textContent = profiles.length ? 'Choose a recipient to forward this message.' : 'No traders found.';
                    for (const profile of profiles) {
                        const button = element('button', `${profile.display_name} (@${profile.username})`); button.type = 'button';
                        button.addEventListener('click', () => save(null, profile.id)); results.append(button);
                    }
                } catch (error) { feedback.textContent = error.message; }
            });
        }
        actionDialog.append(cancel); actionDialog.showModal();
    }
}


