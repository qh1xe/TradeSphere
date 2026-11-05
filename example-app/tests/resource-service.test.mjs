import test from 'node:test';
import assert from 'node:assert/strict';
import {resourceValues, publishResource, setResourceLike, editResource} from '../resources/js/resource-service.mjs';
const values={title:' Guide ',url:'https://example.com',description:' Clear references '};
test('normalizes resource input and rejects unsafe links or missing explanations',()=>{
    assert.deepEqual(resourceValues(values),{title:'Guide',url:'https://example.com/',description:'Clear references'});
    for(const url of ['javascript:alert(1)','data:text/html,test','https://user:password@example.com','invalid']) assert.throws(()=>resourceValues({...values,url}));
    assert.throws(()=>resourceValues({...values,description:' '}));
    assert.throws(()=>resourceValues({...values,title:'a'.repeat(121)}));
});
test('publishes using the authenticated contributor and reports database denial',async()=>{
    let inserted;
    const client={from:table=>{assert.equal(table,'community_resources');return {insert:row=>{inserted=row;return {select:()=>({single:async()=>({data:{id:1,...row},error:null})})};}};}};
    await assert.rejects(publishResource(client,null,values),/Sign in/);
    const resource=await publishResource(client,'trader',values);
    assert.equal(inserted.user_id,'trader'); assert.equal(resource.title,'Guide');
    const denied={from:()=>({insert:()=>({select:()=>({single:async()=>({data:null,error:{code:'42501'}})})})})};
    await assert.rejects(publishResource(denied,'trader',values),/approved contributors/);
});

test('resource likes are idempotent and removal is scoped to the current user', async () => {
    const calls=[];
    const query={
        upsert: async (row,options)=>{calls.push(['upsert',row,options]);return {error:null};},
        delete: ()=>{calls.push(['delete']);return query;},
        eq: (key,value)=>{calls.push([key,value]);return query;},
        then: resolve=>Promise.resolve({error:null}).then(resolve),
    };
    const client={from: table=>{assert.equal(table,'resource_likes');return query;}};
    await assert.rejects(setResourceLike(client,null,42,true),/Sign in/);
    await setResourceLike(client,'member',42,true);
    assert.deepEqual(calls[0],['upsert',{user_id:'member',resource_id:42},{onConflict:'user_id,resource_id',ignoreDuplicates:true}]);
    await setResourceLike(client,'member',42,false);
    assert.deepEqual(calls.slice(1),[['delete'],['resource_id',42],['user_id','member']]);
    const denied={from:()=>({upsert:async()=>({error:{code:'42501'}})})};
    await assert.rejects(setResourceLike(denied,'member',42,true),/could not be saved/);
});

test('resource editing checks ownership, validates input and scopes the update', async () => {
    const calls=[];
    const resource={id:7,user_id:'author'};
    const query={update:row=>{calls.push(['update',row]);return query;},eq:(key,value)=>{calls.push([key,value]);return query;},select:()=>query,single:async()=>({data:{...resource,...resourceValues(values)},error:null})};
    const client={from:table=>{assert.equal(table,'community_resources');return query;}};
    await assert.rejects(editResource(client,resource,'other',values),/own resources/);
    await assert.rejects(editResource(client,resource,'author',{...values,url:'javascript:alert(1)'}),/valid http/);
    const updated=await editResource(client,resource,'author',values);
    assert.equal(updated.title,'Guide');
    assert.deepEqual(calls,[['update',resourceValues(values)],['id',7],['user_id','author']]);
    query.single=async()=>({data:null,error:{code:'42501'}});
    await assert.rejects(editResource(client,resource,'author',values),/could not be updated/);
});
