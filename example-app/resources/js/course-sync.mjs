import { progressKey } from './course-progress.mjs';

export function cleanScorm(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter(([key, value]) => key.startsWith('cmi.') && typeof value === 'string'));
}

export async function restoreProgress(client, userId, storage) {
    const { data, error } = await client.from('course_progress').select('course_id,scorm_data,updated_at').eq('user_id', userId);
    if (error) throw error;
    for (const row of data || []) {
        const key = progressKey(row.course_id, userId);
        const localTime = Number(storage.getItem(`${key}.modified`) || 0);
        if (localTime > Date.parse(row.updated_at)) continue;
        storage.setItem(key, JSON.stringify(cleanScorm(row.scorm_data)));
        storage.setItem(`${key}.modified`, String(Date.parse(row.updated_at)));
        storage.removeItem(`${key}.pending`);
    }
}

export async function saveProgress(client, userId, courseId, data, modified) {
    const { error } = await client.from('course_progress').upsert({
        user_id: userId, course_id: courseId, scorm_data: cleanScorm(data),
        updated_at: new Date(modified).toISOString(),
    }, { onConflict: 'user_id,course_id' });
    if (error) throw error;
}
