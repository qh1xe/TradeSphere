export async function loadProfileStats(client, userId) {
    const queries = [
        ['following', client.from('follows').select('*', {count:'exact', head:true}).eq('follower_id', userId)],
        ['followers', client.from('follows').select('*', {count:'exact', head:true}).eq('followed_id', userId)],
        ['likes', client.from('post_likes').select('posts!inner(user_id)', {count:'exact', head:true}).eq('posts.user_id', userId)],
    ];
    const responses = await Promise.allSettled(queries.map(async ([key, query]) => {
        const {count, error} = await query;
        if (error || count === null || count === undefined) throw error || new Error('Count unavailable');
        return [key, count];
    }));
    return Object.fromEntries(responses.map((response, index) => response.status === 'fulfilled'
        ? response.value : [queries[index][0], null]));
}

export async function initializeProfileStats(root, client, userId, requireSignIn = () => false) {
    initializeFollowList(root, client, userId, requireSignIn);
    const stats = await loadProfileStats(client, userId);
    for (const [key, count] of Object.entries(stats)) {
        const node = root.querySelector(`[data-profile-stat="${key}"]`);
        node.textContent = count === null ? '—' : count.toLocaleString();
        node.title = count === null ? 'Count unavailable. Refresh to retry.' : '';
    }
}

export async function loadFollowList(client, userId, kind, offset = 0) {
    if (!['following', 'followers'].includes(kind)) throw new Error('Invalid follow list.');
    const target = kind === 'following' ? 'followed_id' : 'follower_id';
    const filter = kind === 'following' ? 'follower_id' : 'followed_id';
    const {data, error} = await client.from('follows')
        .select(`person:profiles!${target}(id,username,display_name)`)
        .eq(filter, userId).order(target).range(offset, offset + 49);
    if (error) throw new Error('This list could not load. Please try again.');
    return data.map(row => row.person).filter(Boolean);
}

function initializeFollowList(root, client, userId, requireSignIn) {
    if (!root.followDialog) {
        const dialog = document.createElement('dialog');
        dialog.className = 'follow-list-dialog';
        const heading = document.createElement('h2');
        heading.id = 'follow-list-title-' + document.querySelectorAll('.follow-list-dialog').length;
        dialog.setAttribute('aria-labelledby', heading.id);
        const close = document.createElement('button'); close.type='button'; close.textContent='Close'; close.autofocus=true;
        close.addEventListener('click', () => dialog.close());
        const status = document.createElement('p'); status.setAttribute('role','status');
        const list = document.createElement('ul');
        const more = document.createElement('button'); more.type='button'; more.textContent='Load more'; more.hidden=true;
        dialog.append(heading, close, status, list, more); document.body.append(dialog);
        root.followDialog = {dialog, heading, status, list, more, generation:0};
        dialog.addEventListener('close', () => { ++root.followDialog.generation; });
    }
    const state = root.followDialog;
    for (const kind of ['following','followers']) {
        const count = root.querySelector(`[data-profile-stat="${kind}"]`);
        let button = count;
        if (count.tagName !== 'BUTTON') {
            button = document.createElement('button'); button.type='button'; button.className='profile-stat-button';
            button.dataset.profileStat=kind; button.textContent=count.textContent;
            count.removeAttribute('data-profile-stat'); count.replaceChildren(button);
        }
        button.setAttribute('aria-label', `View ${kind}`);
        button.setAttribute('aria-haspopup','dialog');
        button.onclick = async () => {
            if (requireSignIn()) return;
            const request = ++state.generation;
            state.heading.textContent = kind === 'following' ? 'Following' : 'Followers';
            state.list.replaceChildren(); state.more.hidden=true;
            let offset=0;
            const load = async () => {
                state.status.textContent='Loading traders…'; state.more.disabled=true;
                try {
                    const people=await loadFollowList(client,userId,kind,offset);
                    if(request!==state.generation) return;
                    for(const person of people) {
                        const item=document.createElement('li'); const link=document.createElement('a');
                        link.href='/members/'+encodeURIComponent(person.id);
                        link.textContent=(person.display_name || 'Trader')+' · @'+person.username;
                        item.append(link); state.list.append(item);
                    }
                    offset+=50; state.more.hidden=people.length<50;
                    state.status.textContent=state.list.children.length ? '' : (kind==='following' ? 'Not following any traders yet.' : 'No followers yet.');
                } catch(error) {
                    if(request!==state.generation) return;
                    state.status.textContent=error.message; state.more.textContent='Try again'; state.more.hidden=false;
                } finally { if(request===state.generation) state.more.disabled=false; }
            };
            state.more.textContent='Load more'; state.more.onclick=load;
            state.dialog.showModal(); await load();
        };
    }
}
