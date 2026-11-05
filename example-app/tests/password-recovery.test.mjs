import test from 'node:test';
import assert from 'node:assert/strict';
import {requestPasswordReset,saveRecoveryPassword} from '../resources/js/password-recovery-service.mjs';
test('requests a recovery email with the correct destination',async()=>{
    let call;
    await requestPasswordReset({auth:{resetPasswordForEmail:async(...args)=>{call=args;return {error:null};}}},' user@example.com ','https://tradesphere.example');
    assert.deepEqual(call,['user@example.com',{redirectTo:'https://tradesphere.example/reset-password'}]);
});
test('validates passwords and requires a live user before updating',async()=>{
    const calls=[];
    const client={auth:{getUser:async()=>({data:{user:{id:'me'}},error:null}),updateUser:async args=>{calls.push(args);return {error:null};}}};
    await assert.rejects(saveRecoveryPassword(client,'short','short'),/8 characters/);
    await assert.rejects(saveRecoveryPassword(client,'new-password','different'),/do not match/);
    await saveRecoveryPassword(client,'new-password','new-password');
    assert.deepEqual(calls,[{password:'new-password'}]);
    client.auth.getUser=async()=>({data:{user:null},error:null});
    await assert.rejects(saveRecoveryPassword(client,'new-password','new-password'),/expired/);
    assert.equal(calls.length,1);
});
test('email and password provider failures are surfaced',async()=>{
    await assert.rejects(requestPasswordReset({auth:{resetPasswordForEmail:async()=>({error:{code:'over_email_send_rate_limit'}})}},'user@example.com','https://example.com'),/wait/);
    await assert.rejects(saveRecoveryPassword({auth:{getUser:async()=>({data:{user:{id:'me'}},error:null}),updateUser:async()=>({error:{message:'Choose a stronger password'}})}},'password1','password1'),/stronger/);
});
