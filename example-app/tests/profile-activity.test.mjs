import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {postEditError} from '../resources/js/post-management.mjs';
const source=readFileSync(new URL('../resources/js/profile-activity.js',import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace('export function','function');
class Node {
    constructor(){this.children=[];this.handlers={};this.dataset={};this.textContent='';this.style={removeProperty(){},setProperty(){}};}
    append(...children){this.children.push(...children);}
    replaceChildren(){this.children=[];}
    addEventListener(name,fn){this.handlers[name]=fn;}
    setAttribute(name,value){this[name]=value;}
    focus(){}
    getBoundingClientRect(){return {top:0,bottom:100};}
}
test('Reposts tab displays original author and original content separately from authored posts',async()=>{
    const nodes=Object.fromEntries(['posts','status','more','title'].map(key=>[key,new Node()]));
    const tabs=['posts','reposts'].map(tab=>Object.assign(new Node(),{dataset:{activityTab:tab}}));
    const container={querySelector:key=>nodes[key.match(/data-activity-(\w+)/)[1]],querySelectorAll:()=>tabs};
    const queries=[];
    const original={id:42,user_id:'original-author',body:'<b>Original content</b>',created_at:'2026-10-07T10:00:00Z'};
    const client={from:table=>{
        const q={select:()=>q,eq:(key,value)=>{queries.push([table,key,value]);return q;},order:()=>q,range:()=>q,in:()=>q};
        q.then=resolve=>Promise.resolve({error:null,data:table==='profiles'?[{id:'original-author',display_name:'Alex'}]:table==='posts'?[]:[{post_id:42,created_at:'2026-10-07T11:00:00Z',posts:original}]}).then(resolve);
        return q;
    }};
    const context={document:{createElement:()=>new Node()},PHOTO_BUCKET:'photos',queryWithAvatar:query=>query(true),renderAvatar:(node,client,path,name)=>{node.textContent=name[0];}};
    runInNewContext(source,context);
    await context.initializeProfileActivity(container,client,'reposter');
    assert.equal(nodes.status.textContent,'No posts yet.');
    tabs[1].handlers.click();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(nodes.title.textContent,'Reposts');
    assert.ok(queries.some(([table,key,id])=>table==='post_reposts'&&key==='user_id'&&id==='reposter'));
    const card=nodes.posts.children[0];
    assert.equal(card.children[1].children[0].children[1].textContent,'Alex');
    assert.equal(card.children[1].children[0].href,'/members/original-author');
    assert.equal(card.children[3].textContent,'<b>Original content</b>');
    assert.equal(card.children[4].children[0].href,'/community#post-42');
    tabs[0].handlers.click();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(nodes.posts.children.length,0);
    assert.equal(nodes.status.textContent,'No posts yet.');
});

test('Profile management requires the viewer to own the post and saves inline edits',async()=>{
    for (const viewer of [null,'another-user','owner']) {
        const nodes=Object.fromEntries(['posts','status','more','title'].map(key=>[key,new Node()]));
        const container={querySelector:key=>nodes[key.match(/data-activity-(\w+)/)[1]],querySelectorAll:()=>[]};
        const post={id:7,user_id:'owner',body:'Original',created_at:new Date().toISOString()};
        const client={from:table=>{
            const q={select:()=>q,eq:()=>q,order:()=>q,range:()=>q,in:()=>q};
            q.then=resolve=>Promise.resolve({data:table==='posts'?[post]:[],error:null}).then(resolve);return q;
        }};
        let saved;
        const context={postEditError,document:{createElement:()=>new Node()},queryWithAvatar:query=>query(true),renderAvatar:()=>{},
            editPost:async(client,post,id,body)=>{saved={id,body};return {body,updated_at:'2026-10-08T10:00:00Z'};}};
        runInNewContext(source,context);
        await context.initializeProfileActivity(container,client,'owner',viewer);
        const card=nodes.posts.children[0];
        const menu=card.children[0].children[1];
        assert.equal(menu.children[0]['aria-label'],'Post options');
        const actions=menu.children[1];
        assert.deepEqual(actions.children.map(child=>child.textContent),viewer==='owner'
            ? ['Share','Edit','Delete']:['Share']);
        menu.open=true;
        menu.handlers.keydown({key:'Escape',preventDefault(){}});
        assert.equal(menu.open,false);
        if(viewer==='owner') {
            menu.open=true;
            actions.children[1].handlers.click();
            assert.equal(menu.open,false);
            const editor=card.children[5];
            assert.equal(editor.hidden,false);
            editor.children[0].children[0].value='Updated post';
            await editor.handlers.submit({preventDefault(){}});
            assert.deepEqual(saved,{id:'owner',body:'Updated post'});
            assert.equal(card.children[2].textContent,'Updated post');
            assert.equal(editor.hidden,true);
            assert.equal(actions.children[1].disabled,true);
        }
    }
});
