import { test } from 'node:test';
import assert from 'node:assert/strict';
import { submitCredentials, signInWithGoogle, ensureProfile } from '../resources/js/auth-service.js';

test('Google login and registration use Supabase OAuth and return to this site', async () => {
    const client = { auth: { async signInWithOAuth(input) {
        assert.deepEqual(input, {
            provider: 'google',
            options: { redirectTo: 'http://127.0.0.1:8000/login?oauth=google' },
        });
        return { data: { provider: 'google' }, error: null };
    } } };
    assert.equal((await signInWithGoogle(client, 'http://127.0.0.1:8000')).provider, 'google');
    const error = new Error('Google provider is disabled');
    await assert.rejects(signInWithGoogle({ auth: {
        signInWithOAuth: async () => ({ data: null, error }),
    } }, 'https://tradesphere.example'), error);
});

test('Google accounts get a community profile using their Google name', async () => {
    const client = { from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
        upsert: async profile => {
            assert.equal(profile.display_name, 'Google Trader');
            assert.equal(profile.id, 'google-user');
            return { error: null };
        },
    }) };
    await ensureProfile(client, { id: 'google-user', user_metadata: { full_name: ' Google Trader ' } });
});

test('registration sends metadata and handles email confirmation without a session', async () => {
    const client = { auth: { async signUp(input) {
        assert.equal(input.email, 'trader@example.com');
        assert.equal(input.password, ' password ');
        assert.deepEqual(input.options.data, { display_name: 'Trader', phone: '+31612345678', country: 'NL' });
        assert.equal(input.options.emailRedirectTo, 'http://localhost/login');
        return { data: { session: null }, error: null };
    } } };
    assert.equal((await submitCredentials(client, 'register', {
        email: ' trader@example.com ', password: ' password ', name: ' Trader ', phone: '06 1234 5678', country: 'NL',
    }, 'http://localhost/login')).session, null);
});

test('login uses email/password only and propagates rejected credentials', async () => {
    const failure = new Error('Invalid login credentials');
    const client = { auth: { async signInWithPassword(input) {
        assert.deepEqual(input, { email: 'trader@example.com', password: 'wrong' });
        return { data: {}, error: failure };
    } } };
    await assert.rejects(submitCredentials(client, 'login', { email: 'trader@example.com', password: 'wrong' }), failure);
});

test('existing profile is preserved', async () => {
    const client = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: 'existing' }, error: null }) }) }) }) };
    await ensureProfile(client, { id: 'existing' });
});

test('malformed registration emails are rejected before contacting Supabase', async () => {
    for (const email of ['', 'trader', 'trader@', 'trader@domain', 'a b@domain.com', 'a@@domain.com']) {
        await assert.rejects(submitCredentials({}, 'register', { email }), {
            code: 'email_address_invalid', message: 'Please enter a valid email address, such as name@domain.com.',
        });
    }
});

test('Supabase invalid email rejection gets a clear message, while other errors remain distinct', async () => {
    const fields = { email: 'trader+test@domain.com', password: 'password123', name: 'Trader', phone: '0612345678', country: 'NL' };
    for (const code of ['email_address_invalid', 'email_address_not_authorized', 'over_email_send_rate_limit']) {
        const error = Object.assign(new Error('Server message'), { code });
        const client = { auth: { signUp: async () => ({ data: null, error }) } };
        await assert.rejects(submitCredentials(client, 'register', fields), failure => {
            assert.equal(failure.code, code);
            if (code === 'email_address_invalid') assert.match(failure.message, /real email address/);
            else if (code === 'over_email_send_rate_limit') assert.match(failure.message, /email sending limit has been reached/);
            else assert.equal(failure, error);
            return true;
        });
    }
});

test('new profile contains no private phone or password and insert errors propagate', async () => {
    const failure = new Error('Database unavailable');
    const client = { from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
        upsert: async (profile, options) => {
            assert.deepEqual(profile, { id: '123-456', username: 'trader_123456', display_name: 'Trader' });
            assert.deepEqual(options, { onConflict: 'id', ignoreDuplicates: true });
            return { error: failure };
        },
    }) };
    await assert.rejects(ensureProfile(client, { id: '123-456', user_metadata: { display_name: 'Trader', phone: 'private' } }), failure);
});

test('signup rejects invalid or country-mismatched phones without creating an account', async () => {
    let calls = 0;
    const client = { auth: { signUp: async () => { calls++; } } };
    const fields = { email: 'trader@example.com', password: 'password123', name: 'Trader', country: 'NL' };
    for (const phone of ['123', '+447911123456', '+310000000', '061234567890']) {
        await assert.rejects(submitCredentials(client, 'register', { ...fields, phone }));
    }
    await assert.rejects(submitCredentials(client, 'register', { ...fields, phone: '+31612345678', country: '' }));
    assert.equal(calls, 0);
});
