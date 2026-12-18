import { initializeProfileActivity } from './profile-activity';
import { initializeProfileLearning } from './profile-learning';
import { initializeSocialEditor } from './social-links.mjs';
import { initializeProfileStats } from './profile-stats.mjs';
import { trustedTraders, trustedTraderBadge } from './trusted-traders.mjs';
import { initializeModeration } from './moderation';
import { initializeAvatarPicker, queryWithAvatar } from './avatar.mjs';
import { getSupabase } from './supabase';
import { ensureProfile } from './auth-service';
import { initializeContactSettings } from './contact-settings';
import { initializeAccountSecurity } from './account-security';
import { initializeIdentityEditor } from './profile-identity.mjs';

const form = document.getElementById('profile-form');
if (document.getElementById('profile-content')) initializeProfile();

async function initializeProfile() {
    const status = document.getElementById('profile-status');
    const content = document.getElementById('profile-content');
    const save = document.getElementById('profile-save');
    const logout = document.getElementById('profile-signout');
    const bio = document.getElementById('profile-bio');
    const interests = document.getElementById('profile-interests');
    let client;
    let user;
    const showStatus = (message) => { status.textContent = message; };

    form?.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!user || save.disabled || !form.reportValidity()) return;
        save.disabled = true;
        showStatus('Saving your profile…');
        try {
            const { error } = await client.from('profiles').update({
                bio: bio.value.trim(),
                trading_interests: interests.value.trim(), updated_at: new Date().toISOString(),
            }).eq('id', user.id).select('username, username_changed_at').single();
            if (error) throw error;
            showStatus('Your profile has been saved.');
        } catch (error) {
            showStatus('Your profile could not be saved. Please try again.');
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
        const { data: profile, error: profileError, avatarsAvailable } = await queryWithAvatar(includeAvatar => client.from('profiles')
            .select('username, username_changed_at, display_name, bio, trading_interests' + (includeAvatar ? ',avatar_path' : '')).eq('id', user.id).single());
        if (profileError) throw profileError;
        if (!user) return;
        initializeAvatarPicker(document.getElementById('avatar-picker'), client, user, profile, () => {}, avatarsAvailable);
        initializeIdentityEditor(client, user, profile);
        if (bio) bio.value = profile.bio || '';
        if (interests) interests.value = profile.trading_interests || '';
        document.getElementById('profile-email').textContent = user.email;
        initializeAccountSecurity(client.auth);
        if (document.getElementById('contact-settings')) initializeContactSettings(client, user);
        initializeSocialEditor(client, user.id);
        content.hidden = false;
        trustedTraders(client).then(trusted => {
            if (trusted?.has(user.id)) document.getElementById('profile-trusted-badge').append(trustedTraderBadge());
        });
        if (save) save.disabled = false;
        showStatus('');
        initializeProfileStats(document.querySelector('.profile-stats'), client, user.id);
        initializeProfileLearning(document.querySelector('[data-profile-learning]'), client, user.id);
        document.querySelector('[data-open-owner-panel]')?.addEventListener('click', () => {
            document.getElementById('owner-panel').open = true;
        });
        const activity = document.querySelector('[data-profile-activity]');
        if (activity) initializeProfileActivity(activity, client, user.id, user.id);
        // Optional moderation setup must never prevent the account form from loading.
        initializeModeration(client, user).catch(() => {
            const notice = document.getElementById('moderation-notices');
            notice.hidden = false;
            notice.textContent = 'Owner tools could not load. Refresh to retry.';
        });
    } catch {
        showStatus('Your profile could not be loaded. Please refresh to try again.');
    }
}
