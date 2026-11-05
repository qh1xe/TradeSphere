import test from 'node:test';
import assert from 'node:assert/strict';
import { saveAvatar } from '../resources/js/avatar.mjs';
const photo = { type: 'image/png', size: 100 };
function mock({ uploadError, saveError } = {}) {
    const calls = [];
    const bucket = { upload: async (...args) => { calls.push(['upload', ...args]); return { error: uploadError }; }, remove: async paths => { calls.push(['remove', paths]); return {}; } };
    const query = { eq: (...args) => { calls.push(['owner', ...args]); return query; }, select: () => query, single: async () => ({ error: saveError }) };
    return { calls, client: { storage: { from: () => bucket }, from: () => ({ update: value => { calls.push(['update', value]); return query; } }) } };
}
test('saves uploaded picture under the account UUID and updates only that profile', async () => {
    const {client, calls} = mock();
    const path = await saveAvatar(client, 'account-id', photo);
    assert.match(path, /^account-id\/.+\.png$/);
    assert.deepEqual(calls[1], ['update', { avatar_path: path }]);
    assert.deepEqual(calls[2], ['owner', 'id', 'account-id']);
});
test('rejects unsupported and oversized files before upload', async () => {
    const {client, calls} = mock();
    for (const file of [undefined, {type:'image/svg+xml',size:10}, {type:'image/png',size:6000000}]) await assert.rejects(saveAvatar(client, 'id', file));
    assert.equal(calls.length, 0);
});
test('upload failure leaves the profile untouched', async () => {
    const {client, calls} = mock({uploadError: {message:'Bucket not found'}});
    await assert.rejects(saveAvatar(client,'id',photo), /not set up/);
    assert.equal(calls.length,1);
});
test('failed profile update removes the newly uploaded picture', async () => {
    const {client, calls} = mock({saveError: {message:'failed'}});
    await assert.rejects(saveAvatar(client,'id',photo), /could not be saved/);
    assert.deepEqual(calls.at(-1), ['remove', [calls[0][1]]]);
});
import { queryWithAvatar } from '../resources/js/avatar.mjs';
test('missing avatar column retries without pictures and preserves account data', async () => {
    const calls = [];
    const profile = {display_name: 'Chloe'};
    const response = await queryWithAvatar(async enabled => {
        calls.push(enabled);
        return enabled ? {error: {code: '42703', message: 'column profiles.avatar_path does not exist'}} : {data: profile, error: null};
    });
    assert.deepEqual(calls, [true, false]);
    assert.equal(response.data, profile);
    assert.equal(response.avatarsAvailable, false);
});
test('available pictures load without retrying', async () => {
    let calls = 0;
    const response = await queryWithAvatar(async () => { calls++; return {data: {avatar_path: 'user/photo.png'}, error: null}; });
    assert.equal(calls, 1);
    assert.equal(response.avatarsAvailable, true);
});
test('unrelated database failures are not hidden by picture fallback', async () => {
    for (const error of [{code:'42501',message:'permission denied'}, {code:'42703',message:'column username does not exist'}]) {
        let calls = 0;
        const response = await queryWithAvatar(async () => { calls++; return {error}; });
        assert.equal(calls, 1);
        assert.equal(response.error, error);
    }
});
