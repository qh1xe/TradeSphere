import { getSupabase } from './supabase';
import { ensureProfile } from './auth-service';
import { normalizeUsername, validUsername, usernameAvailableAt, usernameError } from './username.mjs';

const form = document.getElementById('profile-form');
if (form) initializeProfile();

async function initializeProfile() {
    const status = document.getElementById('profile-status');
    const content = document.getElementById('profile-content');
    const save = document.getElementById('profile-save');
    const logout = document.getElementById('profile-signout');
    const name = document.getElementById('profile-name');
    const username = document.getElementById('profile-username');
    const usernameNote = document.getElementById('profile-username-note');
    let currentUsername;
    let changedAt;
    const renderUsername = (profile) => {
        currentUsername = profile.username;
        changedAt = profile.username_changed_at;
        username.value = currentUsername;
        document.getElementById('profile-handle').textContent = `@${currentUsername}`;
        updateCooldown();
    };
    const updateCooldown = () => {
        const availableAt = usernameAvailableAt(changedAt);
        username.readOnly = Boolean(availableAt && availableAt.getTime() > Date.now());
        usernameNote.textContent = username.readOnly
            ? `You can change your username again on ${availableAt.toLocaleString()}.`
            : 'Unique to you. Use 3–50 letters, numbers or underscores. After a change, you must wait 14 days to change it again.';
    };
    window.addEventListener('focus', updateCooldown);
    username.addEventListener('focus', updateCooldown);
    const bio = document.getElementById('profile-bio');
    const interests = document.getElementById('profile-interests');
    let client;
    let user;
    const showStatus = (message) => { status.textContent = message; };
    const renderName = (value) => {
        document.getElementById('profile-heading').textContent = value;
        document.getElementById('profile-avatar').textContent = Array.from(value)[0]?.toUpperCase() || 'T';
    };

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!user || save.disabled || !form.reportValidity()) return;
        if (!name.value.trim()) {
            showStatus('Please enter a display name.');
            name.focus();
            return;
        }
        const requestedUsername = normalizeUsername(username.value);
        const usernameChanged = requestedUsername !== normalizeUsername(currentUsername);
        if (usernameChanged && !validUsername(requestedUsername)) {
            showStatus('Use 3–50 letters, numbers or underscores for your username.');
            username.focus();
            return;
        }
        save.disabled = true;
        showStatus('Saving your profile…');
        try {
            const { data: savedProfile, error } = await client.from('profiles').update({
                ...(usernameChanged ? { username: requestedUsername } : {}),
                display_name: name.value.trim(), bio: bio.value.trim(),
                trading_interests: interests.value.trim(), updated_at: new Date().toISOString(),
            }).eq('id', user.id).select('username, username_changed_at').single();
            if (error) throw error;
            renderUsername(savedProfile);
            renderName(name.value.trim());
            const { error: metadataError } = await client.auth.updateUser({ data: { display_name: name.value.trim() } });
            showStatus(metadataError ? 'Profile saved. Your navigation name could not be updated; save again to retry.' : 'Your profile has been saved.');
        } catch (error) {
            showStatus(usernameError(error));
        } finally {
            save.disabled = false;
        }
    });

    logout.addEventListener('click', async () => {
        logout.disabled = true;
        try {
            const { error } = await client.auth.signOut({ scope: 'local' });
            if (error) throw error;
            window.location.replace('/login');
        } catch {
            showStatus('Unable to log out. Please try again.');
            logout.disabled = false;
        }
    });

    try {
        client = getSupabase();
        client.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_OUT') {
                user = null;
                content.hidden = true;
                window.location.replace('/login');
            }
        });
        const { data, error } = await client.auth.getUser();
        if (error || !data.user) {
            window.location.replace('/login');
            return;
        }
        user = data.user;
        await ensureProfile(client, user);
        const { data: profile, error: profileError } = await client.from('profiles')
            .select('username, username_changed_at, display_name, bio, trading_interests').eq('id', user.id).single();
        if (profileError) throw profileError;
        if (!user) return;
        name.value = profile.display_name;
        renderUsername(profile);
        bio.value = profile.bio || '';
        interests.value = profile.trading_interests || '';
        renderName(profile.display_name);
        document.getElementById('profile-email').textContent = user.email;
        content.hidden = false;
        save.disabled = false;
        showStatus('');
    } catch {
        showStatus('Your profile could not be loaded. Please refresh to try again.');
    }
}
