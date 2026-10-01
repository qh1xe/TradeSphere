import { getSupabase } from './supabase';
import { submitCredentials, ensureProfile, INVALID_EMAIL_MESSAGE } from './auth-service';

const form = document.getElementById('auth-form');
if (form) initializeAuth();

async function initializeAuth() {
    const submit = document.getElementById('auth-submit');
    const status = document.getElementById('auth-status');
    const panel = document.getElementById('auth-session');
    const logout = document.getElementById('auth-signout');
    const originalLabel = submit.textContent;
    const email = document.getElementById('email');
    const emailError = document.getElementById('email-error');
    const showEmailError = (message) => {
        emailError.textContent = message;
        emailError.hidden = !message;
        email.setAttribute('aria-invalid', String(Boolean(message)));
    };
    email.addEventListener('invalid', () => {
        if (form.dataset.mode === 'register') showEmailError(INVALID_EMAIL_MESSAGE);
    });
    email.addEventListener('input', () => showEmailError(''));
    let client;
    let busy = false;
    const showStatus = (message) => {
        status.textContent = message;
        status.hidden = false;
    };
    const showSession = async (session) => {
        form.hidden = Boolean(session);
        panel.hidden = !session;
        if (!session) return;
        document.getElementById('auth-user-email').textContent = session.user.email;
        document.getElementById('password').value = '';
        showStatus('You are signed in.');
        try {
            await ensureProfile(client, session.user);
        } catch {
            showStatus('You are signed in, but your community profile could not be loaded. Refresh to retry.');
        }
    };

    // Prevent native submission even when configuration or session loading fails.
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!client || busy || !form.reportValidity()) return;
        busy = true;
        submit.disabled = true;
        submit.textContent = 'Please wait…';
        status.hidden = true;
        showEmailError('');
        try {
            const data = await submitCredentials(client, form.dataset.mode, {
                email: document.getElementById('email').value,
                password: document.getElementById('password').value,
                name: document.getElementById('name')?.value,
                phone: document.getElementById('phone')?.value,
            }, new URL('/login', window.location.origin).href);
            document.getElementById('password').value = '';
            if (data.session) window.location.assign('/profile');
            else showStatus('Check your email for a confirmation link before logging in. If you already have an account, use Log in.');
        } catch (error) {
            if (form.dataset.mode === 'register' && error.code === 'email_address_invalid') {
                showEmailError(error.message);
                email.focus();
            } else showStatus(error.message || 'Unable to connect. Please try again.');
        } finally {
            busy = false;
            submit.disabled = false;
            submit.textContent = originalLabel;
        }
    });

    logout.addEventListener('click', async () => {
        logout.disabled = true;
        try {
            const { error } = await client.auth.signOut({ scope: 'local' });
            if (error) throw error;
            await showSession(null);
            showStatus('You have been logged out.');
        } catch (error) {
            showStatus(error.message || 'Unable to log out. Please try again.');
        } finally {
            logout.disabled = false;
        }
    });

    try {
        client = getSupabase();
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        await showSession(data.session);
        const callbackError = new URLSearchParams(window.location.hash.slice(1)).get('error_description');
        if (callbackError) {
            showStatus(callbackError);
            history.replaceState(null, '', window.location.pathname);
        }
        submit.disabled = false;
        client.auth.onAuthStateChange((event, session) => {
            // Keep database requests outside the auth callback's session lock.
            if (event === 'SIGNED_OUT') {
                form.hidden = false;
                panel.hidden = true;
            }
        });
    } catch {
        showStatus('Account access could not be initialized. Please refresh or check the Supabase configuration.');
    }
}
