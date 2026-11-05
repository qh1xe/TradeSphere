import test from 'node:test';
import assert from 'node:assert/strict';
import {verifiedStaff} from '../resources/js/verified-staff.mjs';
test('staff badges use trusted server assignments only',async()=>{
 const staff=await verifiedStaff({rpc:async name=>{assert.equal(name,'verified_staff');return {data:[{user_id:'owner-id'}]};}});
 assert.equal(staff.has('owner-id'),true);
 assert.equal(staff.has('member-id'),false);
});
test('missing migration or network errors never mark members as staff',async()=>{
 assert.equal((await verifiedStaff({rpc:async()=>({error:{code:'PGRST202'}})})).size,0);
 assert.equal((await verifiedStaff({rpc:async()=>{throw new Error('offline');}})).size,0);
});
