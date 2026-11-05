import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source = readFileSync(new URL('../resources/js/member-profile.js', import.meta.url), 'utf8')
    .replace(/^import .*;\r?\n/gm, '').replace('export function', 'function');
class Element {
    constructor() { this.children=[]; this.handlers={}; this.textContent=''; this.parentElement={}; }
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children=nodes; }
    addEventListener(name, callback) { this.handlers[name]=callback; }
}
function setup() {
    const selectors=['[role="status"]','[data-member-content]','[data-member-about]','[data-member-posts]','[data-member-more]','[data-member-close]','h2','[data-member-handle]','[data-member-badge]','[data-member-avatar]','[data-member-bio]','[data-member-interests]'];
    const nodes=Object.fromEntries(selectors.map(key=>[key,new Element()]));
    const dialog=new Element(); dialog.querySelector=key=>nodes[key];
    dialog.showModal=()=>{dialog.open=true;}; dialog.close=()=>{dialog.open=false;dialog.handlers.close();};
    const queries=[];
    const client={from: table=>{
        const query={select:()=>query,eq:(key,value)=>{queries.push([table,key,value]);return query;},order:()=>query,range:()=>query,maybeSingle:()=>query};
        query.then=resolve=>Promise.resolve({error:null,data:table==='profiles'?{id:'author',display_name:'Alex',username:'alex',bio:'Learning charts',trading_interests:'Stocks'}:[{id:42,user_id:'author',body:'<script>untrusted</script>',created_at:'2026-10-07T10:00:00Z'}]}).then(resolve);
        return query;
    }};
    const context={document:{getElementById:id=>id==='member-profile-page'?null:dialog,createElement:()=>new Element()},queryWithAvatar:factory=>factory(false),verifiedStaff:async()=>new Set(),trustedTraders:async()=>new Set(),renderAvatar:()=>{},staffBadge:()=>new Element(),PHOTO_BUCKET:'photos',initializeProfileActivity:async(_container,_client,id)=>queries.push(['activity','user_id',id])};
    runInNewContext(source,context);
    return {initialize:context.initializeMemberProfile,client,nodes,dialog,queries};
}
test('member bio loads and activity tabs are scoped to the selected member',async()=>{
    const {initialize,client,nodes,queries}=setup();
    await initialize(client,()=>false)('author');
    assert.equal(nodes['h2'].textContent,'Alex');
    assert.equal(nodes['[data-member-bio]'].textContent,'Learning charts');
    assert.equal(nodes['[data-member-about]'].hidden,false);
    assert.ok(queries.some(([table,key,id])=>table==='activity'&&key==='user_id'&&id==='author'));
});
test('signed-out visitor can browse a member profile without a sign-in prompt',async()=>{
    const {initialize,client,dialog,queries}=setup();
    await initialize(client,()=>true)('author');
    assert.equal(dialog.open,true);
    assert.ok(queries.some(([table]) => table === 'profiles'));
    assert.ok(queries.some(([table]) => table === 'activity'));
});
