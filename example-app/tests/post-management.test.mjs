import test from 'node:test';
import assert from 'node:assert/strict';
import {editPost, deletePost} from '../resources/js/post-management.mjs';

const post = {id: 42, user_id: 'owner', body: 'Original', photo_path: 'owner/photo.png'};
function mock({data = post, error = null, cleanupError = null} = {}) {
    const calls = [];
    const query = {
        update(value) { calls.push(['update', value]); return this; },
        delete() { calls.push(['delete']); return this; },
        eq(key, value) { calls.push(['eq', key, value]); return this; },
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
    assert.deepEqual(client.calls.slice(1), [['eq', 'id', 42], ['eq', 'user_id', 'owner']]);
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
