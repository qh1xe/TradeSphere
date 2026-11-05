import test from 'node:test';
import assert from 'node:assert/strict';
import {loadProfileStats, loadFollowList} from '../resources/js/profile-stats.mjs';

test('follow lists join the correct profile and paginate in each direction', async () => {
    const calls=[];
    const client={from:()=>({select:fields=>({eq:(field,id)=>({order:target=>({range:async (start,end)=>{
        calls.push([fields,field,id,target,start,end]);
        return {data:[{person:{id:'trader',username:'sam'}}],error:null};
    }})})})})};
    assert.equal((await loadFollowList(client,'me','following',50))[0].id,'trader');
    await loadFollowList(client,'me','followers');
    assert.deepEqual(calls,[['person:profiles!followed_id(id,username,display_name)','follower_id','me','followed_id',50,99],['person:profiles!follower_id(id,username,display_name)','followed_id','me','follower_id',0,49]]);
});

test('counts both follow directions and likes received across all owned posts', async () => {
    const calls=[];
    const client={from:table=>({select:(fields,options)=>({eq:async (field,id)=>{
        calls.push({table,fields,options,field,id});
        return {count:field==='follower_id'?3:field==='followed_id'?5:12,error:null};
    }})})};
    assert.deepEqual(await loadProfileStats(client,'me'),{following:3,followers:5,likes:12});
    assert.deepEqual(calls.map(call=>[call.table,call.field,call.id]),[['follows','follower_id','me'],['follows','followed_id','me'],['post_likes','posts.user_id','me']]);
    assert.equal(calls[2].fields,'posts!inner(user_id)');
    for(const call of calls) assert.deepEqual(call.options,{count:'exact',head:true});
});
test('preserves zero counts and reports failed counts as unavailable', async () => {
    const client={from:table=>({select:()=>({eq:async ()=>({count:table==='follows'?0:null,error:table==='follows'?null:{message:'offline'}})})})};
    assert.deepEqual(await loadProfileStats(client,'me'),{following:0,followers:0,likes:null});
});
