import test from 'node:test';
import assert from 'node:assert/strict';
import { restoreProgress, saveProgress } from '../resources/js/course-sync.mjs';
import { progressKey } from '../resources/js/course-progress.mjs';

test('account restore preserves newer offline progress and restores resume tokens on a new device', async () => {
    const key = progressKey('trading-basics', 'alice');
    const values = new Map();
    const storage = { getItem: k => values.get(k), setItem: (k, v) => values.set(k, v), removeItem: k => values.delete(k) };
    const client = { from: () => ({ select: () => ({ eq: async (_field, id) => {
        assert.equal(id, 'alice');
        return { data: [{ course_id: 'trading-basics', updated_at: '2026-10-14T10:00:00Z', scorm_data: { 'cmi.suspend_data': 'resume-token', 'cmi.core.lesson_location': '0.5', junk: 'discard' } }] };
    } }) }) };
    await restoreProgress(client, 'alice', storage);
    assert.deepEqual(JSON.parse(values.get(key)), { 'cmi.suspend_data': 'resume-token', 'cmi.core.lesson_location': '0.5' });
    values.set(key, '{"cmi.core.lesson_location":"0.9"}');
    values.set(`${key}.modified`, String(Date.parse('2026-10-14T11:00:00Z')));
    values.set(`${key}.pending`, 'true');
    await restoreProgress(client, 'alice', storage);
    assert.equal(JSON.parse(values.get(key))['cmi.core.lesson_location'], '0.9');
    assert.equal(values.get(`${key}.pending`), 'true');
});

test('saving targets the signed-in account and propagates database errors', async () => {
    let payload;
    const client = { from: name => {
        assert.equal(name, 'course_progress');
        return { upsert: async row => { payload = row; return {}; } };
    } };
    await saveProgress(client, 'alice', 'trading-basics', { 'cmi.suspend_data': 'resume', secret: 'discard' }, 1000);
    assert.equal(payload.user_id, 'alice');
    assert.deepEqual(payload.scorm_data, { 'cmi.suspend_data': 'resume' });
    await assert.rejects(saveProgress({ from: () => ({ upsert: async () => ({ error: new Error('Unavailable') }) }) }, 'alice', 'trading-basics', {}, 1000), /Unavailable/);
});
