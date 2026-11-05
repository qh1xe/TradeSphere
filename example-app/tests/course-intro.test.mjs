import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const source = readFileSync(new URL('../public/course-intro.js', import.meta.url), 'utf8');
function launch(saved) {
  const button = { hidden: false };
  const handlers = {};
  const context = {
    document: { querySelector: () => button },
    window: { addEventListener: (event, handler) => { handlers[event] = handler; } },
    localStorage: { getItem: () => saved }
  };
  runInNewContext(source, context);
  return { button, handlers, setProgress: value => { saved = value; } };
}
test('beginner button stays visible until completed or passed', () => {
  for (const state of ['not attempted', 'incomplete', 'failed', 'browsed']) {
    assert.equal(launch(JSON.stringify({ 'cmi.core.lesson_status': state })).button.hidden, false);
  }
  for (const state of ['completed', 'passed']) {
    assert.equal(launch(JSON.stringify({ 'cmi.core.lesson_status': state })).button.hidden, true);
  }
  for (const saved of [null, 'null', '{}', 'invalid']) assert.equal(launch(saved).button.hidden, false);
});
test('completion updates across tabs and when returning to the page', () => {
  const page = launch(null);
  page.setProgress(JSON.stringify({ 'cmi.core.lesson_status': 'completed' }));
  page.handlers.storage({ key: 'tradesphere.scorm.market-structure.v1' });
  assert.equal(page.button.hidden, false);
  page.handlers.storage({ key: 'tradesphere.scorm.trading-basics.v1' });
  assert.equal(page.button.hidden, true);
  page.setProgress(null);
  page.handlers.pageshow();
  assert.equal(page.button.hidden, false);
});
