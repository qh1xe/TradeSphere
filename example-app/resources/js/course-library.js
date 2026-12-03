import { initializeProfileLearning } from './profile-learning';
import { getSupabase } from './supabase';
import { progressKey } from './course-progress.mjs';
import { restoreProgress, saveProgress } from './course-sync.mjs';

const player = document.getElementById('course-player');

if (player) {
    let userId = null;
    let playerLoaded = false;
    let generation = 0;
    let initialized = false;
    let queued = null;
    let saving = false;
    let timer;
    const startButton = document.getElementById('start-course');
    if (startButton) startButton.disabled = true;
    function notice(message) {
        const element = document.getElementById('save-status');
        element.textContent = message;
        element.hidden = false;
    }
    async function flush() {
        if (saving || !queued || !userId) return;
        saving = true;
        const owner = userId;
        try {
            while (queued && owner === userId) {
                const snapshot = queued;
                queued = null;
                try {
                    await saveProgress(getSupabase(), owner, snapshot.courseId, snapshot.data, snapshot.modified);
                } catch (error) {
                    queued ||= snapshot;
                    throw error;
                }
                const key = progressKey(snapshot.courseId, owner);
                try {
                    if (Number(localStorage.getItem(`${key}.modified`)) === snapshot.modified) localStorage.removeItem(`${key}.pending`);
                } catch { /* Cloud save succeeded even without browser storage. */ }
                notice('Progress saved to your account. You can resume on another device.');
            }
        } catch {
            notice('Account sync unavailable. Progress is backed up in this browser when storage is available. Retry by returning to this page.');
        } finally { saving = false; }
    }
    async function update(session) {
        const nextUserId = session?.user?.id || null;
        // Reload an active course when the account changes to avoid mixing progress.
        if (playerLoaded && nextUserId !== userId) {
            window.location.reload();
            return;
        }
        if (initialized && nextUserId === userId) return;
        initialized = true;
        userId = nextUserId;
        const current = ++generation;

        if (userId) {
            notice('Loading your saved progress…');
            try {
                await restoreProgress(getSupabase(), userId, localStorage);
                if (current !== generation) return;
                const ids = [player.dataset.courseId];
                for (const courseId of ids) {
                    const key = progressKey(courseId, userId);
                    if (localStorage.getItem(`${key}.pending`) !== 'true') continue;
                    await saveProgress(getSupabase(), userId, courseId, JSON.parse(localStorage.getItem(key) || '{}'), Number(localStorage.getItem(`${key}.modified`)) || Date.now());
                    localStorage.removeItem(`${key}.pending`);
                }
                notice('Progress synced with your account. You can resume on another device.');
            } catch {
                if (current !== generation) return;
                notice('Account sync unavailable. Progress is backed up in this browser when storage is available. Retry by returning to this page.');
            }
        }
        if (current !== generation) return;
        if (player && !playerLoaded) {
            player.dataset.progressKey = progressKey(player.dataset.courseId, userId);
            playerLoaded = true;
            if (userId) window.TradeSphereProgress = {
                save(data, modified) {
                    queued = { courseId: player.dataset.courseId, data, modified };
                    notice('Saving progress to your account…');
                    clearTimeout(timer);
                    timer = setTimeout(flush, 750);
                },
            };
            const script = document.createElement('script');
            script.src = '/scorm-player.js';
            script.onload = () => { startButton.disabled = false; };
            script.onerror = () => notice('The course player could not load. Refresh to try again.');
            document.body.append(script);
        }
    }
    try {
        // Start database requests after Supabase releases its auth callback lock.
        getSupabase().auth.onAuthStateChange((_event, session) => setTimeout(() => update(session), 0));
    } catch {
        update(null);
    }
    window.addEventListener('online', flush);
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
}


const library = document.querySelector('[data-course-library]');
if (library) {
    const search = library.querySelector('[data-course-search]');
    const courses = [...library.querySelectorAll('[data-library-course]')];
    const empty = library.querySelector('[data-course-empty]');
    search.disabled = false;
    search.addEventListener('input', () => {
        const query = search.value.trim().toLowerCase();
        for (const course of courses) {
            course.hidden = !course.textContent.toLowerCase().includes(query);
        }
        empty.hidden = courses.some(course => !course.hidden);
    });

    const featured = library.querySelector('[data-community-learning]');
    async function loadFeaturedProgress() {
        try {
            const client = getSupabase();
            const { data, error } = await client.auth.getSession();
            if (error) throw error;
            initializeProfileLearning(featured, client, data.session?.user?.id);
            featured.querySelector('[data-learning-details]').hidden = false;
        } catch {
            // Course links remain available when Supabase is unavailable.
        }
    }
    if (featured) loadFeaturedProgress();
}
