import { getSupabase } from './supabase';

const accountLinks = document.querySelectorAll('[data-account-link]');

if (accountLinks.length) {
    try {
        // INITIAL_SESSION restores the label on each page load; subsequent events
        // cover sign-in, sign-out, and changes made in other tabs.
        getSupabase().auth.onAuthStateChange((_event, session) => {
            const name = session?.user.user_metadata?.display_name;
            const label = session
                ? (typeof name === 'string' && name.trim() ? name.trim() : 'My account')
                : 'Login/Register';

            accountLinks.forEach((link) => {
                link.textContent = label;
                link.href = session ? '/profile' : '/login-register';
                link.title = session ? 'View your account or log out' : 'Log in or register';
            });
        });
    } catch {
        // Keep navigation usable if Supabase has not been configured.
    }
}
