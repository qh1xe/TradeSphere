import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../resources/js/auth-service.js', import.meta.url), 'utf8');
const { submitCredentials, ensureProfile } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

test('registration sends metadata and handles email confirmation without a session', async () => {
    const client = { auth: { async signUp(input) {
        assert.equal(input.email, 'trader@example.com');
        assert.equal(input.password, ' password ');
        assert.deepEqual(input.options.data, { display_name: 'Trader', phone: '+310000000' });
        assert.equal(input.options.emailRedirectTo, 'http://localhost/login');
        return { data: { session: null }, error: null };
    } } };
    assert.equal((await submitCredentials(client, 'register', {
        email: ' trader@example.com ', password: ' password ', name: ' Trader ', phone: '+310000000',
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
    const fields = { email: 'trader+test@domain.com', password: 'password123', name: 'Trader', phone: '123' };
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
