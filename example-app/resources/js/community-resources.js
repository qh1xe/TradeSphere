import {publishResource, resourceValues, setResourceLike, editResource} from './resource-service.mjs';
import {queryWithAvatar, renderAvatar} from './avatar.mjs';
import {verifiedStaff, staffBadge} from './verified-staff.mjs';
import {trustedTraders, trustedTraderBadge} from './trusted-traders.mjs';

export async function initializeResources(client, user) {
    const root = document.querySelector('#community-resources');
    const status = root.querySelector('[role="status"]');
    const list = root.querySelector('[data-resource-list]');
    const form = root.querySelector('form');
    if (!user) { status.textContent='Sign in to browse community resources.'; return; }
    const make = (tag, text) => { const node=document.createElement(tag); node.textContent=text; return node; };
    const dialog=make('dialog','');dialog.className='resource-edit-dialog';
    dialog.setAttribute('aria-labelledby','resource-edit-title');
    const editor=make('form','');editor.className='resource-form';
    const editHeading=make('h2','Edit your resource');editHeading.id='resource-edit-title';editor.append(editHeading);
    const fields={};
    for(const [name,label,max] of [['title','Title',120],['url','Link',2048],['description','Why you trust this resource',2000]]) {
        const caption=make('label',label);caption.htmlFor='edit-resource-'+name;
        const input=make(name==='description'?'textarea':'input','');input.id=caption.htmlFor;input.name=name;input.required=true;input.maxLength=max;
        if(name==='url')input.type='url';
        if(name==='description')input.rows=5;
        fields[name]=input;editor.append(caption,input);
    }
    const editError=make('p','');editError.setAttribute('role','alert');
    const save=make('button','Save changes');save.type='submit';
    const cancel=make('button','Cancel');cancel.type='button';
    editor.append(editError,save,cancel);dialog.append(editor);root.append(dialog);
    let editing=null,saving=false;
    cancel.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault();});
    dialog.addEventListener('close',()=>{editing=null;});
    function openEditor(resource,update,trigger) {
        editing={resource,update,trigger};
        for(const name of Object.keys(fields))fields[name].value=resource[name];
        editError.textContent='';dialog.showModal();
    }
    editor.addEventListener('submit',async event=>{
        event.preventDefault();if(!editing || saving)return;
        saving=true;editError.textContent='';
        const controls=[...Object.values(fields),save,cancel];controls.forEach(control=>control.disabled=true);
        try {
            const current=editing;
            const updated=await editResource(client,current.resource,user.id,Object.fromEntries(Object.entries(fields).map(([name,input])=>[name,input.value])));
            Object.assign(current.resource,updated);current.update(updated);
            dialog.close();current.trigger.focus();status.textContent='Resource updated.';
        } catch(error) {editError.textContent=error.message;}
        finally {saving=false;controls.forEach(control=>control.disabled=false);}
    });
    const authors = new Map();
    let likesAvailable = true;
    let staff = new Set(), trusted = new Set();
    async function loadAuthors(resources) {
        const ids=[...new Set(resources.map(resource=>resource.user_id))].filter(id=>!authors.has(id));
        if (!ids.length) return;
        const response=await queryWithAvatar(include => client.from('profiles').select('id,display_name' + (include ? ',avatar_path' : '')).in('id',ids));
        if (!response.error) response.data?.forEach(profile=>authors.set(profile.id,profile));
    }
    async function refreshLikes(id, button) {
        const response=await client.from('resource_likes').select('user_id').eq('resource_id',id);
        if(response.error) throw new Error('Resource likes could not load. Please try again.');
        const liked=response.data.some(like=>like.user_id===user.id);
        button.textContent=`${liked ? '\u2665' : '\u2661'} ${response.data.length}`;
        button.setAttribute('aria-pressed',String(liked));
        button.setAttribute('aria-label',`${liked ? 'Unlike' : 'Like'} resource (${response.data.length} likes)`);
    }
    function append(resource, first=false, likes=[]) {
        const card=make('article',''); card.className='community-post resource-card';
        card.id='resource-'+resource.id;
        let values;
        try { values=resourceValues(resource); } catch { return; }
        const link=make('a',values.title); link.href=values.url; link.target='_blank'; link.rel='noopener noreferrer';
        const heading=make('h3',''); heading.append(link);
        const profile=authors.get(resource.user_id);
        const name=profile?.display_name || 'Trader';
        const header=make('header','');header.className='community-post-header';
        const author=make('a','');author.className='member-profile-link';
        author.href='/members/'+encodeURIComponent(resource.user_id);
        author.setAttribute('aria-label','View profile of '+name);
        const avatar=make('span','');avatar.className='post-avatar';avatar.setAttribute('aria-hidden','true');
        renderAvatar(avatar,client,profile?.avatar_path,name);
        author.append(avatar,make('strong',name));header.append(author);
        if(staff.has(resource.user_id))header.append(staffBadge());
        if(trusted?.has(resource.user_id))header.append(trustedTraderBadge());
        const time=make('time',new Date(resource.created_at).toLocaleString());time.dateTime=resource.created_at;
        const host=make('small',new URL(values.url).hostname),description=make('p',values.description);
        card.append(header,time,heading,host,description);
        const actions=make('div','');actions.className='community-post-actions';
        const liked=likes.some(like=>like.user_id===user.id);
        const like=make('button',`${liked ? '\u2665' : '\u2661'} ${likes.length}`);like.type='button';
        like.setAttribute('aria-pressed',String(liked));
        like.setAttribute('aria-label',`${liked ? 'Unlike' : 'Like'} resource (${likes.length} likes)`);
        like.disabled=!likesAvailable;
        if(!likesAvailable)like.title='Resource likes are not available yet.';
        like.addEventListener('click',async()=>{
            like.disabled=true;
            try {
                await setResourceLike(client,user.id,resource.id,like.getAttribute('aria-pressed')!=='true');
                await refreshLikes(resource.id,like);
                status.textContent='';
            } catch(error) {status.textContent=error.message;}
            finally {like.disabled=false;}
        });
        const share=make('button','Share');share.type='button';
        share.setAttribute('aria-label','Share resource: '+values.title);
        share.addEventListener('click',async()=>{
            try {await navigator.clipboard.writeText(values.url);status.textContent='Resource link copied.';}
            catch {window.prompt('Copy this resource link:',values.url);}
        });
        actions.append(like);
        if(resource.user_id===user.id) {
            const menu=make('details','');menu.className='post-options';
            const trigger=make('summary','...');trigger.setAttribute('aria-label','Options for your resource');trigger.title='Resource options';
            const dropdown=make('div','');dropdown.className='post-options-dropdown';
            const edit=make('button','Edit resource');edit.type='button';
            edit.addEventListener('click',()=>{menu.open=false;openEditor(resource,updated=>{
                values=resourceValues(updated);link.textContent=values.title;link.href=values.url;
                host.textContent=new URL(values.url).hostname;description.textContent=values.description;
            },trigger);});
            dropdown.append(edit);menu.append(trigger,dropdown);header.append(menu);
        }
        actions.append(share);card.append(actions);
        if(first) list.prepend(card); else list.append(card);
    }
    try {
        const [permission, resources, staffMembers, trustedMembers] = await Promise.all([
            client.rpc('can_share_resources'),
            client.from('community_resources').select('id,title,url,description,user_id,created_at').order('created_at',{ascending:false}).limit(100),
            verifiedStaff(client),
            trustedTraders(client),
        ]);
        staff=staffMembers;trusted=trustedMembers;
        if(resources.error) throw resources.error;
        form.hidden=Boolean(permission.error) || permission.data!==true;
        const rows=resources.data || [];
        const [,likes] = await Promise.all([
            loadAuthors(rows),
            rows.length ? client.from('resource_likes').select('resource_id,user_id').in('resource_id',rows.map(resource=>resource.id)) : {data:[]},
        ]);
        likesAvailable=!likes.error;
        rows.forEach(resource=>append(resource,false,(likes.data || []).filter(like=>String(like.resource_id)===String(resource.id))));
        status.textContent=!likesAvailable ? 'Resource likes are unavailable. Database setup may be required.' : rows.length ? '' : 'No resources yet. Approved traders can share the first one.';
    } catch { status.textContent='Resources are unavailable. Please try again later.'; return; }
    form.addEventListener('submit',async event=>{
        event.preventDefault();
        const submit=form.querySelector('button'); submit.disabled=true;
        status.textContent='Sharing resource...';
        try {
            const resource=await publishResource(client,user.id,Object.fromEntries(new FormData(form)));
            await loadAuthors([resource]);
            append(resource,true); form.reset(); status.textContent='Resource shared.';
        } catch(error) { status.textContent=error.message; }
        finally { submit.disabled=false; }
    });
}
