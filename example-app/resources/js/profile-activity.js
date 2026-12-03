import { PHOTO_BUCKET } from './post-photo.mjs';
import { queryWithAvatar, renderAvatar } from './avatar.mjs';
import { editPost, deletePost, postEditError } from './post-management.mjs';

export function initializeProfileActivity(container, client, memberId, viewerId = null) {
    const list = container.querySelector('[data-activity-posts]');
    const status = container.querySelector('[data-activity-status]');
    const more = container.querySelector('[data-activity-more]');
    let tab = 'posts', offset = 0, generation = 0, loading = false;
    function resizeList() {
        const cards = [...list.children];
        if (cards.length <= 3) {
            list.style.removeProperty('--profile-posts-height');
            return;
        }
        const height = cards[2].getBoundingClientRect().bottom - list.getBoundingClientRect().top + list.scrollTop;
        list.style.setProperty('--profile-posts-height', `${Math.ceil(height)}px`);
    }
    // Recalculate when photos load or cards wrap at a different screen width.
    const cardResize = typeof ResizeObserver === 'function' ? new ResizeObserver(resizeList) : null;
    const node = (tag, text) => { const el=document.createElement(tag); if(text !== undefined) el.textContent=text; return el; };
    async function load(request) {
        if (loading) return;
        loading=true; more.disabled=true; status.textContent='Loading…';
        try {
            const query = tab === 'posts'
                ? client.from('posts').select('*').eq('user_id',memberId)
                : client.from('post_reposts').select('post_id,created_at,posts!inner(*)').eq('user_id',memberId);
            const {data,error} = await query.order('created_at',{ascending:false}).order(tab === 'posts' ? 'id' : 'post_id',{ascending:false}).range(offset,offset+20);
            if (error) throw error;
            if (request !== generation) return;
            const rows=data || [];
            const visible=rows.slice(0,20);
            const ids=[...new Set(visible.map(row=>(tab==='posts'?row:row.posts)?.user_id).filter(Boolean))];
            const authors=ids.length ? await queryWithAvatar(include => client.from('profiles').select('id,display_name,username' + (include ? ',avatar_path' : '')).in('id',ids)) : {data:[]};
            if(authors.error) throw authors.error;
            if(request !== generation) return;
            for (const row of visible) {
                const post=tab==='posts'?row:row.posts;
                if(!post)continue;
                const card=node('article');card.className='community-post profile-activity-post';
                if(tab==='reposts') { const note=node('div','Reposted '+new Date(row.created_at).toLocaleString()); note.className='profile-repost-note'; card.append(note); }
                const author=authors.data?.find(person=>person.id===post.user_id);
                const header=node('header');header.className='community-post-header';
                const name=author?.display_name || 'Trader';
                const link=node('a');link.className='member-profile-link';link.href='/members/'+encodeURIComponent(post.user_id);
                link.setAttribute('aria-label','View profile of '+name);
                const avatar=node('span');avatar.className='post-avatar';avatar.setAttribute('aria-hidden','true');
                renderAvatar(avatar,client,author?.avatar_path,name);
                link.append(avatar,node('strong',name));header.append(link);
                const time=node('time',new Date(post.created_at).toLocaleString());time.dateTime=post.created_at;
                if(post.updated_at)time.textContent+=' · edited';
                const body=node('p',post.body);
                card.append(header,time,body);
                if(post.photo_path) {
                    const image=node('img');image.className='community-post-photo';image.alt='Photo shared in the original post';image.loading='lazy';card.append(image);
                    client.storage.from(PHOTO_BUCKET).createSignedUrl(post.photo_path,3600).then(({data,error})=>{
                        if(request!==generation)return;
                        if(error)image.replaceWith(node('p','Photo unavailable.'));else image.src=data.signedUrl;
                    }).catch(()=>image.replaceWith(node('p','Photo unavailable.')));
                    image.addEventListener('error',()=>image.replaceWith(node('p','Photo unavailable.')),{once:true});
                }
                const conversation=node('a','View conversation →');conversation.href='/community#post-'+post.id;const actions=node('div');actions.className='community-post-actions';actions.append(conversation);card.append(actions);list.append(card);
                const menu=node('details');menu.className='profile-post-menu';
                const trigger=node('summary','⋯');trigger.setAttribute('aria-label','Post options');
                const options=node('div');options.className='profile-post-menu-options';
                menu.append(trigger,options);header.append(menu);
                menu.addEventListener('keydown',event=>{
                    if(event.key==='Escape'){event.preventDefault();menu.open=false;trigger.focus();}
                });
                menu.addEventListener('focusout',event=>{
                    if(!menu.contains(event.relatedTarget))menu.open=false;
                });
                const button = (label, handler) => {
                    const control=node('button',label);control.type='button';
                    control.addEventListener('click',event=>{menu.open=false;trigger.focus();return handler(event);});options.append(control);return control;
                };
                const feedback=node('p');feedback.className='profile-post-feedback';feedback.setAttribute('role','status');card.append(feedback);
                button('Share',async () => {
                    const url=new URL(conversation.href,window.location.origin).href;
                    try { await navigator.clipboard.writeText(url); feedback.textContent='Post link copied.'; }
                    catch {
                        feedback.textContent='Copy this post link: ';
                        const input=node('input');input.type='text';input.readOnly=true;input.value=url;
                        input.setAttribute('aria-label','Post link');feedback.append(input);input.focus();input.select();
                    }
                });
                if (viewerId && post.user_id===viewerId) {
                    const updateEditAvailability=()=>{
                        const reason=postEditError(post);edit.disabled=Boolean(reason);
                        edit.title=reason || 'Edit once within 14 days of publishing';
                    };
                    const editor=node('form');editor.className='profile-post-editor';editor.hidden=true;
                    const label=node('label','Edit your post');const field=node('textarea');field.value=post.body;field.required=true;field.maxLength=5100;field.rows=5;label.append(field);
                    const save=node('button','Save changes');save.type='submit';
                    const cancel=node('button','Cancel');cancel.type='button';
                    editor.append(label,save,cancel);card.append(editor);
                    const edit=button('Edit',()=>{
                        const reason=postEditError(post);
                        if(reason){feedback.textContent=reason;updateEditAvailability();return;}
                        editor.hidden=false;field.value=post.body;field.focus();
                    });
                    updateEditAvailability();
                    menu.addEventListener('toggle',()=>{if(menu.open)updateEditAvailability();});
                    cancel.addEventListener('click',()=>{editor.hidden=true;trigger.focus();});
                    editor.addEventListener('submit',async event=>{
                        event.preventDefault();if(save.disabled)return;
                        save.disabled=cancel.disabled=field.disabled=edit.disabled=remove.disabled=confirm.disabled=true;feedback.textContent='Saving…';
                        try {
                            const updated=await editPost(client,post,viewerId,field.value);
                            Object.assign(post,updated);body.textContent=post.body;
                            time.textContent=new Date(post.created_at).toLocaleString()+' · edited';
                            editor.hidden=true;feedback.textContent='Post updated.';trigger.focus();resizeList();
                        } catch(error) {feedback.textContent=error.message;}
                        finally {save.disabled=cancel.disabled=field.disabled=remove.disabled=confirm.disabled=false;updateEditAvailability();}
                    });
                    const confirmation=node('div');confirmation.className='profile-post-delete';confirmation.hidden=true;
                    const confirm=node('button','Delete post');confirm.type='button';
                    const keep=node('button','Cancel');keep.type='button';
                    confirmation.append(node('p','Delete this post? This cannot be undone.'),confirm,keep);card.append(confirmation);
                    const remove=button('Delete',()=>{confirmation.hidden=false;confirm.focus();});
                    keep.addEventListener('click',()=>{confirmation.hidden=true;trigger.focus();});
                    confirm.addEventListener('click',async()=>{
                        if(confirm.disabled)return;
                        confirm.disabled=keep.disabled=edit.disabled=remove.disabled=save.disabled=true;
                        try {
                            const outcome=await deletePost(client,post,viewerId);
                            if(request!==generation)return;
                            cardResize?.unobserve(card);card.remove();offset=Math.max(0,offset-1);resizeList();
                            status.textContent=outcome.photoCleanupFailed?'Post deleted. Its stored photo could not be removed.':'Post deleted.';
                            list.focus();
                        } catch(error) {feedback.textContent=error.message;}
                        finally {confirm.disabled=keep.disabled=remove.disabled=save.disabled=false;updateEditAvailability();}
                    });
                }
            }
            offset+=visible.length;more.hidden=rows.length<=20;more.textContent='Load more';
            resizeList();
            for (const card of [...list.children].slice(0, 3)) cardResize?.observe(card);
            status.textContent=offset?'':tab==='posts'?'No posts yet.':'No reposts yet.';
        } catch(error) {
            if(request!==generation)return;
            status.textContent=['42P01','PGRST205'].includes(error.code)?'Reposts are not available yet. Database setup is required.':'Posts could not load. Try again.';
            more.hidden=false;more.textContent='Retry';
        } finally {if(request===generation){loading=false;more.disabled=false;}}
    }
    const buttons = container.querySelectorAll('[data-activity-tab]');
    function selectActivity(nextTab) {
        if (nextTab === tab) return;
        cardResize?.disconnect();
        tab=nextTab;offset=0;loading=false;list.replaceChildren();list.scrollTop=0;more.hidden=true;
        resizeList();
        const title = container.querySelector('[data-activity-title]');
        if (title) title.textContent = tab === 'posts' ? 'Posts' : 'Reposts';
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.activityTab === tab)));
        load(++generation);
    }
    buttons.forEach(button => button.addEventListener('click', () => selectActivity(button.dataset.activityTab)));
    container.querySelector('[data-activity-filter]')?.addEventListener('change', event => selectActivity(event.target.value));
    more.addEventListener('click',()=>load(generation));
    return load(++generation);
}
