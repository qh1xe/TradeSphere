import test from 'node:test';
import assert from 'node:assert/strict';
import { moderate, ownerAccess, moderationDuration } from '../resources/js/moderation-service.mjs';
const user = '11111111-1111-1111-1111-111111111111';
test('moderation always calls the protected server RPC with explicit target and reason', async () => {
    let request;
    await moderate({rpc: async (...args) => {request=args; return {error:null};}}, 'suspend', user, '  Repeated harassment  ', 7);
    assert.deepEqual(request, ['moderate_community', {p_action:'suspend',p_reason:'Repeated harassment',p_user_id:user,p_content_id:null,p_days:7}]);
});
test('demo targets, unsupported actions, empty reasons and invalid durations never reach the server', async () => {
    const client = {rpc: () => {throw new Error('unexpected server call');}};
    for (const args of [['delete_post','demo-nasdaq','reason'],['grant_owner',user,'reason'],['warn',user,' '],['suspend',user,'reason',2]]) {
        await assert.rejects(moderate(client,...args), error => error.message !== 'unexpected server call');
    }
});
test('permission errors are shown and missing setup fails closed', async () => {
    await assert.rejects(moderate({rpc:async()=>({error:{message:'Only the site owner can moderate the community.'}})},'delete_post',1,'Spam'), /Only the site owner/);
    assert.equal(await ownerAccess({rpc:async()=>({error:{code:'PGRST202'}})}), false);
    assert.equal(await ownerAccess({rpc:async()=>({data:false})}), false);
    assert.equal(await ownerAccess({rpc:async()=>({data:true})}), true);
    await assert.rejects(ownerAccess({rpc:async()=>({error:{code:'network'}})}), /could not be checked/);
});

test('warnings send duration to the server and reject unsupported durations', async () => {
    let request;
    await moderate({rpc: async (_name, args) => {request=args; return {error:null};}}, 'warn', user, 'Be respectful', 30);
    assert.equal(request.p_days, 30);
    await assert.rejects(moderate({rpc:()=>assert.fail('must not call server')}, 'warn', user, 'Reason', 2), /duration/);
});
test('duration descriptions distinguish active, expired, indefinite and legacy notices', () => {
    const entry = {action:'warn', duration_days:7, until_at:'2026-10-15T12:00:00Z'};
    assert.match(moderationDuration(entry, Date.parse('2026-10-08')), /7 days · Expires/);
    assert.match(moderationDuration(entry, Date.parse('2026-10-16')), /Expired/);
    assert.equal(moderationDuration({action:'warn',until_at:'infinity'}), 'No expiry');
    assert.equal(moderationDuration({action:'suspend',until_at:'infinity'}), 'Until restored');
    assert.equal(moderationDuration({action:'warn',until_at:null}), 'Duration not recorded');
    assert.equal(moderationDuration({action:'restore'}), '');
});