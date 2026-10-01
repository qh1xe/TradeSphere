import test from 'node:test';
import assert from 'node:assert/strict';
import { filterPosts } from '../resources/js/community-feed.mjs';

const posts = [
    {id: 3, user_id: 'a', body: '#nasdaq\nChart questions', post_likes: []},
    {id: 2, user_id: 'b', body: '#forex\nMy experience', post_likes: [{user_id: 'a'}]},
    {id: 1, user_id: 'a', body: '#nasdaq100\nDifferent topic', post_likes: []},
];
test('Home retains newest-first order and Popular does not mutate it', () => {
    assert.deepEqual(filterPosts(posts, {view: 'popular'}).map(p => p.id), [2, 3, 1]);
    assert.deepEqual(filterPosts(posts).map(p => p.id), [3, 2, 1]);
});
test('Updates contains only followed authors', () => {
    assert.deepEqual(filterPosts(posts, {view: 'updates', follows: ['b']}).map(p => p.id), [2]);
    assert.equal(filterPosts(posts, {view: 'updates'}).length, 0);
});
test('Topic, author and case-insensitive search combine without partial hashtag matches', () => {
    assert.deepEqual(filterPosts(posts, {topic: 'nasdaq', author: 'a', search: ' CHART '}).map(p => p.id), [3]);
    assert.equal(filterPosts(posts, {topic: 'nasdaq', author: 'b'}).length, 0);
    assert.deepEqual(filterPosts(posts, {search: 'Sam', name: id => id === 'b' ? 'Sam' : 'Alex'}).map(p => p.id), [2]);
});
