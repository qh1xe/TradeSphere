import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { progressKey, readCompletionPercent } from '../resources/js/course-progress.mjs';

const source = readFileSync(new URL('../public/scorm-player.js', import.meta.url), 'utf8');
function launch(storage = new Map(), blocked = false, course = {}) {
  const nodes = Object.fromEntries(['course-status', 'start-course', 'course-player', 'save-status'].map(id => [id, { textContent: '', addEventListener() {} }]));
  nodes['course-player'].dataset = course;
  const window = { addEventListener() {} };
  runInNewContext(source, {
    window, document: { getElementById: id => nodes[id] }, crypto: { randomUUID: () => 'test-learner-id' },
    localStorage: {
      getItem: key => { if (blocked) throw new Error('Blocked'); return storage.get(key) || null; },
      setItem: (key, value) => { if (blocked) throw new Error('Blocked'); storage.set(key, value); }
    }
  });
  return { api: window.API, nodes };
}
test('SCORM saves score, completion and resume data across page reloads', () => {
  const storage = new Map();
  const { api, nodes } = launch(storage);
  assert.equal(api.LMSSetValue('cmi.suspend_data', 'premature'), 'false');
  assert.equal(api.LMSGetLastError(), '301');
  assert.equal(api.LMSInitialize(''), 'true');
  assert.equal(api.LMSGetValue('cmi.core.entry'), 'ab-initio');
  api.LMSSetValue('cmi.suspend_data', 'resume-token');
  api.LMSSetValue('cmi.core.lesson_location', 'lesson-2');
  api.LMSSetValue('cmi.core.lesson_status', 'passed');
  api.LMSSetValue('cmi.core.score.raw', '90');
  api.LMSSetValue('cmi.interactions.0.id', 'question-1');
  assert.equal(api.LMSGetValue('cmi.interactions._count'), '1');
  assert.equal(api.LMSCommit(''), 'true');
  assert.equal(nodes['course-status'].textContent, 'Course passed · Score: 90');
  assert.equal(api.LMSFinish(''), 'true');
  const resumed = launch(storage).api;
  resumed.LMSInitialize('');
  assert.equal(resumed.LMSGetValue('cmi.core.entry'), 'resume');
  assert.equal(resumed.LMSGetValue('cmi.suspend_data'), 'resume-token');
  assert.equal(resumed.LMSGetValue('cmi.core.lesson_location'), 'lesson-2');
  assert.equal(resumed.LMSGetValue('cmi.core.student_id'), 'test-learner-id');
});
test('course works for the current visit when browser storage is unavailable', () => {
  const { api, nodes } = launch(new Map(), true);
  api.LMSInitialize('');
  assert.equal(api.LMSSetValue('cmi.core.lesson_status', 'incomplete'), 'true');
  assert.equal(api.LMSGetValue('cmi.core.lesson_status'), 'incomplete');
  assert.match(nodes['save-status'].textContent, /only be saved for this visit/);
});

test('LMS percentage reaches the account progress bar and survives resuming', () => {
  const storage = new Map();
  const key = progressKey('trading-basics', 'learner');
  const course = { courseId: 'trading-basics', progressKey: key };
  const reader = { getItem: name => storage.get(name) };
  const { api } = launch(storage, false, course);
  api.LMSInitialize('');
  api.LMSSetValue('cmi.core.lesson_status', 'incomplete');
  api.LMSSetValue('cmi.core.lesson_location', '0.425');
  api.LMSCommit('');
  assert.equal(readCompletionPercent(reader, key), 43);
  const resumed = launch(storage, false, course).api;
  resumed.LMSInitialize('');
  assert.equal(resumed.LMSGetValue('cmi.core.lesson_location'), '0.425');
  assert.equal(readCompletionPercent(reader, key), 43);
  resumed.LMSSetValue('cmi.core.lesson_status', 'completed');
  assert.equal(readCompletionPercent(reader, key), 100);
});

test('courses keep independent progress and use their package launch data', () => {
  const storage = new Map();
  const beginner = launch(storage).api;
  beginner.LMSInitialize('');
  beginner.LMSSetValue('cmi.suspend_data', 'beginner-resume');
  beginner.LMSSetValue('cmi.core.lesson_status', 'passed');
  const course = { courseId: 'market-structure', launchData: 'f3a7366d-c2e2-45f2-a3a2-369695e03583' };
  const market = launch(storage, false, course).api;
  market.LMSInitialize('');
  assert.equal(market.LMSGetValue('cmi.core.lesson_status'), 'not attempted');
  assert.equal(market.LMSGetValue('cmi.launch_data'), course.launchData);
  market.LMSSetValue('cmi.suspend_data', 'market-resume');
  const resumed = launch(storage, false, course).api;
  resumed.LMSInitialize('');
  assert.equal(resumed.LMSGetValue('cmi.suspend_data'), 'market-resume');
  const original = launch(storage).api;
  original.LMSInitialize('');
  assert.equal(original.LMSGetValue('cmi.suspend_data'), 'beginner-resume');
  assert.equal(original.LMSGetValue('cmi.core.lesson_status'), 'passed');
});
