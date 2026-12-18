import { createClient } from '@supabase/supabase-js';
import { watchAuthenticatorChallenge } from './account-security';

let client;

export async function getSmsSettings() {
    const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
        headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
        signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('Unable to check SMS availability. Please try again.');
    return response.json();
}

export function getSupabase() {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    if (!url || !key) {
        throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env before using Supabase.');
    }

    if (!client) {
        client = createClient(url, key);
        watchAuthenticatorChallenge(client.auth);
    }

    return client;
}
