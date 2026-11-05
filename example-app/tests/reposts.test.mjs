import test from 'node:test';
import assert from 'node:assert/strict';
import {loadReposts, setRepost} from '../resources/js/reposts.mjs';

test('reposts use the authenticated member and preserve the original post ID', async()=>{
    const calls=[];
    const client={from:table=>{
        assert.equal(table,'post_reposts');
        const query={upsert:(row,options)=>{calls.push({row,options});return query;},delete:()=>{calls.push('delete');return query;},eq:(key,value)=>{calls.push([key,value]);return query;},then:resolve=>Promise.resolve({error:null}).then(resolve)};
        return query;
    }};
    await setRepost(client,'member',42,true);
    assert.deepEqual(calls[0].row,{user_id:'member',post_id:42});
    assert.equal(calls[0].options.ignoreDuplicates,true);
    calls.length=0;
    await setRepost(client,'member',42,false);
    assert.deepEqual(calls,['delete',['user_id','member'],['post_id',42]]);
    await assert.rejects(()=>setRepost(client,null,42,true),/Sign in/);
});
test('missing migration is distinct from a failed request',async()=>{
    const clientFor=response=>({from:()=>({select(){return this;},eq:()=>Promise.resolve(response)})});
    assert.equal(await loadReposts(clientFor({error:{code:'PGRST205'}}),'member'),null);
    await assert.rejects(()=>loadReposts(clientFor({error:new Error('offline')}),'member'),/offline/);
    const ids=await loadReposts(clientFor({data:[{post_id:42}],error:null}),'member');
    assert.ok(ids.has('42'));
});
