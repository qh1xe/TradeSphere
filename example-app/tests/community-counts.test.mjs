import test from 'node:test';
import assert from 'node:assert/strict';
import { countCommunityPosts, loadCommunityCounts, postCountLabel } from '../resources/js/community-counts.mjs';

test('counts exact topics once per post regardless of case', () => {
    const counts = countCommunityPosts([{body:'#Nasdaq #nasdaq #forex'}, {body:'#nasdaq100'}, {body:'#forex'}]);
    assert.equal(counts.get('nasdaq'), 1);
    assert.equal(counts.get('forex'), 2);
    assert.equal(postCountLabel(0), '0 posts');
    assert.equal(postCountLabel(1), '1 post');
});

test('counts beyond the first page of posts', async () => {
    const ranges = [];
    const client = {from: () => ({select: () => ({order: () => ({range: async (start, end) => {
        ranges.push([start, end]);
        return {data: Array.from({length: start === 0 ? 1000 : 2}, () => ({body:'#forex'})), error:null};
    }})})})};
    assert.equal((await loadCommunityCounts(client)).get('forex'), 1002);
    assert.deepEqual(ranges, [[0,999],[1000,1999]]);
});

test('popular communities shows only the top three by post count with alphabetical ties', async () => {
    const { popularCommunities } = await import('../resources/js/community-counts.mjs');
    const communities = [
        { slug: 'nasdaq', name: 'Nasdaq' }, { slug: 'forex', name: 'Forex' },
        { slug: 'crypto', name: 'Crypto' }, { slug: 'beginners', name: 'Beginners' },
    ];
    const counts = new Map([['crypto', 20], ['forex', 10], ['nasdaq', 10], ['beginners', 2]]);
    assert.deepEqual(popularCommunities(communities, counts).map(row => row.slug), ['crypto', 'forex', 'nasdaq']);
    assert.equal(communities[0].slug, 'nasdaq');
    assert.deepEqual(popularCommunities([], counts), []);
});
