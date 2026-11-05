import { normalizeUsername, validUsername, usernameAvailableAt, usernameError } from './username.mjs';

export function initializeIdentityEditor(client, user, profile, root = document) {
    for (const field of ['display_name', 'username']) {
        const editor = root.querySelector(`[data-identity-editor="${field}"]`);
        if (!editor) continue;
        const form = editor.querySelector('form');
        const input = form.querySelector('input');
        const save = form.querySelector('[type="submit"]');
        const cancel = form.querySelector('[data-identity-cancel]');
        const status = form.querySelector('[role="status"]');
        const label = root.querySelector(field === 'username' ? '#profile-handle' : '#profile-heading');
        const note = form.querySelector('#profile-username-note');
        let value = profile[field];
        let changedAt = profile.username_changed_at;
        let busy = false;
        const render = () => {
            label.textContent = field === 'username' ? `@${value}` : value;
            input.value = value;
        };
        const cooldown = () => {
            if (field !== 'username') return false;
            const availableAt = usernameAvailableAt(changedAt);
            const locked = Boolean(availableAt && availableAt.getTime() > Date.now());
            input.readOnly = locked;
            save.disabled = busy || locked;
            note.textContent = locked
                ? `You can change your username again on ${availableAt.toLocaleString()}.`
                : 'Use 3–50 letters, numbers or underscores. You can change your username once every 14 days.';
            return locked;
        };
        render();
        cooldown();
        window.addEventListener('focus', cooldown);
        editor.addEventListener('toggle', () => {
            if (!editor.open || busy) return;
            render();
            status.textContent = '';
            cooldown();
            input.focus();
        });
        cancel.addEventListener('click', () => {
            if (busy) return;
            render();
            status.textContent = '';
            editor.open = false;
            editor.querySelector('summary').focus();
        });
        form.addEventListener('keydown', event => {
            if (event.key === 'Escape') { event.preventDefault(); cancel.click(); }
        });
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (busy || cooldown() || !form.reportValidity()) return;
            const requested = field === 'username' ? normalizeUsername(input.value) : input.value.trim();
            if (!requested || (field === 'username' && !validUsername(requested))) {
                status.textContent = field === 'username' ? 'Use 3–50 letters, numbers or underscores for your username.' : 'Please enter a display name.';
                input.focus();
                return;
            }
            if (requested === value) { editor.open = false; return; }
            busy = true;
            save.disabled = cancel.disabled = true;
            input.readOnly = true;
            status.textContent = 'Saving…';
            try {
                const { data, error } = await client.from('profiles').update({
                    [field]: requested, updated_at: new Date().toISOString(),
                }).eq('id', user.id).select(`${field}, username_changed_at`).single();
                if (error) throw error;
                value = data[field];
                changedAt = data.username_changed_at;
                render();
                if (field === 'display_name') {
                    try {
                        const { error: metadataError } = await client.auth.updateUser({ data: { display_name: value } });
                        if (metadataError) throw metadataError;
                    } catch {
                        status.textContent = 'Display name saved. Refresh to update your navigation name.';
                        return;
                    }
                }
                status.textContent = 'Saved.';
                editor.open = false;
                editor.querySelector('summary').focus();
            } catch (error) {
                status.textContent = usernameError(error);
            } finally {
                busy = false;
                save.disabled = cancel.disabled = false;
                input.readOnly = false;
                cooldown();
            }
        });
    }
}
