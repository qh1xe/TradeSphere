import { requestContactChange, verifyPhoneChange, requireSmsVerification } from './contact-service.mjs';
import { populateCountries, phoneCountry, normalizePhone } from './phone.mjs';
import { getSmsSettings } from './supabase';

export function initializeContactSettings(client, initialUser) {
    const emailForm = document.getElementById('contact-email-form');
    const phoneForm = document.getElementById('contact-phone-form');
    const verifyForm = document.getElementById('contact-verify-form');
    const email = document.getElementById('contact-email');
    const phone = document.getElementById('contact-phone');
    const country = document.getElementById('contact-country');
    const code = document.getElementById('contact-code');
    const status = document.getElementById('contact-status');
    let user = initialUser;
    let busy = false;

    const render = () => {
        document.getElementById('profile-email').textContent = user.email || '';
        document.getElementById('contact-current-email').textContent = `Current email: ${user.email || 'None'}`;
        document.getElementById('contact-current-phone').textContent = user.phone && user.phone_confirmed_at
            ? `Verified phone: +${user.phone.replace(/^\+/, '')}`
            : `Signup phone (not verified): ${user.user_metadata?.phone || 'None'}`;
        document.getElementById('contact-pending-email').textContent = user.new_email
            ? `Awaiting confirmation: ${user.new_email}. Check your new and current inboxes for confirmation links.` : '';
        document.getElementById('contact-pending-phone').textContent = user.new_phone
            ? `Enter the code sent to +${user.new_phone.replace(/^\+/, '')}.` : '';
        verifyForm.hidden = !user.new_phone;
    };
    email.value = user.new_email || user.email || '';
    phone.value = user.new_phone || user.phone
        ? `+${(user.new_phone || user.phone).replace(/^\+/, '')}` : user.user_metadata?.phone || '';
    populateCountries(country, phoneCountry(phone.value) || user.user_metadata?.country || '');
    render();

    const run = async (action) => {
        if (busy) return;
        busy = true;
        document.querySelectorAll('#contact-settings button').forEach(button => { button.disabled = true; });
        status.textContent = 'Please wait…';
        try { await action(); }
        catch (error) { status.textContent = error.message || 'Unable to update your contact details. Please try again.'; }
        finally {
            busy = false;
            document.querySelectorAll('#contact-settings button').forEach(button => { button.disabled = false; });
        }
    };

    emailForm.addEventListener('submit', event => {
        event.preventDefault();
        if (!emailForm.reportValidity()) return;
        void run(async () => {
            if (email.value.trim().toLowerCase() === user.email?.toLowerCase()) throw new Error('Enter a different email address.');
            user = await requestContactChange(client, 'email', email.value, new URL('/profile', window.location.origin).href);
            render();
            status.textContent = 'Check your new and current email inboxes for confirmation links. Complete the required confirmations to change your email.';
        });
    });
    phoneForm.addEventListener('submit', event => {
        event.preventDefault();
        if (!phoneForm.reportValidity()) return;
        void run(async () => {
            const requestedPhone = normalizePhone(phone.value, country.value);
            requireSmsVerification(await getSmsSettings());
            user = await requestContactChange(client, 'phone', requestedPhone, undefined, country.value);
            phone.value = requestedPhone;
            code.value = '';
            render();
            status.textContent = user.new_phone ? 'Verification code sent. Your phone change is pending verification.' : 'This phone number is already on your account.';
            if (user.new_phone) code.focus();
        });
    });
    verifyForm.addEventListener('submit', event => {
        event.preventDefault();
        if (!verifyForm.reportValidity()) return;
        void run(async () => {
            if (!user.new_phone) throw new Error('Request a new verification code first.');
            user = await verifyPhoneChange(client, `+${user.new_phone.replace(/^\+/, '')}`, code.value);
            code.value = '';
            render();
            status.textContent = 'Your phone number has been verified and updated.';
        });
    });
    // No Auth requests inside the callback: Supabase holds its session lock here.
    client.auth.onAuthStateChange((event, session) => {
        if (event === 'USER_UPDATED' && session?.user) {
            user = session.user;
            render();
        }
    });
    window.addEventListener('focus', async () => {
        if (busy) return;
        try {
            const { data, error } = await client.auth.getUser();
            if (!error && data.user) { user = data.user; render(); }
        } catch { /* Retain the last server-confirmed state; allow a retry. */ }
    });
    const callbackError = new URLSearchParams(window.location.hash.slice(1)).get('error_description');
    if (callbackError) {
        status.textContent = callbackError;
        history.replaceState(null, '', window.location.pathname);
    }
    const location = new URL(window.location.href);
    if (location.searchParams.get('verify') === 'phone') {
        location.searchParams.delete('verify');
        history.replaceState(null, '', `${location.pathname}${location.search}${location.hash}`);
        if (!callbackError && !user.phone_confirmed_at && !user.new_phone) {
            if (country.value && phone.value) phoneForm.requestSubmit();
            else status.textContent = 'Select your country and check your signup phone number, then request an SMS verification code.';
        }
        document.getElementById('contact-settings').scrollIntoView({ block: 'start' });
    }
}
