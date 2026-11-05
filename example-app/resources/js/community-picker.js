import { communityName, createCommunity, defaultCommunities } from './communities.mjs';
import { postCountLabel } from './community-counts.mjs';

export function initializeCommunityPicker(root, {client, user, onSelect, requireSignIn, initial, getCount = () => undefined, popularLimit = 0}) {
    const input=root.querySelector('input[type="search"]');
    const results=root.querySelector('[data-community-results]');
    const status=root.querySelector('[role="status"]');
    const selected=root.querySelector('input[type="hidden"]');
    let generation=0, timer, busy=false, selectedName='';
    const choose=community=>{
        ++generation; clearTimeout(timer);
        if (selected) selected.value=community.slug;
        input.value=community.name;
        selectedName=community.name;
        results.replaceChildren();
        status.textContent='Selected: '+community.name;
        onSelect(community);
    };
    const action=(label, callback)=>{
        const button=document.createElement('button'); button.type='button';button.textContent=label;
        button.addEventListener('click',callback);results.append(button);return button;
    };
    async function search(showPopular = false) {
        const request=++generation;
        const term=showPopular ? '' : input.value.trim();
        const popular = popularLimit > 0 && !term;
        results.replaceChildren();status.textContent='Searching communities…';
        let rows, ready=true;
        try {
            if (popular) {
                rows=[];
                for (let offset=0; ; offset+=1000) {
                    const response=await client.from('communities').select('slug,name').order('name').range(offset,offset+999);
                    if(response.error) throw response.error;
                    rows.push(...response.data);
                    if(response.data.length<1000) break;
                }
            } else {
            const response=await client.from('communities').select('slug,name')
                .ilike('name','%'+term.replace(/[\\%_]/g,'\\$&')+'%').order('name').limit(20);
            if(response.error) throw response.error;
            rows=response.data;
            }
        } catch {
            ready=false;
            rows=defaultCommunities.filter(c=>c.name.toLowerCase().includes(term.toLowerCase()));
        }
        if(request!==generation) return;
        if(popular) rows=rows.sort((a,b)=>(getCount(b.slug) || 0)-(getCount(a.slug) || 0) || a.name.localeCompare(b.name)).slice(0,popularLimit);
        status.textContent=ready ? (rows.length ? 'Choose a community below.' : 'No matching communities.') : 'Community search is unavailable. You can still choose a default community.';
        if(ready && popular && rows.length) status.textContent='Popular communities. Search to find another.';
        for(const community of rows) {
            const count = getCount(community.slug);
            action(community.name + (count === undefined ? '' : ' · ' + postCountLabel(count)),()=>choose(community));
        }
        let candidate;
        try {candidate=communityName(term);} catch { /* Incomplete names are search queries. */ }
        if(ready && candidate && !rows.some(c=>c.slug===candidate.slug)) {
            action('Create “'+candidate.name+'”',async()=>{
                if(busy || requireSignIn()) return;
                busy=true;input.disabled=true;
                results.querySelectorAll('button').forEach(button=>{button.disabled=true;});
                status.textContent='Creating community…';
                try {
                    const community=await createCommunity(client,user,candidate.name);
                    choose(community);status.textContent='Community ready: '+community.name;
                } catch(error) {status.textContent=error.message;}
                finally {busy=false;input.disabled=false;results.querySelectorAll('button').forEach(button=>{button.disabled=false;});}
            });
        } else if(ready && !rows.length && term && !candidate) status.textContent='No matches. To create a community, use 3–50 letters, numbers, spaces or single hyphens.';
    }
    input.addEventListener('input',()=>{
        ++generation;clearTimeout(timer);
        if(selected) selected.value='';
        results.replaceChildren();status.textContent='Searching communities…';
        timer=setTimeout(search,200);
    });
    input.addEventListener('focus',()=>{if(!busy) search(popularLimit > 0 && input.value===selectedName);});
    input.addEventListener('keydown',event=>{
        if(event.key==='Enter'){event.preventDefault();clearTimeout(timer);search();}
        if(event.key==='ArrowDown'){event.preventDefault();results.querySelector('button')?.focus();}
        if(event.key==='Escape'){++generation;clearTimeout(timer);results.replaceChildren();event.stopPropagation();}
    });
    if(initial) choose(initial);
    return {select:choose, showPopular:()=>search(true)};
}
