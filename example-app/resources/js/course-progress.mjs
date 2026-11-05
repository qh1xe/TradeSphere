export function progressKey(courseId, userId) {
    return `tradesphere.scorm.${courseId}.v1${userId ? `.${userId}` : ''}`;
}

export function readProgress(storage, key) {
    try {
        const saved = JSON.parse(storage.getItem(key) || '{}');
        const state = saved?.['cmi.core.lesson_status'];
        const completed = ['completed', 'passed'].includes(state);
        const started = completed || ['incomplete', 'browsed', 'failed'].includes(state)
            || Boolean(saved?.['cmi.core.lesson_location'] || saved?.['cmi.suspend_data']);
        const raw = saved?.['cmi.core.score.raw'];
        const score = typeof raw === 'string' && raw.trim() && Number.isFinite(Number(raw)) ? raw : null;
        return { completed, started, score };
    } catch {
        return { completed: false, started: false, score: null };
    }
}

export function readCompletionPercent(storage, key) {
    try {
        const saved = JSON.parse(storage.getItem(key) || '{}');
        if (['completed', 'passed'].includes(saved?.['cmi.core.lesson_status'])
            || saved?.['cmi.completion_status'] === 'completed'
            || saved?.['cmi.success_status'] === 'passed') return 100;
        // Mindsmith SCORM 1.2 writes progressMeasure (0–1) to lesson_location.
        const raw = saved?.['cmi.progress_measure'] ?? saved?.['cmi.core.lesson_location'];
        if (raw === undefined || raw === null || String(raw).trim() === '') {
            // Dynamic Mindsmith course packages can save a resume token without
            // reporting intermediate progress to SCORM. Missing does not mean 0%.
            return readProgress(storage, key).started ? null : 0;
        }
        const measure = Number(raw);
        if (!Number.isFinite(measure) || measure < 0 || measure > 1) return null;
        return Math.round(measure * 100);
    } catch {
        return null;
    }
}
