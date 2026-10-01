import test from 'node:test';
import assert from 'node:assert/strict';
import { PHOTO_LIMIT, validatePhoto, publishPost, photoUploadError } from '../resources/js/post-photo.mjs';

test('Upload errors distinguish missing setup, permissions, expired sessions and size limits', () => {
    assert.match(photoUploadError({message: 'Bucket not found'}), /not set up/);
    assert.match(photoUploadError({message: 'new row violates row-level security policy'}), /permission/);
    assert.match(photoUploadError({statusCode: '401'}), /sign in again/);
    assert.match(photoUploadError({code: 'EntityTooLarge'}), /upload limit/);
    assert.match(photoUploadError(new Error('network failed')), /connection/);
});

const photo = {type: 'image/png', size: 100};
function mock({uploadError = null, insertError = null} = {}) {
    const calls = [];
    return { calls, storage: {from: bucket => ({
        upload: async (path, file) => { calls.push(['upload', bucket, path, file]); return {error: uploadError}; },
        remove: async paths => { calls.push(['remove', paths]); return {error: null}; },
    })}, from: table => ({insert: async post => {calls.push(['insert', table, post]); return {error: insertError}; }})};
}
test('Photos are optional and validated before upload', async () => {
    validatePhoto();
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) validatePhoto({type, size: PHOTO_LIMIT});
    for (const file of [{type: 'image/svg+xml', size: 100}, {...photo, size: 0}, {...photo, size: PHOTO_LIMIT + 1}]) {
        const client = mock();
        await assert.rejects(publishPost(client, 'user', 'hello', file));
        assert.equal(client.calls.length, 0);
    }
});
test('Text-only posts do not depend on photo storage or the new column', async () => {
    const client = mock();
    await publishPost(client, 'user', 'hello');
    assert.deepEqual(client.calls, [['insert', 'posts', {user_id: 'user', body: 'hello'}]]);
});
test('Photo is uploaded under the owner folder and attached to the post', async () => {
    const client = mock();
    await publishPost(client, 'user', 'hello', photo);
    assert.match(client.calls[0][2], /^user\/[a-f0-9-]+\.png$/);
    assert.equal(client.calls[1][2].photo_path, client.calls[0][2]);
});
test('Upload failure does not create a post', async () => {
    const client = mock({uploadError: new Error('offline')});
    await assert.rejects(publishPost(client, 'user', 'hello', photo), /Photo upload failed/);
    assert.equal(client.calls.length, 1);
});
test('Failed post save removes the newly uploaded photo', async () => {
    const client = mock({insertError: new Error('database unavailable')});
    await assert.rejects(publishPost(client, 'user', 'hello', photo), /not published/);
    assert.deepEqual(client.calls[2], ['remove', [client.calls[0][2]]]);
});
