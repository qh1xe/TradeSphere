import { progressKey, readProgress, readCompletionPercent } from './course-progress.mjs';
import { restoreProgress } from './course-sync.mjs';

export function initializeProfileLearning(root, client, userId) {
    if (!root) return;
    function render() {
        let completed = 0;
        const cards = root.querySelectorAll('[data-learning-course]');
        for (const card of cards) {
            let progress = { completed: false, started: false };
            let percent = null;
            try {
                const key = progressKey(card.dataset.learningCourse, userId);
                progress = readProgress(localStorage, key);
                percent = readCompletionPercent(localStorage, key);
            } catch { /* Keep course links available when browser storage is blocked. */ }
            const bar = card.querySelector('[data-learning-bar]');
            if (percent === null) bar.removeAttribute('value');
            else bar.value = percent;
            const status = progress.completed ? 'Completed' : progress.started ? 'In progress' : 'Not started';
            card.querySelector('[data-learning-label]').textContent = percent === null
                ? `${status} · Course percentage not reported yet` : `${status} · ${percent}% complete`;
            card.querySelector('[data-learning-action]').textContent = progress.completed
                ? 'Revisit course →' : progress.started ? 'Continue course →' : 'Start course →';
            if (progress.completed) completed++;
        }
        const summary = root.querySelector('[data-learning-summary]');
        if (summary) summary.textContent = `${completed} of ${cards.length} courses completed`;
    }
    render();
    const note = root.querySelector('[data-learning-note]');
    if (userId && note) note.textContent = 'Checking your saved account progress…';
    if (userId) Promise.resolve().then(() => restoreProgress(client, userId, localStorage)).then(() => {
        render();
        if (note) note.textContent = 'Account progress synced.';
    }).catch(() => {
        if (note) note.textContent = 'Account sync unavailable. Showing progress saved in this browser.';
    });
    window.addEventListener('pageshow', render);
    window.addEventListener('storage', render);
    window.addEventListener('focus', render);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) render();
    });
}
