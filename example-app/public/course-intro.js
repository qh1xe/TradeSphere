(() => {
  'use strict';
  const button = document.querySelector('[data-beginner-course]');
  if (!button) return;
  const key = 'tradesphere.scorm.trading-basics.v1';
  function update() {
    let completed = false;
    try {
      const progress = JSON.parse(localStorage.getItem(key) || '{}');
      completed = ['completed', 'passed'].includes(progress?.['cmi.core.lesson_status']);
    } catch { /* Keep the course available when saved progress cannot be read. */ }
    button.hidden = completed;
  }
  window.addEventListener('pageshow', update);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) update();
  });
  update();
})();
