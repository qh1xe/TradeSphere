import test from 'node:test';
import assert from 'node:assert/strict';
import { progressKey, readProgress, readCompletionPercent } from '../resources/js/course-progress.mjs';

test('course progress is isolated by account and course', () => {
    assert.notEqual(progressKey('basics', 'alice'), progressKey('basics', 'bob'));
    assert.notEqual(progressKey('basics', 'alice'), progressKey('charts', 'alice'));
    assert.notEqual(progressKey('basics', 'alice'), progressKey('basics', null));
});

test('completion uses Mindsmith progress measure rather than quiz score', () => {
    const read = saved => readCompletionPercent({ getItem: () => JSON.stringify(saved) }, 'key');
    assert.equal(read({}), 0);
    assert.equal(read({ 'cmi.core.lesson_status': 'incomplete', 'cmi.suspend_data': 'mindsmith-resume-token' }), null);
    assert.equal(read({ 'cmi.core.lesson_status': 'incomplete', 'cmi.core.lesson_location': '' }), null);
    assert.equal(read({ 'cmi.core.lesson_status': 'incomplete', 'cmi.core.lesson_location': '0' }), 0);
    assert.equal(read({ 'cmi.core.lesson_location': '0.425', 'cmi.core.score.raw': '90' }), 43);
    assert.equal(read({ 'cmi.core.lesson_location': '1' }), 100);
    assert.equal(read({ 'cmi.progress_measure': '0.65', 'cmi.core.lesson_location': '0' }), 65);
    assert.equal(read({ 'cmi.completion_status': 'completed' }), 100);
    assert.equal(read({ 'cmi.core.lesson_status': 'passed' }), 100);
    assert.equal(read({ 'cmi.core.lesson_status': 'completed', 'cmi.core.lesson_location': '0.8' }), 100);
    assert.equal(read({ 'cmi.core.lesson_location': 'lesson-2' }), null);
    assert.equal(read({ 'cmi.core.lesson_location': '40' }), null);
    assert.equal(readCompletionPercent({ getItem: () => 'invalid' }, 'key'), null);
});

test('saved course status and scores handle completed, resumed and invalid data', () => {
    const read = value => readProgress({ getItem: () => value }, 'key');
    assert.deepEqual(read('{"cmi.core.lesson_status":"passed","cmi.core.score.raw":"85"}'), { completed: true, started: true, score: '85' });
    assert.equal(read('{"cmi.core.lesson_location":"lesson-2"}').started, true);
    for (const value of ['invalid', 'null', '{}']) {
        assert.deepEqual(read(value), { completed: false, started: false, score: null });
    }
    assert.equal(readProgress({ getItem: () => { throw new Error('Unavailable'); } }, 'key').started, false);
});
