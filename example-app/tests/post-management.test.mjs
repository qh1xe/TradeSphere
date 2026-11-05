import test from 'node:test';
import assert from 'node:assert/strict';
import {editPost, deletePost, postEditError} from '../resources/js/post-management.mjs';

const post = {id: 42, user_id: 'owner', body: 'Original', photo_path: 'owner/photo.png', created_at: new Date().toISOString()};
function mock({data = post, error = null, cleanupError = null} = {}) {
    const calls = [];
    const query = {
        update(value) { calls.push(['update', value]); return this; },
        delete() { calls.push(['delete']); return this; },
        eq(key, value) { calls.push(['eq', key, value]); return this; },
        is(key, value) { calls.push(['is', key, value]); return this; },
        gt(key, value) { calls.push(['gt', key, value]); return this; },
        select() { return this; },
        async single() { return {data, error}; },
    };
    return {calls, from: () => query, storage: {from: () => ({remove: async paths => {
        calls.push(['remove', paths]); return {error: cleanupError};
    }})}};
}
test('Only the owner can edit or delete', async () => {
    const client = mock();
    await assert.rejects(editPost(client, post, 'other', 'Changed'), /own posts/);
    await assert.rejects(deletePost(client, post, null), /own posts/);
    assert.equal(client.calls.length, 0);
});
test('Edits target the owner and post, preserve photos, and reject blank text', async () => {
    const client = mock();
    await assert.rejects(editPost(client, post, 'owner', '   '));
    await editPost(client, post, 'owner', ' Changed ');
    assert.equal(client.calls[0][1].body, 'Changed');
    assert.equal('photo_path' in client.calls[0][1], false);
    assert.deepEqual(client.calls.slice(1,4), [['eq', 'id', 42], ['eq', 'user_id', 'owner'], ['is', 'updated_at', null]]);
    assert.equal(client.calls[4][1],'created_at');
});

test('Editing is allowed only once and strictly before the 14 day boundary',async()=>{
    const created=Date.parse('2026-01-01T00:00:00Z');
    const fresh={...post,created_at:new Date(created).toISOString()};
    const deadline=created+14*24*60*60*1000;
    assert.equal(postEditError(fresh,deadline-1),'');
    assert.match(postEditError(fresh,deadline),/14 days/);
    assert.match(postEditError({...fresh,updated_at:new Date(created+1).toISOString()},created+2),/once/);
    for(const locked of [fresh,{...post,updated_at:new Date().toISOString()}]){
        const client=mock();
        await assert.rejects(editPost(client,locked,'owner','Changed'),/14 days|once/);
        assert.equal(client.calls.length,0);
    }
});
test('A rejected or missing deletion never removes the photo', async () => {
    for (const options of [{error: new Error('denied')}, {data: null}]) {
        const client = mock(options);
        await assert.rejects(deletePost(client, post, 'owner'));
        assert.equal(client.calls.some(call => call[0] === 'remove'), false);
    }
});
test('Successful deletion cleans up only owned photos and reports cleanup failure separately', async () => {
    const client = mock();
    assert.deepEqual(await deletePost(client, post, 'owner'), {photoCleanupFailed: false});
    assert.deepEqual(client.calls.at(-1), ['remove', ['owner/photo.png']]);
    assert.deepEqual(await deletePost(mock({cleanupError: new Error('offline')}), post, 'owner'), {photoCleanupFailed: true});
    const foreign = mock({data: {...post, photo_path: 'someone-else/photo.png'}});
    await deletePost(foreign, post, 'owner');
    assert.equal(foreign.calls.some(call => call[0] === 'remove'), false);
});
