import test from 'node:test';
import assert from 'node:assert/strict';
import { communityName, createCommunity } from '../resources/js/communities.mjs';
test('community names normalize to stable tags',()=>{
 assert.deepEqual(communityName('  Crypto   Trading '),{name:'Crypto Trading',slug:'crypto-trading'});
 assert.equal(communityName('CRYPTO-Trading').slug,'crypto-trading');
 for(const name of ['ab','<script>','bad--name','x'.repeat(51)]) assert.throws(()=>communityName(name));
});
test('community creation requires a user and persists the account UUID',async()=>{
 await assert.rejects(createCommunity({},null,'Crypto'),/Sign in/);
 let payload;const expected={slug:'crypto',name:'Crypto'};
 const client={from:()=>({insert:value=>{payload=value;return {select:()=>({single:async()=>({data:expected})})};}})};
 assert.deepEqual(await createCommunity(client,{id:'user-id'},'Crypto'),expected);
 assert.equal(payload.created_by,'user-id');
});
test('concurrent duplicate creation selects the existing community',async()=>{
 const existing={slug:'crypto',name:'Crypto'};
 const client={from:()=>({insert:()=>({select:()=>({single:async()=>({error:{code:'23505'}})})}),select:()=>({eq:()=>({single:async()=>({data:existing})})})})};
 assert.deepEqual(await createCommunity(client,{id:'user-id'},'CRYPTO'),existing);
});
