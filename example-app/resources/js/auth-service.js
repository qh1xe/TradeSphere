import { normalizePhone } from './phone.mjs';

export const INVALID_EMAIL_MESSAGE = 'Please enter a valid email address, such as name@domain.com.';

export async function signInWithGoogle(client, origin) {
    const { data, error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: new URL('/login?oauth=google', origin).href },
    });
    if (error) throw error;
    return data;
}

export async function submitCredentials(client, mode, fields, redirectTo) {
    const credentials = { email: fields.email.trim(), password: fields.password };
    if (mode === 'register' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)) {
        throw Object.assign(new Error(INVALID_EMAIL_MESSAGE), { code: 'email_address_invalid' });
    }
    const result = mode === 'register'
        ? await client.auth.signUp({
            ...credentials,
            options: {
                emailRedirectTo: redirectTo,
                data: { display_name: fields.name.trim(), phone: normalizePhone(fields.phone, fields.country || ''), country: fields.country },
            },
        })
        : await client.auth.signInWithPassword(credentials);
    if (result.error) {
        if (result.error.code === 'over_email_send_rate_limit') {
            throw Object.assign(new Error('Confirmation emails are temporarily unavailable because the email sending limit has been reached. Please try again later.'), { code: result.error.code });
        }
        if (mode === 'register' && result.error.code === 'email_address_invalid') {
            throw Object.assign(new Error('This email address is invalid or unsupported. Please use a real email address you can access.'), { code: result.error.code });
        }
        throw result.error;
    }
    return result.data;
}

export async function ensureProfile(client, user) {
    const { data, error } = await client.from('profiles').select('id').eq('id', user.id).maybeSingle();
    if (error) throw error;
    if (data) return;
    // Stable UUID-based usernames avoid collisions between people with the same name.
    // Ignore concurrent inserts without overwriting an existing community profile.
    const { error: insertError } = await client.from('profiles').upsert({
        id: user.id,
        username: `trader_${user.id.replaceAll('-', '')}`,
        display_name: user.user_metadata?.display_name?.trim()
            || user.user_metadata?.full_name?.trim() || 'Trader',
    }, { onConflict: 'id', ignoreDuplicates: true });
    if (insertError) throw insertError;
}
