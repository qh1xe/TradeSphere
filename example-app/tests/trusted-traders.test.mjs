import test from 'node:test';
import assert from 'node:assert/strict';
import {trustedTraders,setTrustedTrader} from '../resources/js/trusted-traders.mjs';
const id='12345678-1234-1234-1234-123456789abc';
test('assignment and removal use a protected RPC with explicit target and state',async()=>{
    const calls=[]; const client={rpc:async(name,args)=>{calls.push([name,args]);return {error:null};}};
    await setTrustedTrader(client,id,true); await setTrustedTrader(client,id,false);
    assert.deepEqual(calls,[['set_trusted_trader',{p_user_id:id,p_trusted:true}],['set_trusted_trader',{p_user_id:id,p_trusted:false}]]);
    await assert.rejects(setTrustedTrader(client,'invalid',true));
    await assert.rejects(setTrustedTrader(client,id,'true'));
    assert.equal(calls.length,2);
});
test('denied changes report failure and failed lookups never grant a tag',async()=>{
    const denied={rpc:async()=>({error:{code:'42501'}})};
    await assert.rejects(setTrustedTrader(denied,id,true),/could not be saved/);
    assert.equal(await trustedTraders(denied),null);
    assert.equal((await trustedTraders({rpc:async()=>({data:[{user_id:id}],error:null})})).has(id),true);
});
