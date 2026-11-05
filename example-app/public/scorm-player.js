(() => {
  'use strict';
  const status = document.getElementById('course-status');
  const button = document.getElementById('start-course');
  const player = document.getElementById('course-player');
  const key = player.dataset?.progressKey || `tradesphere.scorm.${player.dataset?.courseId || 'trading-basics'}.v1`;
  const storageNotice = document.getElementById('save-status');
  let data = {};
  let active = false;
  let error = '0';
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      data = Object.fromEntries(Object.entries(saved).filter(([name, value]) => name.startsWith('cmi.') && typeof value === 'string'));
    }
  } catch { storageNotice.textContent = 'Progress can only be saved for this visit. The course requires an internet connection.'; }
  data['cmi.core.student_id'] ||= crypto.randomUUID();
  const defaults = {
    'cmi.core.student_name': 'Learner',
    'cmi.core.lesson_status': 'not attempted', 'cmi.core.lesson_location': '',
    'cmi.core.credit': 'credit', 'cmi.core.lesson_mode': 'normal',
    'cmi.core.total_time': '0000:00:00', 'cmi.suspend_data': '',
    'cmi.launch_data': player.dataset?.launchData || 'e001fe00-09f4-4b6a-9d0f-139b2b59ac18',
    'cmi.interactions._count': '0', 'cmi.objectives._count': '0',
    'cmi.student_preference.language': 'en'
  };
  function render() {
    const state = data['cmi.core.lesson_status'] || 'not attempted';
    const labels = { 'not attempted': 'Ready to start', incomplete: 'In progress', completed: 'Course completed', passed: 'Course passed', failed: 'Keep practising', browsed: 'In progress' };
    const score = data['cmi.core.score.raw'];
    status.textContent = (labels[state] || 'In progress') + (score !== undefined && score !== '' ? ` · Score: ${score}` : '');
    button.textContent = state === 'not attempted' ? 'Start course' : 'Continue course';
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch { storageNotice.textContent = 'Progress can only be saved for this visit. The course requires an internet connection.'; }
    render();
  }
  function persist() {
    save();
    const modified = Date.now();
    try {
      localStorage.setItem(`${key}.modified`, String(modified));
      localStorage.setItem(`${key}.pending`, 'true');
    } catch { /* Account sync can still save when local storage is unavailable. */ }
    window.TradeSphereProgress?.save({ ...data }, modified);
  }
  function requireSession() { error = active ? '0' : '301'; return active; }
  // SCORM 1.2 API discovered by the imported package through its parent window.
  window.API = {
    LMSInitialize: () => { if (active) { error = '101'; return 'false'; } active = true; error = '0'; return 'true'; },
    LMSGetValue: name => {
      if (!requireSession()) return '';
      if (name === 'cmi.core.entry') return data['cmi.suspend_data'] || data['cmi.core.lesson_location'] ? 'resume' : 'ab-initio';
      return data[name] ?? defaults[name] ?? '';
    },
    LMSSetValue: (name, value) => {
      if (!requireSession()) return 'false';
      if (typeof name !== 'string' || !name.startsWith('cmi.')) { error = '401'; return 'false'; }
      data[name] = String(value);
      const match = name.match(/^cmi\.(interactions|objectives)\.(\d+)\./);
      if (match) {
        const count = `cmi.${match[1]}._count`;
        data[count] = String(Math.max(Number(data[count] || 0), Number(match[2]) + 1));
      }
      persist(); return 'true';
    },
    LMSCommit: () => { if (!requireSession()) return 'false'; persist(); return 'true'; },
    LMSFinish: () => { if (!requireSession()) return 'false'; persist(); active = false; return 'true'; },
    LMSGetLastError: () => error,
    LMSGetErrorString: code => ({ '0': 'No error', '101': 'Already initialized', '301': 'Not initialized', '401': 'Unsupported element' }[code] || 'General error'),
    LMSGetDiagnostic: () => error
  };
  button.addEventListener('click', () => {
    if (!player.firstElementChild) {
      const frame = document.createElement('iframe');
      frame.title = (player.dataset.courseTitle || 'Trading Basics for Complete Beginners') + ' course';
      frame.src = player.dataset.courseUrl;
      frame.allowFullscreen = true;
      player.append(frame);
    }
    player.hidden = false;
    button.hidden = true;
    player.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  window.addEventListener('pagehide', save);
  save();
})();
